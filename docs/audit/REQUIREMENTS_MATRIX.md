# GIRSD Requirements Matrix (Final Verified Release)

**Branch:** `fix/girsd-production-readiness`  
**Verification Date:** 17 December 2026  
**Local Stack:** Next.js 16.5.3 (`http://localhost:3003`), Local Supabase (`127.0.0.1:54321`), Local Mailpit (`127.0.0.1:54324`), Playwright Chromium.

> Note: Historical intermediate reports (`stage-3-review`, `stage-3.5-review`, `screenshots/`) are preserved separately for audit trail and superseded by `docs/audit/verified-certificates/` and `docs/audit/authenticated-screenshots/`.

| # | Requirement | Status | Supporting Evidence |
|---|---|---|---|
| 1 | Dedicated single-page A4 landscape certificate PDF export (297mm × 210mm, no header/footer/cookie/AI/controls, official crest, Dr. Chandrakumar / Director, SAMPLE watermark) | **Implemented and tested** | `src/lib/certificate-render.ts`, `src/app/api/certificates/render/route.ts`, `scripts/generate-and-verify-certificates.mjs`, `docs/audit/verified-certificates/pdfs/01-EDU-SAMPLE.pdf` .. `10-REV-SAMPLE.pdf` (10/10 verified 1 page, 842×596pt via `pdf-lib`, visually inspected) |
| 2 | Real QR generation, direct PDF/render QR decoding, DB verification, valid/expired/revoked/superseded + legacy `GIRSD-2026-001` | **Implemented and tested** | `src/components/CertificateTemplate.tsx`, `docs/audit/verified-certificates/verification-report.json` (10/10 QRs decoded via `jsqr` + `pngjs`, all 4 lifecycle states + `GIRSD-2026-001` verified via `POST /api/verify-certificate`) |
| 3 | Logo-only registration display (no verification links/buttons/reference numbers on registration logo strips; legal entity & customer verification preserved) | **Implemented and tested** | `src/components/TrustBadges.tsx`, `src/app/about/page.tsx`, `src/lib/site.ts`, `docs/audit/authenticated-screenshots/07-about-logo-only-registrations.png` |
| 4 | Clean database migration replay from empty DB (including `public.certificates` baseline), RLS on `public.certificates`, and restricted `next_girsd_certificate_ref` privileges | **Implemented and tested** | `supabase/migrations/20261122000001_baseline_prerequisites.sql`, `supabase/migrations/20261218000001_certificate_rls_and_function_hardening.sql` (14/14 migrations replayed on `girsd_clean_replay_test`; `relrowsecurity=t`; `anon_exec=f`, `auth_exec=f`, `svc_exec=t`; legacy & rollback verified) |
| 5 | Authenticated E2E workflows (admin issuance, bulk issuance, revocation, reissue, student dashboard download, RLS/API permissions, storage signed URLs, Mailpit email) | **Implemented and tested** | `scripts/verify-authenticated-workflows.mjs`, `docs/audit/authenticated-screenshots/e2e-summary.json`, `tests/supabase-local-integration.test.mjs`, Mailpit SMTP delivery verified (`1 GIRSD Certificate Issued`) |
| 6 | TypeScript, ESLint (0 warnings without rule suppression), unit/integration tests, and production build | **Implemented and tested** | `tsc --noEmit` (0 errors), `eslint src --ext .tsx,.ts,.js` (0 errors, 0 warnings), `node --test tests/*.test.mjs` (29/29 passed), `next build` (81 routes) |
| 7 | Stripe live checkout redirect & webhook signature test with live secret key | **Blocked by external dependency** | Local `/checkout` renders and `/api/checkout` enforces config/validation; live `STRIPE_SECRET_KEY` / `STRIPE_WEBHOOK_SECRET` not configured in local $0 environment |
| 8 | Legal drafts (`LEGAL_DRAFT_FOR_REVIEW.md`) & 2027 commercial entitlement activation | **Requires management / legal approval** | Kept unpublished and disabled by default pending UK solicitor & CEO sign-off |
| 9 | Production deployment / DNS / hosted Supabase migration | **Not executed (by policy)** | Local-only verification; no production changes, push, merge, or hosted DB writes |
