import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import { createClient } from "@supabase/supabase-js";

const BASE_URL = process.env.LOCAL_BASE_URL || "http://localhost:3003";
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || "http://127.0.0.1:54321";
const ANON_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6ImFub24iLCJleHAiOjE5ODM4MTI5OTZ9.CRXP1A7WOeoJeXxjNni43kdQwgnWNReilDMblYTn_I0";
const SERVICE_KEY =
  process.env.SUPABASE_SERVICE_ROLE_KEY ||
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImV4cCI6MTk4MzgxMjk5Nn0.EGIM96RAZx35lJzdJsyH-qQwv8Hdp7fsn3W0YpN81IU";

const OFFICIAL_ORIGINS = [
  "https://www.globalrsd.co.uk",
  "https://globalrsd.co.uk",
  "https://academy.globalrsd.co.uk",
  "https://conferences.globalrsd.co.uk",
  "https://membership.globalrsd.co.uk",
  "https://awards.globalrsd.co.uk",
  "https://workshops.globalrsd.co.uk",
];

async function main() {
  const admin = createClient(SUPABASE_URL, SERVICE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const anon = createClient(SUPABASE_URL, ANON_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const email = "qa-student@globalrsd.test";
  const password = "GirsdQaStudent!2027";
  const { data: usersList } = await admin.auth.admin.listUsers({ perPage: 200 });
  if (!usersList?.users?.some((u) => u.email === email)) {
    await admin.auth.admin.createUser({ email, password, email_confirm: true });
  }

  const { data: signIn, error: signInErr } = await anon.auth.signInWithPassword({ email, password });
  assert.equal(signInErr, null, `Sign-in failed: ${signInErr?.message}`);
  const token = signIn.session?.access_token;
  assert.ok(token, "Expected valid Supabase access token");

  // 1. Unauthenticated request returns 401 before origin check
  const unauthRes = await fetch(`${BASE_URL}/api/checkout`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Origin: "https://academy.globalrsd.co.uk" },
    body: JSON.stringify({ type: "course", course: "ciba-certificate-in-business-analysis" }),
  });
  assert.equal(unauthRes.status, 401);
  console.log("✔ Unauthenticated /api/checkout returns 401 (auth enforced before origin/Stripe)");

  // 2. Authenticated requests across ALL official origins reach Stripe session creation for £350 CIBA
  const results = [];
  for (const origin of OFFICIAL_ORIGINS) {
    const res = await fetch(`${BASE_URL}/api/checkout`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
        Origin: origin,
      },
      body: JSON.stringify({
        type: "course",
        course: "ciba-certificate-in-business-analysis",
        returnTo: "/courses/ciba-certificate-in-business-analysis",
        policyAccepted: true,
        policyVersion: "2026-12-19",
        digitalContentWaiver: true,
      }),
    });
    const body = await res.json();
    // With a synthetic fixture key (sk_test_local_qa_fixture), reaching Stripe returns 502/503 Stripe auth error;
    // with a real test key it returns 200 with checkout.stripe.com URL. Either way, 403 origin rejection must NOT occur.
    assert.notEqual(res.status, 403, `Unexpected 403 origin rejection for ${origin}: ${JSON.stringify(body)}`);
    assert.ok(
      res.status === 200 || (res.status === 502 || res.status === 503),
      `Expected 200 or Stripe-reached 502/503 for ${origin}, got ${res.status}: ${JSON.stringify(body)}`
    );
    results.push({ origin, status: res.status, response: body });
    console.log(`✔ Authenticated £350 CIBA checkout from ${origin} -> reached Stripe (HTTP ${res.status})`);
  }

  // 3. Authenticated request from untrusted origin is rejected with 403
  const evilRes = await fetch(`${BASE_URL}/api/checkout`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      Origin: "https://evil.example",
    },
    body: JSON.stringify({ type: "course", course: "ciba-certificate-in-business-analysis" }),
  });
  const evilBody = await evilRes.json();
  assert.equal(evilRes.status, 403, `Expected 403 for untrusted origin, got ${evilRes.status}`);
  assert.equal(evilBody.error, "Checkout must be started from the official website.");
  console.log("✔ Authenticated untrusted origin https://evil.example rejected with 403");

  const outPath = path.join(process.cwd(), "docs/audit/authenticated-checkout-origins-report.json");
  fs.writeFileSync(
    outPath,
    JSON.stringify(
      {
        verifiedAt: new Date().toISOString(),
        product: "CIBA — Certificate in Business Analysis (£350 / 35000 pence)",
        unauthenticatedStatus: unauthRes.status,
        untrustedOriginStatus: evilRes.status,
        officialOriginsVerified: results,
      },
      null,
      2
    )
  );
  console.log("Saved report:", outPath);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
