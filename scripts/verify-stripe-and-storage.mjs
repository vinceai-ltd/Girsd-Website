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
const WEBHOOK_SECRET = process.env.STRIPE_WEBHOOK_SECRET || "whsec_local_qa_fixture";

async function main() {
  const admin = createClient(SUPABASE_URL, SERVICE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const anon = createClient(SUPABASE_URL, ANON_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const stripe = new Stripe("sk_test_local_qa_fixture");

  // 1. Checkout auth & validation checks (local server running with sk_test_local_qa_fixture)
  const unauthCheckout = await fetch(`${BASE_URL}/api/checkout`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ kind: "course", slug: "caig-certificate-in-ai-governance" }),
  });
  assert.equal(unauthCheckout.status, 401, `Expected 401 for unauth checkout, got ${unauthCheckout.status}`);
  console.log("✔ Unauthenticated /api/checkout rejected with 401");

  const { data: usersList } = await admin.auth.admin.listUsers({ perPage: 200 });
  const student = usersList?.users?.find((u) => u.email === "qa-student@globalrsd.test");
  assert.ok(student, "Synthetic student user qa-student@globalrsd.test must exist");

  const { data: signIn } = await anon.auth.signInWithPassword({
    email: "qa-student@globalrsd.test",
    password: "GirsdQaStudent!2027",
  });
  assert.ok(signIn?.session?.access_token, "Student sign-in token required");

  const badItemCheckout = await fetch(`${BASE_URL}/api/checkout`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${signIn.session.access_token}`,
    },
    body: JSON.stringify({ kind: "course", slug: "non-existent-course" }),
  });
  assert.equal(badItemCheckout.status, 400, `Expected 400 for invalid course, got ${badItemCheckout.status}`);
  console.log("✔ Authenticated /api/checkout rejects unknown/tampered course with 400");

  // 2. Signed Stripe Webhook fixture tests
  const sessionId = `cs_test_local_${Date.now()}`;
  const eventPayload = JSON.stringify({
    id: `evt_test_local_${Date.now()}`,
    object: "event",
    api_version: "2024-06-20",
    type: "checkout.session.completed",
    data: {
      object: {
        id: sessionId,
        object: "checkout.session",
        payment_status: "paid",
        amount_total: 49900,
        currency: "gbp",
        customer_details: { email: "qa-student@globalrsd.test", name: "QA Synthetic Scholar" },
        metadata: {
          user_id: student.id,
          kind: "course",
          title: "Executive Certificate in AI Governance (CAIG)",
          slug: "caig-certificate-in-ai-governance",
          quantity: "1",
        },
      },
    },
  });

  // 2a. Invalid signature rejected
  const badSigRes = await fetch(`${BASE_URL}/api/stripe/webhook`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "stripe-signature": "t=123,v1=deadbeef" },
    body: eventPayload,
  });
  assert.equal(badSigRes.status, 400, `Invalid Stripe webhook signature must return 400, got ${badSigRes.status}`);
  console.log("✔ Invalid Stripe webhook signature rejected with 400");

  // 2b. Valid signed webhook accepted & persisted to orders
  const validSig = stripe.webhooks.generateTestHeaderString({
    payload: eventPayload,
    secret: WEBHOOK_SECRET,
  });
  const goodSigRes = await fetch(`${BASE_URL}/api/stripe/webhook`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "stripe-signature": validSig },
    body: eventPayload,
  });
  assert.equal(goodSigRes.status, 200, `Valid signed webhook failed: ${await goodSigRes.clone().text()}`);

  const { data: orderRows } = await admin
    .from("orders")
    .select("id, stripe_session_id, status, amount, user_id")
    .eq("stripe_session_id", sessionId);
  assert.equal(orderRows?.length, 1, "Expected 1 order row created from signed webhook");
  assert.equal(orderRows[0].status, "paid");

  // 2c. Idempotent replay check
  const replayRes = await fetch(`${BASE_URL}/api/stripe/webhook`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "stripe-signature": validSig },
    body: eventPayload,
  });
  assert.equal(replayRes.status, 200);
  const { data: orderRowsAfter } = await admin
    .from("orders")
    .select("id")
    .eq("stripe_session_id", sessionId);
  assert.equal(orderRowsAfter?.length, 1, "Webhook replay must not duplicate orders");
  console.log(`✔ Signed Stripe webhook persisted order ${sessionId} idempotently`);

  // 3. Storage permissions & signed URL expiration
  const samplePdfPath = path.join(process.cwd(), "docs/audit/verified-certificates/pdfs/01-EDU-SAMPLE.pdf");
  const pdfBytes = fs.readFileSync(samplePdfPath);
  const storagePath = `qa-verification/${student.id}/01-EDU-SAMPLE.pdf`;

  const { error: upErr } = await admin.storage
    .from("certificates")
    .upload(storagePath, pdfBytes, { contentType: "application/pdf", upsert: true });
  assert.equal(upErr, null, `Storage upload failed: ${upErr?.message}`);

  // Anon cannot download directly
  const { error: anonDlErr } = await anon.storage.from("certificates").download(storagePath);
  assert.ok(anonDlErr, "Anon must NOT be able to download from private certificates bucket");
  console.log("✔ Private certificates bucket blocks anonymous downloads");

  // 1-second signed URL works immediately, expires after 2.2 seconds
  const { data: signed, error: signErr } = await admin.storage
    .from("certificates")
    .createSignedUrl(storagePath, 1);
  assert.equal(signErr, null);
  assert.ok(signed?.signedUrl);

  const activeRes = await fetch(signed.signedUrl);
  assert.equal(activeRes.status, 200, `Signed URL must return 200 while valid, got ${activeRes.status}`);
  const dlBuf = Buffer.from(await activeRes.arrayBuffer());
  assert.equal(dlBuf.subarray(0, 5).toString("ascii"), "%PDF-");
  console.log("✔ Short-lived signed URL downloads valid %PDF- bytes while active");

  await new Promise((r) => setTimeout(r, 2200));
  const expiredRes = await fetch(signed.signedUrl);
  assert.ok([400, 401, 403, 404].includes(expiredRes.status), `Expired signed URL must fail, got ${expiredRes.status}`);
  console.log(`✔ Signed URL expired cleanly after TTL (HTTP ${expiredRes.status})`);

  // 4. Authenticated member certificate download API check
  const certListRes = await fetch(`${BASE_URL}/api/member/certificates`, {
    headers: { Authorization: `Bearer ${signIn.session.access_token}` },
  });
  assert.equal(certListRes.status, 200);
  const certListJson = await certListRes.json();
  assert.ok(Array.isArray(certListJson.certificates) && certListJson.certificates.length > 0);
  console.log(`✔ Authenticated member certificates API returned ${certListJson.certificates.length} certificate(s)`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
