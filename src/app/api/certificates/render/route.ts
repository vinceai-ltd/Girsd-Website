import fs from "node:fs";
import path from "node:path";
import { NextRequest, NextResponse } from "next/server";
import { CERTIFICATE_TYPES, type CertificateRecord, type CertificateTypeCode } from "@/lib/certificates";
import { generateQrDataUrl, renderCertificateHtml } from "@/lib/certificate-render";
import { isAdminRequest } from "@/lib/server/admin-auth";
import { getAdminClient } from "@/lib/server/supabase-admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function loadCrestDataUri(): string {
  const crestPath = path.join(process.cwd(), "public", "girsd-crest-transparent.png");
  const base64 = fs.readFileSync(crestPath).toString("base64");
  return `data:image/png;base64,${base64}`;
}

export async function GET(req: NextRequest) {
  const id = req.nextUrl.searchParams.get("id")?.trim() || "";
  const sampleType = req.nextUrl.searchParams.get("sampleType")?.trim().toUpperCase() as CertificateTypeCode | undefined;

  const isAdmin = await isAdminRequest(req);
  if (!isAdmin) {
    return NextResponse.json({ error: "Admin authorization required." }, { status: 401 });
  }

  let cert: CertificateRecord | null = null;
  if (sampleType && sampleType in CERTIFICATE_TYPES) {
    cert = {
      id: `GIRSD-${sampleType}-2027-SAMPLE`,
      verification_token: `sample-${sampleType.toLowerCase()}-verification`,
      name: "Dr. Eleanor Vance (Sample)",
      course: `Sample ${CERTIFICATE_TYPES[sampleType].label} Programme`,
      type_code: sampleType,
      issued_date: "2027-02-15",
      status: "valid",
      is_sample: true,
    };
  } else if (id) {
    const admin = getAdminClient();
    if (!admin) {
      return NextResponse.json({ error: "Database unavailable." }, { status: 503 });
    }
    const { data, error } = await admin
      .from("certificates")
      .select("id, verification_token, user_id, name, course, type_code, issued_date, expiry_date, status, verified_cpd_credits")
      .eq("id", id)
      .maybeSingle();
    if (error || !data) {
      return NextResponse.json({ error: "Certificate not found." }, { status: 404 });
    }
    cert = data as CertificateRecord;
  }

  if (!cert) {
    return NextResponse.json({ error: "Provide ?id=... or ?sampleType=EDU." }, { status: 400 });
  }

  const baseUrl = req.nextUrl.origin;
  const verifyUrl = cert.verification_token
    ? `${baseUrl}/verify/${encodeURIComponent(cert.verification_token)}`
    : `${baseUrl}/verify-certificate?id=${encodeURIComponent(cert.id)}`;

  const html = renderCertificateHtml(cert, {
    baseUrl,
    crestDataUri: loadCrestDataUri(),
    qrDataUri: await generateQrDataUrl(verifyUrl),
    showSampleWatermark: Boolean(cert.is_sample),
  });

  return new NextResponse(html, {
    status: 200,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}
