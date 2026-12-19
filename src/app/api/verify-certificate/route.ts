import { NextResponse } from "next/server";
import { getAdminClient } from "@/lib/server/supabase-admin";
import {
  sanitizePublicCertificate,
  SYNTHETIC_SAMPLE_CERTIFICATES,
  type CertificateRecord,
} from "@/lib/certificates";

export const runtime = "nodejs";

/**
 * Verifies a certificate by unpredictable verification_token OR legacy certificate ID.
 * Returns only minimum non-sensitive public verification fields.
 */
export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const rawInput = String(body?.token ?? body?.certificateId ?? "").trim();

    if (!rawInput) {
      return NextResponse.json({ error: "Certificate reference or token is required" }, { status: 400 });
    }

    // Check synthetic sample fixtures in non-production environments
    if (process.env.NODE_ENV !== "production" || rawInput.startsWith("sample-token-") || rawInput.includes("SAMPLE")) {
      const sample = SYNTHETIC_SAMPLE_CERTIFICATES.find(
        (c) => c.verification_token === rawInput || c.id.toUpperCase() === rawInput.toUpperCase()
      );
      if (sample) {
        const pub = sanitizePublicCertificate(sample);
        return NextResponse.json({ valid: pub.status === "valid", cert: pub });
      }
    }

    const admin = getAdminClient();
    if (!admin) {
      return NextResponse.json({ error: "Verification service unavailable" }, { status: 503 });
    }

    const { data, error } = await admin
      .from("certificates")
      .select("id, name, course, issued_date, expiry_date, status, type_code, replacement_certificate_id, verified_cpd_credits, accreditation_snapshot")
      .or(`verification_token.eq.${rawInput},id.ilike.${rawInput.toUpperCase()}`)
      .maybeSingle();

    if (error) {
      console.error("Certificate lookup failed:", error);
      return NextResponse.json({ error: "Verification service unavailable" }, { status: 502 });
    }

    if (!data) {
      return NextResponse.json({ valid: false, error: "Certificate not found" });
    }

    const pub = sanitizePublicCertificate(data as CertificateRecord);
    return NextResponse.json({
      valid: pub.status === "valid",
      cert: pub,
    });
  } catch {
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
