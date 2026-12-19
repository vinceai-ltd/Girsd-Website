import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import assert from "node:assert/strict";
import { chromium } from "playwright";
import QRCode from "qrcode";
import { PDFDocument } from "pdf-lib";
import { PNG } from "pngjs";
import jsQR from "jsqr";
import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || "http://127.0.0.1:54321";
const SERVICE_KEY =
  process.env.SUPABASE_SERVICE_ROLE_KEY ||
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImV4cCI6MTk4MzgxMjk5Nn0.EGIM96RAZx35lJzdJsyH-qQwv8Hdp7fsn3W0YpN81IU";
const BASE_URL = process.env.LOCAL_BASE_URL || "http://localhost:3003";

const OUT_PDF_DIR = path.join(process.cwd(), "docs/audit/verified-certificates/pdfs");
const OUT_IMG_DIR = path.join(process.cwd(), "docs/audit/verified-certificates/renders");
const REPORT_PATH = path.join(process.cwd(), "docs/audit/verified-certificates/verification-report.json");

fs.mkdirSync(OUT_PDF_DIR, { recursive: true });
fs.mkdirSync(OUT_IMG_DIR, { recursive: true });

const TYPES = [
  { code: "EDU", label: "Course Completion", statement: "has successfully completed the executive education programme", course: "Executive Certificate in AI Governance (CAIG)" },
  { code: "CON", label: "Conference Participation", statement: "participated as a registered delegate in the international conference", course: "ICMRISD 2027 — Bangkok, Thailand" },
  { code: "PRE", label: "Research Paper Presentation", statement: "presented a peer-reviewed research paper at", course: "OICRIGS 2027 — Oxford, United Kingdom" },
  { code: "MEM", label: "Membership", statement: "is an active admitted member in good standing under", course: "GIRSD Academic Membership (Annual)" },
  { code: "FEL", label: "Fellowship", statement: "has been admitted as a Fellow (FGIRSD) under", course: "GIRSD Industry Fellowship" },
  { code: "AWD", label: "Award Recognition", statement: "has been honoured with the", course: "GIRSD Global Awards 2027 — Research Excellence" },
  { code: "INT", label: "Internship Completion", statement: "has successfully completed the supervised research internship", course: "GIRSD Applied Research & Policy Internship" },
  { code: "WS", label: "Workshop Completion", statement: "has completed the practical professional workshop", course: "Research Methodology & Publication Ethics Workshop" },
  { code: "SPK", label: "Keynote / Invited Speaker", statement: "delivered an invited keynote address at", course: "ICGIETSD 2027 — Tbilisi, Georgia" },
  { code: "REV", label: "Peer Reviewer Appreciation", statement: "served on the double-blind peer review committee for", course: "GIRSD International Conference Series 2027" },
];

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function buildHtml(cert, typeInfo, crestDataUri, qrDataUri, verifyUrl) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(cert.id)} — ${escapeHtml(typeInfo.label)}</title>
  <style>
    @page { size: 297mm 210mm; margin: 0; }
    * { box-sizing: border-box; margin: 0; padding: 0; }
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
    .border-gold-outer { position: absolute; inset: 3.5mm; border: 1.5pt solid #C49A43; pointer-events: none; }
    .border-gold-inner { position: absolute; inset: 5.5mm; border: 0.6pt solid rgba(196, 154, 67, 0.55); pointer-events: none; }
    .watermark { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; pointer-events: none; z-index: 2; }
    .watermark span { font-family: "Helvetica Neue", Arial, sans-serif; font-size: 92pt; font-weight: 800; letter-spacing: 0.24em; color: rgba(7, 27, 51, 0.08); transform: rotate(-24deg); }
    .content { position: relative; z-index: 3; height: 100%; display: flex; flex-direction: column; justify-content: space-between; text-align: center; }
    .header { display: flex; flex-direction: column; align-items: center; }
    .crest { width: 20mm; height: 20mm; object-fit: contain; }
    .org { margin-top: 2.5mm; font-family: "Helvetica Neue", Arial, sans-serif; font-size: 8.5pt; font-weight: 700; letter-spacing: 0.24em; text-transform: uppercase; color: #8F6B22; }
    .title { margin-top: 2.5mm; font-size: 27pt; font-weight: 700; color: #071B33; }
    .body { margin: 2mm 0; display: flex; flex-direction: column; align-items: center; gap: 3mm; }
    .certifies { font-family: "Helvetica Neue", Arial, sans-serif; font-size: 9pt; font-weight: 600; letter-spacing: 0.2em; text-transform: uppercase; color: #475569; }
    .recipient { font-size: 24pt; font-weight: 700; color: #071B33; border-bottom: 0.8pt solid rgba(196, 154, 67, 0.5); padding: 0 12mm 1.5mm; }
    .statement { font-family: "Helvetica Neue", Arial, sans-serif; font-size: 10.5pt; color: #334155; max-width: 195mm; line-height: 1.45; }
    .programme { font-size: 17pt; font-weight: 700; color: #071B33; max-width: 225mm; line-height: 1.25; }
    .footer { border-top: 0.8pt solid rgba(196, 154, 67, 0.6); padding-top: 4mm; display: grid; grid-template-columns: 1fr 1fr 1.15fr; align-items: end; gap: 6mm; font-family: "Helvetica Neue", Arial, sans-serif; font-size: 8.5pt; color: #334155; }
    .meta-left { text-align: left; line-height: 1.5; }
    .meta-left strong { color: #071B33; }
    .ref { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 8pt; color: #475569; margin-top: 1mm; }
    .signatory { text-align: center; line-height: 1.35; }
    .sig-rule { width: 46mm; height: 7mm; margin: 0 auto 1.5mm; border-bottom: 0.8pt solid rgba(7, 27, 51, 0.45); }
    .sig-name { font-size: 10pt; font-weight: 700; color: #071B33; }
    .sig-role { font-size: 8pt; font-weight: 600; color: #334155; }
    .sig-entity { font-size: 7.5pt; color: #475569; }
    .verify-right { display: flex; align-items: flex-end; justify-content: flex-end; gap: 3.5mm; text-align: right; }
    .verify-text { max-width: 58mm; line-height: 1.35; }
    .verify-label { font-weight: 700; color: #071B33; font-size: 8.5pt; }
    .verify-url { margin-top: 0.8mm; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 6.8pt; color: #475569; word-break: break-all; }
    .qr { width: 26mm; height: 26mm; border: 0.6pt solid rgba(7, 27, 51, 0.25); background: #FFFFFF; padding: 1mm; flex-shrink: 0; }
  </style>
</head>
<body>
  <main class="sheet" aria-label="Certificate ${escapeHtml(cert.id)}">
    <div class="border-gold-outer"></div>
    <div class="border-gold-inner"></div>
    <div class="watermark" aria-hidden="true"><span>SAMPLE</span></div>
    <div class="content">
      <header class="header">
        <img class="crest" src="${crestDataUri}" alt="Official GIRSD Crest" />
        <p class="org">Global Innovation for Research and Skills Development</p>
        <h1 class="title">Certificate of ${escapeHtml(typeInfo.label)}</h1>
      </header>
      <section class="body">
        <p class="certifies">This certifies that</p>
        <p class="recipient">${escapeHtml(cert.name)}</p>
        <p class="statement">${escapeHtml(typeInfo.statement)}</p>
        <p class="programme">${escapeHtml(cert.course)}</p>
      </section>
      <footer class="footer">
        <div class="meta-left">
          <p><strong>Issue Date:</strong> ${escapeHtml(cert.issued_date)}</p>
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
          <img class="qr" src="${qrDataUri}" alt="Verification QR code" />
        </div>
      </footer>
    </div>
  </main>
</body>
</html>`;
}

async function main() {
  const admin = createClient(SUPABASE_URL, SERVICE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const crestPath = path.join(process.cwd(), "public", "girsd-crest-transparent.png");
  const crestDataUri = `data:image/png;base64,${fs.readFileSync(crestPath).toString("base64")}`;

  const browser = await chromium.launch();
  const context = await browser.newContext({ viewport: { width: 1123, height: 794 }, deviceScaleFactor: 2 });
  const page = await context.newPage();

  const pdfResults = [];

  for (let i = 0; i < TYPES.length; i++) {
    const t = TYPES[i];
    const num = String(i + 1).padStart(2, "0");
    const certId = `GIRSD-${t.code}-2027-9000${num}`;
    const token = crypto.randomBytes(16).toString("hex");
    const verifyUrl = `${BASE_URL}/verify/${token}`;
    const cert = {
      id: certId,
      verification_token: token,
      name: `Dr. Sample Scholar ${num}`,
      course: t.course,
      type_code: t.code,
      issued_date: "2027-02-15",
      status: "valid",
    };

    const { error: upsertErr } = await admin.from("certificates").upsert(cert, { onConflict: "id" });
    assert.equal(upsertErr, null, `Upsert failed for ${certId}: ${upsertErr?.message}`);

    const qrDataUri = await QRCode.toDataURL(verifyUrl, {
      errorCorrectionLevel: "M",
      margin: 2,
      width: 260,
      color: { dark: "#071B33", light: "#FFFFFF" },
    });

    const html = buildHtml(cert, t, crestDataUri, qrDataUri, verifyUrl);
    await page.setContent(html, { waitUntil: "load" });

    const pdfPath = path.join(OUT_PDF_DIR, `${num}-${t.code}-SAMPLE.pdf`);
    const pngPath = path.join(OUT_IMG_DIR, `${num}-${t.code}-SAMPLE.png`);

    await page.pdf({
      path: pdfPath,
      width: "297mm",
      height: "210mm",
      printBackground: true,
      margin: { top: "0", right: "0", bottom: "0", left: "0" },
    });
    await page.screenshot({ path: pngPath, fullPage: false });

    // Programmatic PDF inspection
    const pdfBytes = fs.readFileSync(pdfPath);
    const pdfDoc = await PDFDocument.load(pdfBytes);
    assert.equal(pdfDoc.getPageCount(), 1, `${certId} must have exactly 1 page`);
    const { width, height } = pdfDoc.getPage(0).getSize();
    assert.ok(Math.abs(width - 841.89) < 3, `${certId} width expected ~841.89pt, got ${width}`);
    assert.ok(Math.abs(height - 595.28) < 3, `${certId} height expected ~595.28pt, got ${height}`);

    const rawStr = pdfBytes.toString("latin1");
    for (const forbidden of ["Skip to main content", "cookie", "AI Guide", "Website Feedback", "Designed & Built by"]) {
      assert.equal(rawStr.includes(forbidden), false, `${certId} PDF contained forbidden text: ${forbidden}`);
    }

    // Decode QR directly from rendered PNG
    const png = PNG.sync.read(fs.readFileSync(pngPath));
    const decoded = jsQR(new Uint8ClampedArray(png.data), png.width, png.height);
    assert.ok(decoded, `Failed to decode QR from ${pngPath}`);
    assert.equal(decoded.data, verifyUrl, `Decoded QR mismatch for ${certId}`);

    // Verify DB + live local endpoint (POST /api/verify-certificate + GET /verify/[token])
    const verifyRes = await fetch(`${BASE_URL}/api/verify-certificate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token }),
    });
    assert.equal(verifyRes.status, 200, `Verify API returned ${verifyRes.status} for ${certId}`);
    const verifyJson = await verifyRes.json();
    assert.equal(verifyJson.cert?.id, certId);
    assert.equal(verifyJson.cert?.status, "valid");

    const pageRes = await fetch(verifyUrl);
    assert.equal(pageRes.status, 200, `Verify page /verify/${token} returned ${pageRes.status}`);

    pdfResults.push({
      file: path.basename(pdfPath),
      render: path.basename(pngPath),
      certId,
      typeCode: t.code,
      pageCount: pdfDoc.getPageCount(),
      widthPt: Number(width.toFixed(2)),
      heightPt: Number(height.toFixed(2)),
      qrDecodedUrl: decoded.data,
      apiStatus: verifyJson.cert?.status,
      verifyPageStatus: pageRes.status,
      pdfSizeBytes: pdfBytes.length,
    });
    console.log(`✔ ${num}-${t.code}: 1 page (${width.toFixed(0)}x${height.toFixed(0)}pt), QR decoded -> ${decoded.data}, API status=${verifyJson.cert?.status}`);
  }

  // Test lifecycle states: valid, expired, revoked, superseded + legacy GIRSD-2026-001
  const lifecycleFixtures = [
    {
      id: "GIRSD-EDU-2027-990001",
      verification_token: crypto.randomBytes(16).toString("hex"),
      name: "Lifecycle Valid Scholar",
      course: "Executive Certificate in AI Governance",
      type_code: "EDU",
      issued_date: "2027-01-10",
      expiry_date: "2030-01-10",
      status: "valid",
      expectedStatus: "valid",
    },
    {
      id: "GIRSD-MEM-2025-990002",
      verification_token: crypto.randomBytes(16).toString("hex"),
      name: "Lifecycle Expired Member",
      course: "GIRSD Academic Membership",
      type_code: "MEM",
      issued_date: "2025-01-10",
      expiry_date: "2026-01-10",
      status: "valid",
      expectedStatus: "expired",
    },
    {
      id: "GIRSD-CON-2027-990003",
      verification_token: crypto.randomBytes(16).toString("hex"),
      name: "Lifecycle Revoked Delegate",
      course: "ICMRISD 2027",
      type_code: "CON",
      issued_date: "2027-01-10",
      status: "revoked",
      revocation_reason: "Administrative test revocation",
      expectedStatus: "revoked",
    },
    {
      id: "GIRSD-PRE-2027-990004",
      verification_token: crypto.randomBytes(16).toString("hex"),
      name: "Lifecycle Superseded Presenter",
      course: "OICRIGS 2027",
      type_code: "PRE",
      issued_date: "2027-01-10",
      status: "superseded",
      replacement_certificate_id: "GIRSD-PRE-2027-900003",
      expectedStatus: "superseded",
    },
  ];

  const stateResults = [];
  for (const fx of lifecycleFixtures) {
    const { expectedStatus, ...row } = fx;
    const { error } = await admin.from("certificates").upsert(row, { onConflict: "id" });
    assert.equal(error, null, `Lifecycle upsert failed: ${error?.message}`);
    const res = await fetch(`${BASE_URL}/api/verify-certificate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token: row.verification_token }),
    });
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.cert?.status, expectedStatus, `Expected ${expectedStatus}, got ${body.cert?.status}`);
    stateResults.push({ id: row.id, expectedStatus, actualStatus: body.cert?.status });
    console.log(`✔ Lifecycle ${row.id}: status=${body.cert?.status}`);
  }

  // Legacy certificate check
  await admin.from("certificates").upsert(
    { id: "GIRSD-2026-001", name: "Dr. Eleanor Vance (Legacy)", course: "Executive Certificate in Business Analysis", issued_date: "2026-06-15", status: "valid" },
    { onConflict: "id" },
  );
  const legacyRes = await fetch(`${BASE_URL}/api/verify-certificate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ certificateId: "GIRSD-2026-001" }),
  });
  assert.equal(legacyRes.status, 200);
  const legacyBody = await legacyRes.json();
  assert.equal(legacyBody.cert?.id, "GIRSD-2026-001");
  stateResults.push({ id: "GIRSD-2026-001", expectedStatus: "valid", actualStatus: legacyBody.cert?.status, legacy: true });
  console.log(`✔ Legacy GIRSD-2026-001: status=${legacyBody.cert?.status}`);

  await browser.close();

  const report = {
    generatedAt: new Date().toISOString(),
    baseUrl: BASE_URL,
    totalPdfs: pdfResults.length,
    allSinglePage: pdfResults.every((r) => r.pageCount === 1),
    allQrDecoded: pdfResults.every((r) => Boolean(r.qrDecodedUrl)),
    pdfResults,
    stateResults,
  };
  fs.writeFileSync(REPORT_PATH, JSON.stringify(report, null, 2));
  console.log("Saved verification report:", REPORT_PATH);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
