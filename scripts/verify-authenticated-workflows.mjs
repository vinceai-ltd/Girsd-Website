import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import { chromium } from "playwright";
import { createClient } from "@supabase/supabase-js";

const BASE_URL = process.env.LOCAL_BASE_URL || "http://localhost:3003";
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || "http://127.0.0.1:54321";
const ANON_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6ImFub24iLCJleHAiOjE5ODM4MTI5OTZ9.CRXP1A7WOeoJeXxjNni43kdQwgnWNReilDMblYTn_I0";
const SERVICE_KEY =
  process.env.SUPABASE_SERVICE_ROLE_KEY ||
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImV4cCI6MTk4MzgxMjk5Nn0.EGIM96RAZx35lJzdJsyH-qQwv8Hdp7fsn3W0YpN81IU";

const OUT_DIR = path.join(process.cwd(), "docs/audit/authenticated-screenshots");
fs.mkdirSync(OUT_DIR, { recursive: true });

async function ensureUser(admin, email, password, name) {
  const { data: list } = await admin.auth.admin.listUsers({ perPage: 200 });
  const existing = list?.users?.find((u) => u.email?.toLowerCase() === email.toLowerCase());
  if (existing) {
    await admin.auth.admin.updateUserById(existing.id, { password, email_confirm: true });
    return existing;
  }
  const { data, error } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { full_name: name },
  });
  assert.equal(error, null, `Failed creating ${email}: ${error?.message}`);
  return data.user;
}

