"use client";

import { useState } from "react";
import Link from "next/link";
import CertificateTemplate from "@/components/CertificateTemplate";
import {
  CERTIFICATE_TYPES,
  formatCertificateReference,
  type CertificateTypeCode,
} from "@/lib/certificates";

export default function AdminIssueCertificatePage() {
  const [typeCode, setTypeCode] = useState<CertificateTypeCode>("EDU");
  const [name, setName] = useState("Dr. Amina Al-Mansoor");
  const [course, setCourse] = useState("CAIG — Certificate in AI Governance");
  const [issuedDate, setIssuedDate] = useState("2027-02-15");

  const refId = formatCertificateReference(typeCode, 2027, 1);

  return (
    <section className="mx-auto max-w-6xl px-4 py-12">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-3xl font-bold text-navy">Issue Individual Certificate</h1>
        <Link href="/admin/certificates" className="btn-outline text-xs">← Back</Link>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[360px_1fr]">
        <form className="card h-fit space-y-4 p-6" onSubmit={(e) => e.preventDefault()}>
          <div>
            <label htmlFor="cert-type" className="label">Certificate Type</label>
            <select
              id="cert-type"
              value={typeCode}
              onChange={(e) => setTypeCode(e.target.value as CertificateTypeCode)}
              className="input mt-1"
            >
              {(Object.keys(CERTIFICATE_TYPES) as CertificateTypeCode[]).map((code) => (
                <option key={code} value={code}>{code} — {CERTIFICATE_TYPES[code].label}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="cert-name" className="label">Recipient Name</label>
            <input id="cert-name" value={name} onChange={(e) => setName(e.target.value)} className="input mt-1" />
          </div>
          <div>
            <label htmlFor="cert-course" className="label">Programme / Event</label>
            <input id="cert-course" value={course} onChange={(e) => setCourse(e.target.value)} className="input mt-1" />
          </div>
          <div>
            <label htmlFor="cert-date" className="label">Issue Date</label>
            <input id="cert-date" type="date" value={issuedDate} onChange={(e) => setIssuedDate(e.target.value)} className="input mt-1" />
          </div>
          <button type="button" onClick={() => window.print()} className="btn-gold w-full text-xs">
            Preview / Print PDF
          </button>
        </form>

        <CertificateTemplate
          cert={{
            id: refId,
            name,
            course,
            type_code: typeCode,
            issued_date: issuedDate,
            status: "valid",
            is_sample: true,
          }}
          showSampleWatermark
        />
      </div>
    </section>
  );
}
