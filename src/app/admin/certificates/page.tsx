"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { CertificateRecord } from "@/lib/certificates";

export default function AdminCertificatesPage() {
  const [certificates, setCertificates] = useState<CertificateRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");

  useEffect(() => {
    let active = true;
    fetch("/api/admin/certificates")
      .then(async (res) => {
        const body = await res.json();
        if (!res.ok) throw new Error(body.error || "Unable to load certificates.");
        if (active) setCertificates(Array.isArray(body.certificates) ? body.certificates : []);
      })
      .catch((err: unknown) => {
        if (active) setError(err instanceof Error ? err.message : "Unable to load certificates.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filtered = certificates.filter(
    (c) =>
      !query.trim() ||
      c.id.toLowerCase().includes(query.toLowerCase()) ||
      c.name.toLowerCase().includes(query.toLowerCase()) ||
      c.course.toLowerCase().includes(query.toLowerCase()),
  );

  return (
    <section className="mx-auto max-w-6xl px-4 py-12">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold-dark">Admin Certificate Desk</p>
          <h1 className="mt-1 font-display text-3xl font-bold text-navy">Certificate Management</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/admin/certificates/issue" className="btn-gold text-xs">Issue Certificate</Link>
          <Link href="/admin/certificates/bulk" className="btn-navy text-xs">Bulk CSV Import</Link>
          <Link href="/admin/certificates/templates" className="btn-outline text-xs">Templates</Link>
          <Link href="/admin/certificates/revocations" className="btn-outline text-xs">Revocations</Link>
          <Link href="/admin/certificates/audit" className="btn-outline text-xs">Audit Log</Link>
        </div>
      </div>

      <div className="mt-6">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search certificates by reference, recipient or programme..."
          className="input max-w-md"
          aria-label="Search admin certificates"
        />
      </div>

      {loading ? (
        <p className="mt-6 rounded-xl border border-line bg-white p-6 text-sm text-slate-600">Loading certificates...</p>
      ) : error ? (
        <p className="mt-6 rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-800">{error}</p>
      ) : (
        <div className="mt-6 overflow-hidden rounded-xl border border-line bg-white shadow-card">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-line bg-cream text-xs font-bold uppercase tracking-wider text-navy">
              <tr>
                <th className="px-5 py-3">Reference</th>
                <th className="px-5 py-3">Recipient</th>
                <th className="px-5 py-3">Programme / Event</th>
                <th className="px-5 py-3">Issue Date</th>
                <th className="px-5 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {filtered.map((c) => (
                <tr key={c.id} className="hover:bg-cream/50">
                  <td className="px-5 py-3 font-mono text-xs text-navy">{c.id}</td>
                  <td className="px-5 py-3 font-semibold text-navy">{c.name}</td>
                  <td className="px-5 py-3 text-slate-600">{c.course}</td>
                  <td className="px-5 py-3 text-slate-600">{c.issued_date}</td>
                  <td className="px-5 py-3 uppercase text-xs font-bold text-navy">{c.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
