import QRCode from "qrcode";
import { CERTIFICATE_TYPES, type CertificateRecord } from "@/lib/certificates";

export function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export async function generateQrDataUrl(url: string): Promise<string> {
  return QRCode.toDataURL(url, {
    errorCorrectionLevel: "M",
    margin: 2,
    width: 240,
    color: {
      dark: "#071B33",
      light: "#FFFFFF",
    },
  });
}

export function renderCertificateHtml(
  cert: CertificateRecord,
  options: {
    baseUrl?: string;
    crestDataUri: string;
    qrDataUri: string;
    showSampleWatermark?: boolean;
  },
): string {
  const typeInfo = cert.type_code ? CERTIFICATE_TYPES[cert.type_code] : CERTIFICATE_TYPES.EDU;
  const baseUrl = (options.baseUrl || "https://www.globalrsd.co.uk").replace(/\/+$/, "");
  const verifyUrl = cert.verification_token
    ? `${baseUrl}/verify/${encodeURIComponent(cert.verification_token)}`
    : `${baseUrl}/verify-certificate?id=${encodeURIComponent(cert.id)}`;

  const showWatermark = Boolean(options.showSampleWatermark || cert.is_sample);

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(cert.id)} — ${escapeHtml(typeInfo.label)}</title>
  <style>
    @page {
      size: 297mm 210mm;
      margin: 0;
    }
    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }
    html, body {
      width: 297mm;
      height: 210mm;
      overflow: hidden;
      background: #FAF9F6;
      color: #071B33;
      font-family: Georgia, "Times New Roman", serif;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .sheet {
      position: relative;
      width: 297mm;
      height: 210mm;
      background: #FAF9F6;
      border: 8mm solid #071B33;
      padding: 12mm 16mm 11mm;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      overflow: hidden;
    }
    .border-gold-outer {
      position: absolute;
      inset: 3.5mm;
      border: 1.5pt solid #C49A43;
      pointer-events: none;
    }
    .border-gold-inner {
      position: absolute;
      inset: 5.5mm;
      border: 0.6pt solid rgba(196, 154, 67, 0.55);
      pointer-events: none;
    }
    .watermark {
      position: absolute;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      pointer-events: none;
      z-index: 2;
    }
    .watermark span {
      font-family: "Helvetica Neue", Arial, sans-serif;
      font-size: 92pt;
      font-weight: 800;
      letter-spacing: 0.24em;
      color: rgba(7, 27, 51, 0.08);
      transform: rotate(-24deg);
      user-select: none;
    }
    .content {
      position: relative;
      z-index: 3;
      height: 100%;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      text-align: center;
    }
    .header {
      display: flex;
      flex-direction: column;
      align-items: center;
    }
    .crest {
      width: 20mm;
      height: 20mm;
      object-fit: contain;
    }
    .org {
      margin-top: 2.5mm;
      font-family: "Helvetica Neue", Arial, sans-serif;
      font-size: 8.5pt;
      font-weight: 700;
      letter-spacing: 0.24em;
      text-transform: uppercase;
      color: #8F6B22;
    }
    .title {
      margin-top: 2.5mm;
      font-size: 27pt;
      font-weight: 700;
      color: #071B33;
      letter-spacing: -0.01em;
    }
    .body {
      margin: 2mm 0;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 3mm;
    }
    .certifies {
      font-family: "Helvetica Neue", Arial, sans-serif;
      font-size: 9pt;
      font-weight: 600;
      letter-spacing: 0.2em;
      text-transform: uppercase;
      color: #475569;
    }
    .recipient {
      font-size: 24pt;
      font-weight: 700;
      color: #071B33;
      border-bottom: 0.8pt solid rgba(196, 154, 67, 0.5);
      padding: 0 12mm 1.5mm;
    }
    .statement {
      font-family: "Helvetica Neue", Arial, sans-serif;
      font-size: 10.5pt;
      color: #334155;
      max-width: 195mm;
      line-height: 1.45;
    }
    .programme {
      font-size: 17pt;
      font-weight: 700;
      color: #071B33;
      max-width: 225mm;
      line-height: 1.25;
    }
    .credits {
      font-family: "Helvetica Neue", Arial, sans-serif;
      font-size: 9.5pt;
      font-weight: 700;
      color: #8F6B22;
    }
    .footer {
      border-top: 0.8pt solid rgba(196, 154, 67, 0.6);
      padding-top: 4mm;
      display: grid;
      grid-template-columns: 1fr 1fr 1.15fr;
      align-items: end;
      gap: 6mm;
      font-family: "Helvetica Neue", Arial, sans-serif;
      font-size: 8.5pt;
      color: #334155;
    }
    .meta-left {
      text-align: left;
      line-height: 1.5;
    }
    .meta-left strong {
      color: #071B33;
    }
    .ref {
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 8pt;
      color: #475569;
      margin-top: 1mm;
    }
    .signatory {
      text-align: center;
      line-height: 1.35;
    }
    .sig-rule {
      width: 46mm;
      height: 7mm;
      margin: 0 auto 1.5mm;
      border-bottom: 0.8pt solid rgba(7, 27, 51, 0.45);
    }
    .sig-name {
      font-size: 10pt;
      font-weight: 700;
      color: #071B33;
    }
    .sig-role {
      font-size: 8pt;
      font-weight: 600;
      color: #334155;
    }
    .sig-entity {
      font-size: 7.5pt;
      color: #475569;
    }
    .verify-right {
      display: flex;
      align-items: flex-end;
      justify-content: flex-end;
      gap: 3.5mm;
      text-align: right;
    }
    .verify-text {
      max-width: 58mm;
      line-height: 1.35;
    }
    .verify-label {
      font-weight: 700;
      color: #071B33;
      font-size: 8.5pt;
    }
    .verify-url {
      margin-top: 0.8mm;
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 6.8pt;
      color: #475569;
      word-break: break-all;
    }
    .qr {
      width: 24mm;
      height: 24mm;
      border: 0.6pt solid rgba(7, 27, 51, 0.25);
      background: #FFFFFF;
      padding: 1mm;
      flex-shrink: 0;
    }
  </style>
</head>
<body>
  <main class="sheet" aria-label="Certificate ${escapeHtml(cert.id)}">
    <div class="border-gold-outer"></div>
    <div class="border-gold-inner"></div>
    ${showWatermark ? '<div class="watermark" aria-hidden="true"><span>SAMPLE</span></div>' : ""}
    <div class="content">
      <header class="header">
        <img class="crest" src="${options.crestDataUri}" alt="Official GIRSD Crest" />
        <p class="org">Global Innovation for Research and Skills Development</p>
        <h1 class="title">Certificate of ${escapeHtml(typeInfo.label)}</h1>
      </header>

      <section class="body">
        <p class="certifies">This certifies that</p>
        <p class="recipient">${escapeHtml(cert.name)}</p>
        <p class="statement">${escapeHtml(typeInfo.statement)}</p>
        <p class="programme">${escapeHtml(cert.course)}</p>
        ${
          cert.verified_cpd_credits
            ? `<p class="credits">Verified CPD Credits: ${escapeHtml(String(cert.verified_cpd_credits))}</p>`
            : ""
        }
      </section>

      <footer class="footer">
        <div class="meta-left">
          <p><strong>Issue Date:</strong> ${escapeHtml(cert.issued_date)}</p>
          ${cert.expiry_date ? `<p><strong>Valid Until:</strong> ${escapeHtml(cert.expiry_date)}</p>` : ""}
          <p class="ref">Ref: ${escapeHtml(cert.id)}</p>
        </div>

        <div class="signatory">
          <div class="sig-rule" aria-hidden="true"></div>
          <p class="sig-name">Dr. Chandrakumar</p>
          <p class="sig-role">Director · GIRSD, United Kingdom</p>
          <p class="sig-entity">Q Tech Private Ltd (Co. 15754767)</p>
        </div>

        <div class="verify-right">
          <div class="verify-text">
            <p class="verify-label">Verify Online</p>
            <p class="verify-url">${escapeHtml(verifyUrl)}</p>
          </div>
          <img class="qr" src="${options.qrDataUri}" alt="Verification QR code for ${escapeHtml(cert.id)}" />
        </div>
      </footer>
    </div>
  </main>
</body>
</html>`;
}
