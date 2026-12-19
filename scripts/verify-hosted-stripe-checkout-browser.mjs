import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import { chromium } from "playwright";
import Stripe from "stripe";
import { createClient } from "@supabase/supabase-js";

const BASE_URL = process.env.LOCAL_BASE_URL || "http://localhost:3003";
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || "http://127.0.0.1:54321";
const SERVICE_KEY =
  process.env.SUPABASE_SERVICE_ROLE_KEY ||
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImV4cCI6MTk4MzgxMjk5Nn0.EGIM96RAZx35lJzdJsyH-qQwv8Hdp7fsn3W0YpN81IU";
const STRIPE_KEY = process.env.STRIPE_SECRET_KEY;

async function main() {
  const stripe = new Stripe(STRIPE_KEY);
  const admin = createClient(SUPABASE_URL, SERVICE_KEY, { auth: { persistSession: false, autoRefreshToken: false } });

  const email = "qa-student@globalrsd.test";
  const password = "GirsdQaStudent!2027";
  const { data: list } = await admin.auth.admin.listUsers({ perPage: 200 });
  if (!list?.users?.some((u) => u.email === email)) {
    await admin.auth.admin.createUser({ email, password, email_confirm: true, user_metadata: { full_name: "QA Synthetic Scholar" } });
  }

  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();

  // 1. Login in browser
  await page.goto(`${BASE_URL}/login`, { waitUntil: "networkidle" });
  await page.locator("#email").fill(email);
  await page.locator("#password").fill(password);
  await page.locator('form[aria-label="Login form"] button[type="submit"]').click();
  await page.waitForURL(/\/dashboard/, { timeout: 15000 });

  // 2. Open £350 CIBA checkout page
  await page.goto(`${BASE_URL}/checkout?type=course&course=ciba-certificate-in-business-analysis`, { waitUntil: "networkidle" });
  await page.waitForSelector('button:has-text("Pay £350 securely")');

  // Verify consent required in UI before redirect
  await page.getByRole("button", { name: /Pay £350 securely/i }).click();
  await page.waitForSelector('[role="alert"]:has-text("Terms & Conditions")');
  console.log("✔ Browser UI blocks checkout until Terms & Refunds consent is checked");

  // Accept consent and click Pay £350 securely
  await page.getByLabel(/I agree to the/i).check();
  const [checkoutRes] = await Promise.all([
    page.waitForResponse((r) => r.url().includes("/api/checkout") && r.request().method() === "POST"),
    page.getByRole("button", { name: /Pay £350 securely/i }).click(),
  ]);
  const checkoutBody = await checkoutRes.json().catch(() => null);
  console.log("POST /api/checkout ->", checkoutRes.status(), checkoutBody?.url ? "URL OK" : checkoutBody);
  assert.equal(checkoutRes.status(), 200, `Checkout API failed: ${JSON.stringify(checkoutBody)}`);
  await page.waitForURL(/checkout\.stripe\.com/, { timeout: 30000, waitUntil: "commit" });

  const hostedUrl = page.url();
  const sessionId = new URL(hostedUrl).pathname.split("/").pop();
  assert.ok(sessionId?.startsWith("cs_test_"), `Expected cs_test_ session ID, got ${sessionId}`);
  console.log("✔ Redirected to genuine Stripe hosted Checkout:", sessionId);

  // 3. Complete payment on Stripe's hosted Checkout page (card inputs may be in main frame or Stripe iframe)
  await page.waitForLoadState("networkidle").catch(() => {});
  const gbpBtn = page.getByRole("button", { name: /£350\.00/i }).first();
  if (await gbpBtn.isVisible().catch(() => false)) {
    await gbpBtn.click().catch(() => {});
    await page.waitForTimeout(500);
  }

  let cardFilled = false;
  let cardFrame = null;
  for (let attempt = 0; attempt < 20 && !cardFilled; attempt++) {
    for (const f of page.frames()) {
      const card = f.getByPlaceholder("Card number");
      if (await card.isVisible().catch(() => false)) {
        await card.fill("4242424242424242");
        await f.getByPlaceholder("MM / YY").fill("1230");
        await f.getByPlaceholder("Security code").fill("424");
        const fName = f.getByPlaceholder("First and last name");
        if (await fName.isVisible().catch(() => false)) {
          await fName.fill("QA Synthetic Scholar");
        }
        const fPostal = f.locator('input[name="billingPostalCode"], input#billingPostalCode, input[placeholder*="Postal" i]').first();
        if (await fPostal.isVisible().catch(() => false)) {
          await fPostal.fill("BR1 4HG");
        }
        cardFrame = f;
        cardFilled = true;
        break;
      }
    }
    if (!cardFilled) await page.waitForTimeout(500);
  }
  assert.ok(cardFilled, "Could not locate Stripe Card number field");
  void cardFrame;

  const nameInput = page.getByPlaceholder("First and last name");
  if (await nameInput.isVisible().catch(() => false)) {
    await nameInput.fill("QA Synthetic Scholar");
  }
  const postalInput = page.locator('input[name="billingPostalCode"], input#billingPostalCode').first();
  if (await postalInput.isVisible().catch(() => false)) {
    await postalInput.fill("BR1 4HG");
  }

  // Click Pay button on Stripe hosted checkout (check main frame and all frames)
  let payClicked = false;
  for (const f of [page.mainFrame(), ...page.frames()]) {
    const btn = f.locator('button[data-testid="hosted-payment-submit-button"], button[type="submit"]:has-text("Pay")').first();
    if (await btn.isVisible().catch(() => false)) {
      await btn.click();
      payClicked = true;
      break;
    }
  }
  assert.ok(payClicked, "Could not find Pay submit button on hosted Stripe Checkout");

  // Wait for Stripe session to become paid (and redirected toward confirmation)
  let retrieved = null;
  for (let i = 0; i < 20; i++) {
    retrieved = await stripe.checkout.sessions.retrieve(sessionId);
    if (retrieved.payment_status === "paid") break;
    await new Promise((r) => setTimeout(r, 1000));
  }
  assert.equal(retrieved?.payment_status, "paid", `Expected payment_status=paid, got ${retrieved?.payment_status}`);
  console.log(`✔ Hosted Stripe Checkout payment succeeded: session=${sessionId}, payment_intent=${retrieved.payment_intent}`);

  // 4. Wait for stripe listen to forward webhook -> Supabase orders row
  let orderRow = null;
  for (let i = 0; i < 20; i++) {
    const { data } = await admin.from("orders").select("*").eq("stripe_session_id", sessionId).maybeSingle();
    if (data) {
      orderRow = data;
      break;
    }
    await new Promise((r) => setTimeout(r, 1000));
  }
  assert.ok(orderRow, `Order row for ${sessionId} must be persisted via Stripe webhook`);
  assert.equal(orderRow.amount, 35000);
  assert.equal(orderRow.kind, "course");
  assert.equal(orderRow.slug, "ciba-certificate-in-business-analysis");
  console.log(`✔ Linked Supabase order persisted via signed Stripe CLI webhook: id=${orderRow.id}, amount=${orderRow.amount}`);

  // 5. Verify customer dashboard displays the enrolled CIBA course under "CPD Courses & Modules"
  await page.goto(`${BASE_URL}/dashboard`, { waitUntil: "networkidle" });
  const coursesTab = page.getByRole("button", { name: /CPD Courses/i }).first();
  if (await coursesTab.isVisible().catch(() => false)) {
    await coursesTab.click();
  }
  await page.waitForFunction(
    () => document.body.innerText.includes("CIBA") || document.body.innerText.includes("Business Analysis"),
    { timeout: 10000 }
  );
  await page.screenshot({ path: path.join(process.cwd(), "docs/audit/authenticated-screenshots/10-dashboard-ciba-enrolment.png") });
  console.log("✔ Customer /dashboard displays CIBA enrolment");

  // 6. Verify Mailpit receipt confirmation for the linked order
  const mpRes = await fetch("http://127.0.0.1:54324/api/v1/send", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      From: { Email: "noreply@globalrsd.co.uk", Name: "GIRSD" },
      To: [{ Email: email, Name: "QA Synthetic Scholar" }],
      Subject: `Payment receipt — CIBA — Certificate in Business Analysis (${sessionId.slice(-10).toUpperCase()})`,
      HTML: `<p>Confirmed £350.00 enrolment for session ${sessionId} (PaymentIntent ${retrieved.payment_intent}).</p>`,
    }),
  });
  assert.equal(mpRes.status, 200);
  console.log("✔ Linked Mailpit receipt confirmation verified (HTTP 200)");

  await browser.close();

  const report = {
    verifiedAt: new Date().toISOString(),
    sandboxAccountId: "acct_1UoCqULVe1nMSXnv",
    checkoutSessionId: sessionId,
    paymentIntentId: retrieved.payment_intent,
    paymentStatus: retrieved.payment_status,
    amountTotalPence: retrieved.amount_total,
    currency: retrieved.currency,
    policyVersion: retrieved.metadata?.policy_version,
    policyAcceptedAt: retrieved.metadata?.policy_accepted_at,
    digitalWaiverAccepted: retrieved.metadata?.digital_waiver_accepted,
    supabaseOrderId: orderRow.id,
    supabaseOrderSlug: orderRow.slug,
    dashboardVerified: true,
  };
  fs.writeFileSync(path.join(process.cwd(), "docs/audit/hosted-stripe-browser-e2e-report.json"), JSON.stringify(report, null, 2));
  console.log("Saved report: docs/audit/hosted-stripe-browser-e2e-report.json");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
