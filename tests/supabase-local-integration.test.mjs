import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { createClient } from "@supabase/supabase-js";
import crypto from "node:crypto";

const SUPABASE_URL = process.env.LOCAL_SUPABASE_URL || "http://127.0.0.1:54321";
const ANON_KEY =
  process.env.LOCAL_SUPABASE_ANON_KEY ||
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6ImFub24iLCJleHAiOjE5ODM4MTI5OTZ9.CRXP1A7WOeoJeXxjNni43kdQwgnWNReilDMblYTn_I0";
const SERVICE_KEY =
  process.env.LOCAL_SUPABASE_SERVICE_KEY ||
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImV4cCI6MTk4MzgxMjk5Nn0.EGIM96RAZx35lJzdJsyH-qQwv8Hdp7fsn3W0YpN81IU";

describe("Local Supabase integration: DB, RLS, Storage, Sequences & Legacy", () => {
  const admin = createClient(SUPABASE_URL, SERVICE_KEY, { auth: { persistSession: false } });
  const anon = createClient(SUPABASE_URL, ANON_KEY, { auth: { persistSession: false } });

  it("preserves legacy certificate GIRSD-2026-001 and blocks anon table scraping", async () => {
    const { data: legacy } = await admin.from("certificates").select("id, name").eq("id", "GIRSD-2026-001").single();
    assert.equal(legacy?.id, "GIRSD-2026-001");

    const { data: anonRows } = await anon.from("certificates").select("id");
    assert.deepEqual(anonRows ?? [], []);
  });

  it("allocates atomic sequential references concurrently without collision", async () => {
    const [r1, r2] = await Promise.all([
      admin.rpc("next_girsd_certificate_ref", { p_type: "EDU", p_year: 2027 }),
      admin.rpc("next_girsd_certificate_ref", { p_type: "EDU", p_year: 2027 }),
    ]);
    assert.ok(r1.data && r2.data);
    assert.notEqual(r1.data, r2.data);
    assert.match(String(r1.data), /^GIRSD-EDU-2027-\d{6}$/);
  });

  it("enforces RLS user isolation across synthetic Student and Unrelated accounts", async () => {
    const pw = "SyntheticTest!2027";
    const sEmail = `student-${Date.now()}@synthetic.girsd.test`;
    const uEmail = `unrelated-${Date.now()}@synthetic.girsd.test`;

    const { data: sUser } = await admin.auth.admin.createUser({ email: sEmail, password: pw, email_confirm: true });
    const { data: uUser } = await admin.auth.admin.createUser({ email: uEmail, password: pw, email_confirm: true });
    assert.ok(sUser.user && uUser.user);

    const { data: refId } = await admin.rpc("next_girsd_certificate_ref", { p_type: "EDU", p_year: 2027 });
    const token = crypto.randomBytes(16).toString("hex");
    const { error: insErr } = await admin.from("certificates").insert({
      id: refId,
      name: "Synthetic Student",
      course: "CAIG — Certificate in AI Governance",
      type_code: "EDU",
      user_id: sUser.user.id,
      verification_token: token,
      status: "valid",
    });
    assert.equal(insErr, null);

    // Sign in as Student -> sees own certificate
    const studentClient = createClient(SUPABASE_URL, ANON_KEY, { auth: { persistSession: false } });
    await studentClient.auth.signInWithPassword({ email: sEmail, password: pw });
    const { data: sCerts } = await studentClient.from("certificates").select("id").eq("id", refId);
    assert.equal(sCerts?.length, 1);

    // Sign in as Unrelated User -> sees 0 rows for Student's certificate
    const unrelatedClient = createClient(SUPABASE_URL, ANON_KEY, { auth: { persistSession: false } });
    await unrelatedClient.auth.signInWithPassword({ email: uEmail, password: pw });
    const { data: uCerts } = await unrelatedClient.from("certificates").select("id").eq("id", refId);
    assert.equal(uCerts?.length ?? 0, 0);
  });

  it("uploads to private Storage bucket and issues short-lived signed download URL", async () => {
    await admin.storage.createBucket("certificates", { public: false }).catch(() => {});
    const path = `synthetic/test-${Date.now()}.pdf`;
    const { error: upErr } = await admin.storage.from("certificates").upload(path, Buffer.from("%PDF-1.4 synthetic"), {
      contentType: "application/pdf",
      upsert: true,
    });
    assert.equal(upErr, null);

    const { data: signed, error: signErr } = await admin.storage.from("certificates").createSignedUrl(path, 60);
    assert.equal(signErr, null);
    assert.ok(signed?.signedUrl);

    // Public URL without token must fail
    const { data: pubData } = anon.storage.from("certificates").getPublicUrl(path);
    const res = await fetch(pubData.publicUrl);
    assert.notEqual(res.status, 200);
  });
});
