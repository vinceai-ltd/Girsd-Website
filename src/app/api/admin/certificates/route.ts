import { NextRequest, NextResponse } from "next/server";
import { getAdminClient } from "@/lib/server/supabase-admin";
import { isAdminRequest } from "@/lib/server/admin-auth";
import {
  CERTIFICATE_TYPES,
  generateVerificationToken,
  type CertificateTypeCode,
} from "@/lib/certificates";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  if (!(await isAdminRequest(req))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const admin = getAdminClient();
  if (!admin) return NextResponse.json({ error: "Database unavailable" }, { status: 503 });

  const q = req.nextUrl.searchParams.get("q")?.trim() ?? "";
  let query = admin
    .from("certificates")
    .select("id, name, course, type_code, issued_date, expiry_date, status, verification_token, replacement_certificate_id, created_at")
    .order("created_at", { ascending: false })
    .limit(100);

  if (q) {
    query = query.or(`id.ilike.%${q}%,name.ilike.%${q}%,course.ilike.%${q}%`);
  }

  const { data, error } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ certificates: data ?? [] });
}

export async function POST(req: NextRequest) {
  if (!(await isAdminRequest(req))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const admin = getAdminClient();
  if (!admin) return NextResponse.json({ error: "Database unavailable" }, { status: 503 });

  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });

  const name = String(body.name ?? "").trim();
  const course = String(body.course ?? "").trim();
  const typeCode = String(body.type_code ?? "EDU").toUpperCase() as CertificateTypeCode;
  const issuedDate = String(body.issued_date ?? new Date().toISOString().slice(0, 10));
  const idempotencyKey = body.idempotency_key ? String(body.idempotency_key) : null;

  if (!name || !course || !CERTIFICATE_TYPES[typeCode]) {
    return NextResponse.json({ error: "Valid name, course, and type_code are required." }, { status: 400 });
  }

  const year = new Date(issuedDate).getUTCFullYear() || new Date().getUTCFullYear();
  const { data: refData, error: refErr } = await admin.rpc("next_girsd_certificate_ref", {
    p_type: typeCode,
    p_year: year,
  });
  if (refErr || !refData) {
    return NextResponse.json({ error: "Failed to allocate certificate reference." }, { status: 500 });
  }

  const certId = String(refData);
  const token = generateVerificationToken();

  const { data: inserted, error: insertErr } = await admin
    .from("certificates")
    .insert({
      id: certId,
      name,
      course,
      type_code: typeCode,
      issued_date: issuedDate,
      expiry_date: body.expiry_date || null,
      user_id: body.user_id || null,
      verification_token: token,
      status: "valid",
      issued_by: "admin",
      idempotency_key: idempotencyKey,
    })
    .select("id, name, course, type_code, issued_date, status, verification_token")
    .single();

  if (insertErr) {
    return NextResponse.json({ error: insertErr.message }, { status: 409 });
  }

  await Promise.all([
    admin.from("certificate_status_history").insert({
      certificate_id: certId,
      previous_status: null,
      new_status: "valid",
      changed_by: "admin",
      reason: "Initial issuance",
    }),
    admin.from("certificate_audit_logs").insert({
      certificate_id: certId,
      actor: "admin",
      action: "ISSUED",
      details: { type_code: typeCode, course },
    }),
  ]);

  return NextResponse.json({ certificate: inserted }, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  if (!(await isAdminRequest(req))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const admin = getAdminClient();
  if (!admin) return NextResponse.json({ error: "Database unavailable" }, { status: 503 });

  const body = await req.json().catch(() => null);
  const certId = String(body?.id ?? "").trim();
  const reason = String(body?.reason ?? "Administrative revocation").trim();
  if (!certId) return NextResponse.json({ error: "Certificate ID required" }, { status: 400 });

  const { error: updErr } = await admin
    .from("certificates")
    .update({ status: "revoked", revocation_reason: reason, updated_at: new Date().toISOString() })
    .eq("id", certId);
  if (updErr) return NextResponse.json({ error: updErr.message }, { status: 500 });

  await Promise.all([
    admin.from("certificate_revocations").insert({
      certificate_id: certId,
      revoked_by: "admin",
      reason,
    }),
    admin.from("certificate_status_history").insert({
      certificate_id: certId,
      previous_status: "valid",
      new_status: "revoked",
      changed_by: "admin",
      reason,
    }),
    admin.from("certificate_audit_logs").insert({
      certificate_id: certId,
      actor: "admin",
      action: "REVOKED",
      details: { reason },
    }),
  ]);

  return NextResponse.json({ ok: true, id: certId, status: "revoked" });
}
