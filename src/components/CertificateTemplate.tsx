"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { CERTIFICATE_TYPES, type CertificateRecord } from "@/lib/certificates";

export default function CertificateTemplate({
  cert,
  showSampleWatermark = false,
}: {
  cert: CertificateRecord;
  showSampleWatermark?: boolean;
}) {
  const typeInfo = cert.type_code ? CERTIFICATE_TYPES[cert.type_code] : CERTIFICATE_TYPES.EDU;
  const verifyUrl = cert.verification_token
    ? `https://www.globalrsd.co.uk/verify/${cert.verification_token}`
    : `https://www.globalrsd.co.uk/verify-certificate?id=${encodeURIComponent(cert.id)}`;

  const [qrDataUrl, setQrDataUrl] = useState<string>("");

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(verifyUrl, {
      errorCorrectionLevel: "M",
      margin: 1,
      width: 160,
      color: { dark: "#071B33", light: "#FFFFFF" },
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {
        if (active) setQrDataUrl("");
      });
    return () => {
      active = false;
    };
  }, [verifyUrl]);

  return (
    <article
      aria-label={`Certificate ${cert.id}`}
      className="relative mx-auto aspect-[1.414/1] w-full max-w-[960px] overflow-hidden border-[10px] border-navy bg-[#FAF9F6] p-8 text-navy shadow-xl print:border-8 print:shadow-none sm:p-12"
    >
      {/* Inner gold ornamental border */}
      <div className="pointer-events-none absolute inset-3 border-2 border-gold/70" />
      <div className="pointer-events-none absolute inset-5 border border-gold/35" />

      {(showSampleWatermark || cert.is_sample) && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex items-center justify-center"
        >
          <span className="-rotate-24 select-none font-display text-7xl font-bold tracking-[0.25em] text-navy/[0.07] sm:text-8xl">
            SAMPLE
          </span>
        </div>
      )}

      <div className="relative z-10 flex h-full flex-col justify-between text-center">
        {/* Header */}
        <header className="flex flex-col items-center">
          <Image
            src="/girsd-crest-transparent.png"
            alt="Official GIRSD Crest"
            width={68}
            height={68}
            className="h-14 w-14 object-contain sm:h-16 sm:w-16"
          />
          <p className="mt-2 text-[11px] font-bold uppercase tracking-[0.25em] text-gold-dark">
            Global Innovation for Research and Skills Development
          </p>
          <h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-navy sm:text-4xl">
            Certificate of {typeInfo.label}
          </h1>
        </header>

        {/* Body */}
        <div className="my-4 space-y-3">
          <p className="text-xs uppercase tracking-[0.18em] text-slate-600">This certifies that</p>
          <p className="font-display text-2xl font-bold text-navy sm:text-3xl">{cert.name}</p>
          <p className="mx-auto max-w-xl text-sm text-slate-700">{typeInfo.statement}</p>
          <p className="mx-auto max-w-2xl font-display text-lg font-semibold text-navy sm:text-2xl">
            {cert.course}
          </p>
          {cert.verified_cpd_credits ? (
            <p className="text-xs font-semibold text-gold-dark">
              Verified CPD Credits: {cert.verified_cpd_credits}
            </p>
          ) : null}
        </div>

        {/* Footer metadata + verification QR placeholder */}
        <footer className="grid items-end gap-4 border-t border-gold/40 pt-4 text-left text-xs text-slate-700 sm:grid-cols-3">
          <div>
            <p className="font-semibold text-navy">Issue Date: {cert.issued_date}</p>
            {cert.expiry_date && <p className="mt-0.5">Valid Until: {cert.expiry_date}</p>}
            <p className="mt-0.5 font-mono text-[11px] text-slate-600">Ref: {cert.id}</p>
          </div>
          <div className="text-center">
            <div className="mx-auto h-8 w-40 border-b border-navy/40" />
            <p className="mt-1 font-semibold text-navy">Dr. Chandrakumar</p>
            <p className="text-[10px] font-medium text-slate-700">Director · GIRSD, United Kingdom</p>
            <p className="text-[10px] text-slate-600">Q Tech Private Ltd (Co. 15754767)</p>
          </div>
          <div className="flex items-center justify-end gap-3 text-right">
            <div>
              <p className="font-semibold text-navy">Verify Online</p>
              <p className="max-w-[160px] break-all text-[10px] text-slate-600">{verifyUrl}</p>
            </div>
            {qrDataUrl ? (
              <Image
                src={qrDataUrl}
                alt={`Verification QR code for ${cert.id}`}
                width={56}
                height={56}
                unoptimized
                className="h-14 w-14 shrink-0 border border-navy/20 bg-white p-1"
              />
            ) : (
              <div
                aria-label="Generating QR code"
                className="h-14 w-14 shrink-0 border border-navy/20 bg-white p-1"
              />
            )}
          </div>
        </footer>
      </div>
    </article>
  );
}
