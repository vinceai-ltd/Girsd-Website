# GitHub Merge Readiness & Platform Parity

**Date:** 19 December 2026  
**Repository:** `https://github.com/vinceai-ltd/Girsd-Website.git`  
**Release Branch:** `release/girsd-production-clean`  
**Railway Service:** `girsd-website` (`production`, `https://www.globalrsd.co.uk`)  
**Supabase Project:** `xcncnygcnkeoyfztzptu` (`GIRSD's Database`)

## 1. Platform Parity
- `release/girsd-production-clean` is cleanly branched from `origin/main` (`b949fe6`) with zero oversized archives (`max blob <= 1.64 MB`).
- `fix/girsd-production-readiness` holds the complete engineering & audit history (backed up externally in `/Users/shahul/Downloads/Girsd-Website-backup-20261219-final.bundle`).
- Railway `girsd-website` (`d434fb06-0816-4a35-a4a8-d5fc9d2a14cc`, `SUCCESS`) runs the verified `release/girsd-production-clean` build.
- Hosted Supabase `xcncnygcnkeoyfztzptu` has `20261217_certificate_system` and `20261218000001_certificate_rls_and_function_hardening` applied with private `certificates` Storage bucket and zero data loss.

## 2. Reviewed Pull Request Description (`release/girsd-production-clean` → `main`)

**Title:** `Release: GIRSD Production Readiness — Stripe Checkout Fix, Certificate System, Legal Alignment & Performance`

**Summary:**
- Resolves Stripe Checkout `403` origin rejection across `globalrsd.co.uk` and official `*.globalrsd.co.uk` division subdomains while enforcing canonical `https://www.globalrsd.co.uk` redirects and server-side policy consent/timestamps (`src/lib/checkout-origin.ts`, `src/app/api/checkout/route.ts`, `src/app/api/awards/checkout/route.ts`).
- Adds card-only checkout + `async_payment_succeeded`/`async_payment_failed` webhook handling and idempotent `orders` persistence (`src/app/api/stripe/webhook/route.ts`).
- Implements the 10-type single-page A4 landscape certificate PDF & QR verification system (`/verify`, `/verify/[token]`, `/admin/certificates/*`, `/dashboard/certificates`).
- Aligns `/legal/terms` (`20%` Academic/Industry course discount) and `/legal/refunds` (UK Consumer Contracts Regulations 2013 `14-day` cooling-off + digital content waiver) and updates `EnrolPanel` & `CourseCatalogueClient` pricing/cancellation copy.
- Optimizes header/footer logos, course banners (`co-ciba.png`..`co-cesg.png`), and shared `Reveal` observer.
- Verified with `eslint` (0 warnings), `tsc --noEmit` (0 errors), `32/32` unit/integration tests, `next build` (80 routes), Playwright hosted Stripe Checkout E2E, Axe (0 violations), and Mailpit (22/22 templates).
