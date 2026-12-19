import Link from "next/link";

export default function AdminCertificateAuditPage() {
  const sampleLogs = [
    { at: "2027-02-15 10:12 UTC", actor: "admin@globalrsd.co.uk", action: "ISSUED", ref: "GIRSD-EDU-2027-000001" },
    { at: "2026-10-20 14:05 UTC", actor: "admin@globalrsd.co.uk", action: "REVOKED", ref: "GIRSD-CON-2026-000003" },
  ];

  return (
    <section className="mx-auto max-w-5xl px-4 py-12">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-3xl font-bold text-navy">Certificate Audit Trail</h1>
        <Link href="/admin/certificates" className="btn-outline text-xs">← Back</Link>
      </div>
      <div className="mt-6 overflow-hidden rounded-xl border border-line bg-white shadow-card">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-line bg-cream text-xs font-bold uppercase text-navy">
            <tr>
              <th className="px-5 py-3">Timestamp</th>
              <th className="px-5 py-3">Actor</th>
              <th className="px-5 py-3">Action</th>
              <th className="px-5 py-3">Reference</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {sampleLogs.map((l, idx) => (
              <tr key={idx}>
                <td className="px-5 py-3 text-slate-600">{l.at}</td>
                <td className="px-5 py-3 text-navy">{l.actor}</td>
                <td className="px-5 py-3 font-bold text-navy">{l.action}</td>
                <td className="px-5 py-3 font-mono text-xs">{l.ref}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
