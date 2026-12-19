"use client";

import { useState } from "react";
import Link from "next/link";
import CertificateTemplate from "@/components/CertificateTemplate";
import { CERTIFICATE_TYPES, formatCertificateReference, type CertificateTypeCode } from "@/lib/certificates";

export default function AdminCertificateTemplatesPage() {
  const [activeCode, setActiveCode] = useState<CertificateTypeCode>("EDU");
  const refId = formatCertificateReference(activeCode, 2027, 1);

  return (
    <section className="mx-auto max-w-6xl px-4 py-12">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-3xl font-bold text-navy">Certificate Templates (10 Types)</h1>
        <div className="flex items-center gap-2">
          <a
            href={`/api/certificates/render?sampleType=${activeCode}`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-gold text-xs"
          >
            Open Certificate-Only Print View
          </a>
          <Link href="/admin/certificates" className="btn-outline text-xs">← Back</Link>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        {(Object.keys(CERTIFICATE_TYPES) as CertificateTypeCode[]).map((code) => (
          <button
            key={code}
            type="button"
            onClick={() => setActiveCode(code)}
            className={`rounded-md px-3 py-1.5 text-xs font-bold transition ${
              activeCode === code ? "bg-gold text-navy" : "bg-navy text-white hover:bg-navy-light"
            }`}
          >
            {code} · {CERTIFICATE_TYPES[code].label}
          </button>
        ))}
      </div>

      <div className="mt-8">
        <CertificateTemplate
          cert={{
            id: refId,
            name: "Sample Recipient Name",
            course: `Sample ${CERTIFICATE_TYPES[activeCode].label} Programme`,
            type_code: activeCode,
            issued_date: "2027-02-15",
            status: "valid",
            is_sample: true,
          }}
          showSampleWatermark
        />
      </div>
    </section>
  );
}
