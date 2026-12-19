import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import Stripe from "stripe";
import { createClient } from "@supabase/supabase-js";

const BASE_URL = process.env.LOCAL_BASE_URL || "http://localhost:3003";
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || "http://127.0.0.1:54321";
const ANON_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6ImFub24iLCJleHAiOjE5ODM4MTI5OTZ9.CRXP1A7WOeoJeXxjNni43kdQwgnWNReilDMblYTn_I0";
const SERVICE_KEY =
  process.env.SUPABASE_SERVICE_ROLE_KEY ||
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImV4cCI6MTk4MzgxMjk5Nn0.EGIM96RAZx35lJzdJsyH-qQwv8Hdp7fsn3W0YpN81IU";
const STRIPE_KEY = process.env.STRIPE_SECRET_KEY;
const WEBHOOK_SECRET = process.env.STRIPE_WEBHOOK_SECRET;

async function main() {
  const stripe = new Stripe(STRIPE_KEY);
  const admin = createClient(SUPABASE_URL, SERVICE_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
  const anon = createClient(SUPABASE_URL, ANON_KEY, { auth: { persistSession: false, autoRefreshToken: false } });

  const email = "qa-student@globalrsd.test";
  const password = "GirsdQaStudent!2027";
  const { data: list } = await admin.auth.admin.listUsers({ perPage: 200 });
  const student = list?.users?.find((u) => u.email === email);
  assert.ok(student, "qa-student@globalrsd.test required");
  const { data: signIn } = await anon.auth.signInWithPassword({ email, password });
  const token = signIn?.session?.access_token;
  assert.ok(token, "Valid student JWT required");

  // 1. Server-side consent enforcement & tampered client price rejection
  const noConsent = await fetch(`${BASE_URL}/api/checkout`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}`, Origin: "https://www.globalrsd.co.uk" },
    body: JSON.stringify({ type: "course", course: "ciba-certificate-in-business-analysis", policyAccepted: false, digitalContentWaiver: true }),
  });
  assert.equal(noConsent.status, 400, "Missing policyAccepted must return 400");

  const noWaiver = await fetch(`${BASE_URL}/api/checkout`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}`, Origin: "https://www.globalrsd.co.uk" },
    body: JSON.stringify({ type: "course", course: "ciba-certificate-in-business-analysis", policyAccepted: true, digitalContentWaiver: false }),
  });
  assert.equal(noWaiver.status, 400, "Missing digitalContentWaiver for course must return 400");

  // Tampered client price ignored -> Stripe session still created at £350 (35000 pence)
  const tamperedRes = await fetch(`${BASE_URL}/api/checkout`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}`, Origin: "https://www.globalrsd.co.uk" },
    body: JSON.stringify({
      type: "course",
      course: "ciba-certificate-in-business-analysis",
      price: 1,
      unitPrice: 1,
      policyAccepted: true,
      policyVersion: "2026-12-19",
      digitalContentWaiver: true,
    }),
  });
  assert.equal(tamperedRes.status, 200);
  const tamperedBody = await tamperedRes.json();
  const sessId = new URL(tamperedBody.url).pathname.split("/").pop();
  const sess = await stripe.checkout.sessions.retrieve(sessId);
  assert.equal(sess.amount_total, 35000, "Server-side pricing must ignore client-supplied price");
  assert.ok(sess.metadata?.policy_accepted_at, "policy_accepted_at timestamp must be recorded");
  console.log("✔ Server-side consent enforcement, timestamp, and tamper-proof £350 pricing verified");

  // 2. Concurrent duplicate webhook delivery -> strictly 1 order persisted
  const concurrentSessId = `cs_test_concurrent_${Date.now()}`;
  const whPayload = JSON.stringify({
    id: `evt_test_concurrent_${Date.now()}`,
    object: "event",
    api_version: "2024-06-20",
    type: "checkout.session.completed",
    data: {
      object: {
        id: concurrentSessId,
        object: "checkout.session",
        payment_status: "paid",
        amount_total: 35000,
        currency: "gbp",
        customer_details: { email, name: "QA Synthetic Scholar" },
        metadata: {
          user_id: student.id,
          kind: "course",
          title: "CIBA — Certificate in Business Analysis",
          slug: "ciba-certificate-in-business-analysis",
          quantity: "1",
        },
      },
    },
  });
  const sig = stripe.webhooks.generateTestHeaderString({ payload: whPayload, secret: WEBHOOK_SECRET });
  const responses = await Promise.all(
    [1, 2, 3].map(() =>
      fetch(`${BASE_URL}/api/stripe/webhook`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "stripe-signature": sig },
        body: whPayload,
      })
    )
  );
  for (const r of responses) assert.equal(r.status, 200);
  const { data: rows } = await admin.from("orders").select("id").eq("stripe_session_id", concurrentSessId);
  assert.equal(rows?.length, 1, `Concurrent webhook delivery must create exactly 1 order, got ${rows?.length}`);
  console.log("✔ Concurrent duplicate webhook delivery (3x) produced exactly 1 order row");

  // 3. Partial refund test in Stripe sandbox
  const pi = await stripe.paymentIntents.create({
    amount: 35000,
    currency: "gbp",
    payment_method: "pm_card_visa",
    confirm: true,
    automatic_payment_methods: { enabled: true, allow_redirects: "never" },
  });
  const partialRefund = await stripe.refunds.create({ payment_intent: pi.id, amount: 10000 });
  assert.equal(partialRefund.status, "succeeded");
  assert.equal(partialRefund.amount, 10000);
  console.log(`✔ Partial refund (£100 of £350) succeeded in Stripe sandbox (${partialRefund.id})`);

  // 4. Public pages & admin auth gates
  for (const p of ["/", "/courses", "/events/conferences", "/events/workshops", "/membership", "/awards", "/internship", "/verify", "/legal/terms", "/legal/refunds"]) {
    const r = await fetch(`${BASE_URL}${p}`);
    assert.equal(r.status, 200, `Expected 200 on ${p}, got ${r.status}`);
  }
  for (const ep of ["/api/admin/certificates", "/api/admin/awards/list", "/api/admin/content"]) {
    const r = await fetch(`${BASE_URL}${ep}`);
    assert.equal(r.status, 401, `Expected 401 unauth on ${ep}, got ${r.status}`);
  }
  console.log("✔ All public routes (200) and unauthenticated admin API gates (401) verified");

  const report = {
    verifiedAt: new Date().toISOString(),
    consentEnforcementVerified: true,
    tamperProofPricePence: sess.amount_total,
    policyAcceptedAtRecorded: Boolean(sess.metadata?.policy_accepted_at),
    concurrentWebhookOrdersCount: rows.length,
    partialRefundStatus: partialRefund.status,
    partialRefundAmountPence: partialRefund.amount,
    publicRoutesChecked: 10,
    adminAuthGatesChecked: 3,
  };
  fs.writeFileSync(path.join(process.cwd(), "docs/audit/business-acceptance-report.json"), JSON.stringify(report, null, 2));
  console.log("Saved report: docs/audit/business-acceptance-report.json");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