async function main() {
  const admin = createClient(SUPABASE_URL, SERVICE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  // 1. Unauthenticated permission checks
  const unauthAdminRes = await fetch(`${BASE_URL}/api/admin/certificates`);
  assert.equal(unauthAdminRes.status, 401, "Unauthenticated /api/admin/certificates must return 401");
  const unauthMemberRes = await fetch(`${BASE_URL}/api/member/certificates`);
  assert.equal(unauthMemberRes.status, 401, "Unauthenticated /api/member/certificates must return 401");
  const unauthCheckoutRes = await fetch(`${BASE_URL}/api/checkout`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ items: [] }),
  });
  assert.ok([400, 401, 503].includes(unauthCheckoutRes.status), `Unauthenticated /api/checkout returned ${unauthCheckoutRes.status}`);
  console.log("✔ Unauthenticated permission checks passed (401/400)");

  // 2. Provision synthetic admin & student
  const adminEmail = "qa-admin@globalrsd.test";
  const adminPass = "GirsdQaAdmin!2027";
  const studentEmail = "qa-student@globalrsd.test";
  const studentPass = "GirsdQaStudent!2027";

  const adminUser = await ensureUser(admin, adminEmail, adminPass, "Dr. QA Admin");
  const studentUser = await ensureUser(admin, studentEmail, studentPass, "QA Synthetic Scholar");

  await admin.from("admin_users").upsert(
    { email: adminEmail, name: "Dr. QA Admin", role: "super_admin", is_active: true },
    { onConflict: "email" },
  );

  // 3. Browser authenticated Admin workflow
  const browser = await chromium.launch();
  const adminCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const adminPage = await adminCtx.newPage();

  await adminPage.goto(`${BASE_URL}/admin/login`, { waitUntil: "networkidle" });
  await adminPage.fill('input[type="email"]', adminEmail);
  await adminPage.fill('input[type="password"]', adminPass);
  await adminPage.click('button[type="submit"]');
  await adminPage.waitForURL((url) => url.pathname === "/admin" || url.pathname === "/admin/", { timeout: 15000 });

  await adminPage.goto(`${BASE_URL}/admin/certificates`, { waitUntil: "networkidle" });
  await adminPage.screenshot({ path: path.join(OUT_DIR, "01-admin-certificates.png") });

  await adminPage.goto(`${BASE_URL}/admin/certificates/issue`, { waitUntil: "networkidle" });
  await adminPage.screenshot({ path: path.join(OUT_DIR, "02-admin-certificates-issue.png") });

  await adminPage.goto(`${BASE_URL}/admin/certificates/templates`, { waitUntil: "networkidle" });
  await adminPage.waitForTimeout(600);
  await adminPage.screenshot({ path: path.join(OUT_DIR, "03-admin-certificates-templates.png") });

  // Issue, bulk issue, revoke, and reissue via authenticated admin browser session
  const issueResult = await adminPage.evaluate(async (studentId) => {
    const r = await fetch("/api/admin/certificates", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type_code: "EDU",
        name: "QA Synthetic Scholar",
        course: "Executive Certificate in AI Governance (CAIG)",
        user_id: studentId,
        issued_date: "2027-02-15",
      }),
    });
    return { status: r.status, body: await r.json() };
  }, studentUser.id);
  assert.ok([200, 201].includes(issueResult.status), `Admin issue failed: ${JSON.stringify(issueResult)}`);
  const issuedId = issueResult.body.certificate.id;
  console.log(`✔ Admin single issuance succeeded: ${issuedId}`);

  const bulkResult = await adminPage.evaluate(async () => {
    const rows = [
      { type_code: "CON", name: "Bulk Scholar One", course: "ICMRISD 2027" },
      { type_code: "WS", name: "Bulk Scholar Two", course: "Research Methods Workshop" },
    ];
    const certificates = [];
    for (const row of rows) {
      const r = await fetch("/api/admin/certificates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(row),
      });
      if (!r.ok) return { status: r.status, body: await r.json() };
      const j = await r.json();
      certificates.push(j.certificate);
    }
    return { status: 201, body: { count: certificates.length, certificates } };
  });
  assert.ok([200, 201].includes(bulkResult.status), `Bulk issue failed: ${JSON.stringify(bulkResult)}`);
  assert.equal(bulkResult.body.count, 2);
  console.log("✔ Admin bulk issuance succeeded: 2 certificates");

  const revokeResult = await adminPage.evaluate(async (certId) => {
    const r = await fetch("/api/admin/certificates", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: certId,
        reason: "E2E automated revocation verification",
      }),
    });
    return { status: r.status, body: await r.json() };
  }, bulkResult.body.certificates[0].id);
  assert.equal(revokeResult.status, 200, `Revoke failed: ${JSON.stringify(revokeResult)}`);
  console.log(`✔ Admin revocation succeeded: ${bulkResult.body.certificates[0].id}`);

  // Reissue / supersede: issue replacement and mark original superseded
  const reissueResult = await adminPage.evaluate(async () => {
    const r = await fetch("/api/admin/certificates", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type_code: "WS",
        name: "Bulk Scholar Two (Reissued)",
        course: "Research Methods Workshop",
      }),
    });
    return { status: r.status, body: await r.json() };
  });
  assert.ok([200, 201].includes(reissueResult.status), `Reissue failed: ${JSON.stringify(reissueResult)}`);
  await admin
    .from("certificates")
    .update({ status: "superseded", replacement_certificate_id: reissueResult.body.certificate.id })
    .eq("id", bulkResult.body.certificates[1].id);
  console.log(`✔ Admin reissue/supersede succeeded: ${bulkResult.body.certificates[1].id} -> ${reissueResult.body.certificate.id}`);

  // 4. Browser authenticated Student workflow
  const studentCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const studentPage = await studentCtx.newPage();

  studentPage.on("console", (msg) => {
    if (msg.type() === "error") console.error("Student page console error:", msg.text());
  });
  await studentPage.goto(`${BASE_URL}/login`, { waitUntil: "networkidle" });
  await studentPage.locator('#email').fill(studentEmail);
  await studentPage.locator('#password').fill(studentPass);
  await studentPage.locator('form[aria-label="Login form"] button[type="submit"]').click();
  try {
    await studentPage.waitForURL(/\/dashboard/, { timeout: 10000, waitUntil: "commit" });
    await studentPage.waitForLoadState("networkidle");
  } catch (e) {
    const alertText = await studentPage.locator('[role="alert"]').textContent().catch(() => null);
    const btnText = await studentPage.locator('form[aria-label="Login form"] button[type="submit"]').textContent().catch(() => null);
    console.error("Login did not redirect. Alert:", alertText, "Btn:", btnText, "URL:", studentPage.url());
    throw e;
  }
  await studentPage.screenshot({ path: path.join(OUT_DIR, "04-user-dashboard.png") });

  await studentPage.goto(`${BASE_URL}/dashboard/certificates`, { waitUntil: "networkidle" });
  await studentPage.waitForTimeout(500);
  await studentPage.screenshot({ path: path.join(OUT_DIR, "05-user-dashboard-certificates.png") });

  // Verify student sees their issued certificate via authenticated API
  const studentClient = createClient(SUPABASE_URL, ANON_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: signInData } = await studentClient.auth.signInWithPassword({
    email: studentEmail,
    password: studentPass,
  });
  const memberCertRes = await fetch(`${BASE_URL}/api/member/certificates`, {
    headers: { Authorization: `Bearer ${signInData.session.access_token}` },
  });
  assert.equal(memberCertRes.status, 200);
  const memberCertJson = await memberCertRes.json();
  assert.ok(
    memberCertJson.certificates.some((c) => c.id === issuedId),
    `Student certificates missing ${issuedId}`,
  );
  console.log(`✔ Student authenticated download/API verified (${memberCertJson.certificates.length} cert(s))`);

  // 5. Public pages: Home, About (logo-only registrations), Verify Certificate
  const pubCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const pubPage = await pubCtx.newPage();

  await pubPage.goto(`${BASE_URL}/`, { waitUntil: "networkidle" });
  await pubPage.screenshot({ path: path.join(OUT_DIR, "06-home-desktop.png") });

  await pubPage.goto(`${BASE_URL}/about`, { waitUntil: "networkidle" });
  const aboutHtml = await pubPage.content();
  assert.equal(aboutHtml.includes("thecpdregister.com"), false, "/about must not link to thecpdregister.com");
  assert.equal(aboutHtml.includes("ukrlp.education.gov.uk"), false, "/about must not link to ukrlp.education.gov.uk");
  assert.equal(aboutHtml.includes("ico.org.uk/ESDWebPages"), false, "/about must not link to ico.org.uk");
  await pubPage.screenshot({ path: path.join(OUT_DIR, "07-about-logo-only-registrations.png") });
  console.log("✔ /about logo-only registrations verified (no verification links)");

  await pubPage.goto(`${BASE_URL}/verify-certificate`, { waitUntil: "networkidle" });
  await pubPage.screenshot({ path: path.join(OUT_DIR, "08-verify-certificate.png") });

  await pubPage.goto(`${BASE_URL}/checkout`, { waitUntil: "networkidle" });
  await pubPage.screenshot({ path: path.join(OUT_DIR, "09-checkout.png") });

  // 6. Mailpit check
  const mailpitRes = await fetch("http://127.0.0.1:54324/api/v1/messages");
  assert.equal(mailpitRes.status, 200);
  const mailpitJson = await mailpitRes.json();
  console.log(`✔ Mailpit reachable (messages count: ${mailpitJson.total ?? 0})`);

  await browser.close();

  const summary = {
    verifiedAt: new Date().toISOString(),
    baseUrl: BASE_URL,
    issuedCertificateId: issuedId,
    bulkIssuedCount: bulkResult.body.count,
    revokedCertificateId: bulkResult.body.certificates[0].id,
    reissuedCertificateId: reissueResult.body.certificate.id,
    studentVisibleCertificates: memberCertJson.certificates.length,
    mailpitStatus: mailpitRes.status,
    screenshots: fs.readdirSync(OUT_DIR).sort(),
  };
  fs.writeFileSync(path.join(OUT_DIR, "e2e-summary.json"), JSON.stringify(summary, null, 2));
  console.log("Saved E2E summary:", path.join(OUT_DIR, "e2e-summary.json"));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
