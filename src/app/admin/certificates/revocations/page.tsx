"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { CertificateRecord } from "@/lib/certificates";

export default function AdminCertificateRevocationsPage() {
  const [revoked, setRevoked] = useState<CertificateRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/certificates")
      .then((res) => res.json())
      .then((body) => {
        if (!active) return;
        const rows = Array.isArray(body.certificates) ? (body.certificates as CertificateRecord[]) : [];
        setRevoked(rows.filter((c) => c.status === "revoked" || c.status === "superseded"));
      })
      .catch(() => {
        if (active) setRevoked([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="mx-auto max-w-5xl px-4 py-12">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-3xl font-bold text-navy">Certificate Revocations &amp; Reissuance</h1>
        <Link href="/admin/certificates" className="btn-outline text-xs">← Back</Link>
      </div>
      <div className="mt-6 space-y-4">
        {loading ? (
          <p className="card p-6 text-sm text-slate-600">Loading revocation records...</p>
        ) : revoked.length === 0 ? (
          <p className="card p-6 text-sm text-slate-600">No revoked or superseded certificates recorded.</p>
        ) : (
          revoked.map((c) => (
            <div key={c.id} className="card p-6">
              <p className="font-mono text-xs font-bold text-red-700">{c.id} · {c.status.toUpperCase()}</p>
              <h2 className="mt-1 font-display text-lg font-bold text-navy">{c.name} — {c.course}</h2>
              {c.revocation_reason && <p className="mt-1 text-sm text-slate-600">Reason: {c.revocation_reason}</p>}
            </div>
          ))
        )}
      </div>
    </section>
  );
}
