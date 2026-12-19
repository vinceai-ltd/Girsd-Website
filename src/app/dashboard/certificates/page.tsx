"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import CertificateTemplate from "@/components/CertificateTemplate";
import { getSupabase } from "@/lib/supabase";
import {
  CERTIFICATE_TYPES,
  type CertificateRecord,
  type CertificateTypeCode,
} from "@/lib/certificates";

export default function DashboardCertificatesPage() {
  const [certificates, setCertificates] = useState<CertificateRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>("ALL");
  const [selected, setSelected] = useState<CertificateRecord | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function loadCertificates() {
      setLoading(true);
      setError(null);
      try {
        const sb = getSupabase();
        const sessionRes = sb ? await sb.auth.getSession() : null;
        const token = sessionRes?.data.session?.access_token;
        if (!token) {
          if (active) {
            setError("Please sign in to view your issued certificates.");
            setLoading(false);
          }
          return;
        }
        const res = await fetch("/api/member/certificates", {
          headers: { Authorization: `Bearer ${token}` },
        });
        const body = await res.json();
        if (!res.ok) {
          throw new Error(body.error || "Unable to load certificates.");
        }
        if (active) {
          const rows = Array.isArray(body.certificates) ? (body.certificates as CertificateRecord[]) : [];
          setCertificates(rows);
          setSelected(rows[0] ?? null);
        }
      } catch (err: unknown) {
        if (active) {
          setError(err instanceof Error ? err.message : "Unable to load certificates.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    void loadCertificates();
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return certificates.filter((c) => {
      const matchesType = typeFilter === "ALL" || c.type_code === typeFilter;
      const matchesQ = !q || c.id.toLowerCase().includes(q) || c.course.toLowerCase().includes(q) || c.name.toLowerCase().includes(q);
      return matchesType && matchesQ;
    });
  }, [certificates, query, typeFilter]);

  function copyLink(cert: CertificateRecord) {
    const url = `${window.location.origin}/verify/${cert.verification_token ?? cert.id}`;
    navigator.clipboard?.writeText(url);
    setCopiedId(cert.id);
    setTimeout(() => setCopiedId(null), 2000);
  }

  return (
    <section className="mx-auto max-w-6xl px-4 py-12">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold-dark">Member &amp; Learner Portal</p>
          <h1 className="mt-1 font-display text-3xl font-bold text-navy">My Certificates</h1>
          <p className="mt-1 text-sm text-slate-600">
            View your verified GIRSD credentials, copy verification links, and print official certificates.
          </p>
        </div>
        <Link href="/dashboard" className="btn-outline text-xs">
          ← Back to Dashboard
        </Link>
      </div>

      <div className="mt-8 flex flex-col gap-3 rounded-xl border border-line bg-white p-4 sm:flex-row">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by reference or programme..."
          className="input flex-1"
          aria-label="Search certificates"
        />
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="input sm:w-56"
          aria-label="Filter by certificate type"
        >
          <option value="ALL">All Certificate Types</option>
          {(Object.keys(CERTIFICATE_TYPES) as CertificateTypeCode[]).map((code) => (
            <option key={code} value={code}>
              {code} — {CERTIFICATE_TYPES[code].label}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <p className="mt-6 rounded-xl border border-line bg-white p-6 text-sm text-slate-600">
          Loading your issued certificates...
        </p>
      ) : error ? (
        <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-800">
          <p>{error}</p>
          <Link href="/login?next=/dashboard/certificates" className="btn-navy mt-3 inline-flex text-xs">
            Sign in
          </Link>
        </div>
      ) : filtered.length === 0 ? (
        <p className="mt-6 rounded-xl border border-line bg-white p-6 text-sm text-slate-600">
          No certificates match your current filter.
        </p>
      ) : (
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {filtered.map((cert) => (
            <div key={cert.id} className="card flex flex-col p-5">
              <div className="flex items-center justify-between gap-2">
                <span className="rounded bg-navy px-2 py-0.5 font-mono text-[11px] font-bold text-gold-light">
                  {cert.type_code ?? "EDU"}
                </span>
                <span className="rounded-full bg-cream px-2.5 py-0.5 text-[11px] font-semibold uppercase text-navy">
                  {cert.status}
                </span>
              </div>
              <h2 className="mt-3 font-display text-lg font-bold text-navy">{cert.course}</h2>
              <p className="mt-1 font-mono text-xs text-slate-600">{cert.id}</p>
              <p className="mt-1 text-xs text-slate-600">Issued: {cert.issued_date}</p>
              <div className="mt-4 flex flex-wrap gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSelected(cert)}
                  className="btn-navy px-3 py-1.5 text-xs"
                >
                  Preview Certificate
                </button>
                <button
                  type="button"
                  onClick={() => copyLink(cert)}
                  className="btn-outline px-3 py-1.5 text-xs"
                >
                  {copiedId === cert.id ? "Copied!" : "Copy Verify Link"}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {selected && (
        <div className="mt-10 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-bold text-navy">Print-Ready Certificate Preview</h2>
            <button type="button" onClick={() => window.print()} className="btn-gold text-xs print:hidden">
              Print / Save as PDF
            </button>
          </div>
          <CertificateTemplate cert={selected} showSampleWatermark={Boolean(selected.is_sample)} />
        </div>
      )}
    </section>
  );
}
