import type { Metadata } from "next";
import Link from "next/link";
import { getAdminClient } from "@/lib/server/supabase-admin";
import {
  sanitizePublicCertificate,
  SYNTHETIC_SAMPLE_CERTIFICATES,
  type CertificateRecord,
  type PublicVerificationResult,
} from "@/lib/certificates";

export const metadata: Metadata = {
  title: "Certificate Verification",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

async function lookupCertificate(tokenOrId: string): Promise<PublicVerificationResult | null> {
  const clean = decodeURIComponent(tokenOrId).trim();
  if (!clean) return null;

  const sample = SYNTHETIC_SAMPLE_CERTIFICATES.find(
    (c) => c.verification_token === clean || c.id.toUpperCase() === clean.toUpperCase()
  );
  if (sample) return sanitizePublicCertificate(sample);

  const admin = getAdminClient();
  if (!admin) return null;

  const { data } = await admin
    .from("certificates")
    .select("id, name, course, issued_date, expiry_date, status, type_code, replacement_certificate_id, verified_cpd_credits, accreditation_snapshot")
    .or(`verification_token.eq.${clean},id.ilike.${clean.toUpperCase()}`)
    .maybeSingle();

  if (!data) return null;
  return sanitizePublicCertificate(data as CertificateRecord);
}

const STATUS_BADGE: Record<string, { label: string; cls: string; message: string }> = {
  valid: {
    label: "Valid Certificate",
    cls: "border-emerald-200 bg-emerald-50 text-emerald-900",
    message: "This certificate is authentic and currently active in GIRSD records.",
  },
  expired: {
    label: "Expired Certificate",
    cls: "border-amber-200 bg-amber-50 text-amber-900",
    message: "This certificate was validly issued but has passed its validity period.",
  },
  revoked: {
    label: "Revoked Certificate",
    cls: "border-red-200 bg-red-50 text-red-900",
    message: "This certificate has been revoked by GIRSD and is no longer valid.",
  },
  superseded: {
    label: "Superseded Certificate",
    cls: "border-slate-300 bg-slate-100 text-slate-900",
    message: "This certificate has been replaced by a newer reissued credential.",
  },
};

export default async function VerifyTokenPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const cert = await lookupCertificate(token);

  return (
    <section className="mx-auto max-w-2xl px-4 py-16">
      <div className="card p-8">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold-dark">
          GIRSD Official Verification
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold text-navy">
          Certificate Verification Result
        </h1>

        {!cert ? (
          <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-6 text-red-900">
            <p className="font-display text-lg font-bold">Certificate unavailable</p>
            <p className="mt-2 text-sm">
              We couldn&apos;t verify this certificate. Check the details or contact GIRSD for help.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link href="/verify-certificate" className="btn-navy text-xs">
                Try another reference
              </Link>
              <Link href="/contact?enquiry=certificate" className="btn-outline text-xs">
                Contact GIRSD
              </Link>
            </div>
          </div>
        ) : (
          <div className="mt-6 space-y-6">
            <div className={`rounded-xl border p-5 ${(STATUS_BADGE[cert.status] ?? STATUS_BADGE.valid).cls}`}>
              <p className="font-display text-lg font-bold">
                {(STATUS_BADGE[cert.status] ?? STATUS_BADGE.valid).label}
                {cert.is_sample ? " (SAMPLE PREVIEW)" : ""}
              </p>
              <p className="mt-1 text-sm">{(STATUS_BADGE[cert.status] ?? STATUS_BADGE.valid).message}</p>
            </div>

            <dl className="divide-y divide-line rounded-xl border border-line bg-cream/40 px-5 text-sm">
              <div className="flex justify-between py-3">
                <dt className="font-semibold text-navy">Reference</dt>
                <dd className="font-mono text-slate-700">{cert.id}</dd>
              </div>
              <div className="flex justify-between py-3">
                <dt className="font-semibold text-navy">Recipient</dt>
                <dd className="font-semibold text-navy">{cert.name}</dd>
              </div>
              <div className="flex justify-between py-3">
                <dt className="font-semibold text-navy">Programme / Event</dt>
                <dd className="text-right text-slate-700">{cert.course}</dd>
              </div>
              <div className="flex justify-between py-3">
                <dt className="font-semibold text-navy">Issue Date</dt>
                <dd className="text-slate-700">{cert.issued_date}</dd>
              </div>
              {cert.expiry_date && (
                <div className="flex justify-between py-3">
                  <dt className="font-semibold text-navy">Expiry Date</dt>
                  <dd className="text-slate-700">{cert.expiry_date}</dd>
                </div>
              )}
              {cert.replacement_certificate_id && (
                <div className="flex justify-between py-3">
                  <dt className="font-semibold text-navy">Replacement Ref</dt>
                  <dd className="font-mono text-gold-dark">{cert.replacement_certificate_id}</dd>
                </div>
              )}
            </dl>
          </div>
        )}
      </div>
    </section>
  );
}
