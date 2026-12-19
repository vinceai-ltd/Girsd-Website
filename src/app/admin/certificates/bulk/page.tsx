"use client";

import { useState } from "react";
import Link from "next/link";

export default function AdminBulkCertificatesPage() {
  const [csvText, setCsvText] = useState(
    "name,course,type_code,issued_date\nDr. Amina Al-Mansoor,CAIG — Certificate in AI Governance,EDU,2027-02-15\nProf. John Smith,ICMRISD 2027 Bangkok,CON,2027-05-22"
  );

  const rows = csvText
    .trim()
    .split(/\r?\n/)
    .slice(1)
    .map((line) => line.split(","));

  return (
    <section className="mx-auto max-w-5xl px-4 py-12">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-3xl font-bold text-navy">Bulk CSV Certificate Import</h1>
        <Link href="/admin/certificates" className="btn-outline text-xs">← Back</Link>
      </div>
      <p className="mt-2 text-sm text-slate-600">
        Paste CSV rows (`name,course,type_code,issued_date`) to validate and preview before batch approval.
      </p>
      <textarea
        rows={6}
        value={csvText}
        onChange={(e) => setCsvText(e.target.value)}
        className="input mt-4 font-mono text-xs"
        aria-label="Bulk CSV input"
      />
      <div className="mt-6 overflow-hidden rounded-xl border border-line bg-white shadow-card">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-line bg-cream text-xs font-bold uppercase text-navy">
            <tr>
              <th className="px-4 py-2.5">Recipient</th>
              <th className="px-4 py-2.5">Programme</th>
              <th className="px-4 py-2.5">Type</th>
              <th className="px-4 py-2.5">Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((r, i) => (
              <tr key={i}>
                <td className="px-4 py-2.5 font-medium text-navy">{r[0] || "—"}</td>
                <td className="px-4 py-2.5 text-slate-600">{r[1] || "—"}</td>
                <td className="px-4 py-2.5 font-mono text-xs">{r[2] || "EDU"}</td>
                <td className="px-4 py-2.5 text-slate-600">{r[3] || "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
