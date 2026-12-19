# Stripe Checkout Root-Cause & Resolution Report

**Issue:** `POST /api/checkout` returned `403 Forbidden` with `"Checkout must be started from the official website."`  
**Date:** 18 December 2026

## Root Cause
In `src/app/api/checkout/route.ts`, `getAllowedCheckoutOrigin(req)` previously constructed `allowedOrigins` using only `NEXT_PUBLIC_SITE_URL` and `SITE.domain` (`https://www.globalrsd.co.uk`). Any legitimate customer session initiating checkout from the apex domain (`https://globalrsd.co.uk`) or any official GIRSD division subdomain (`https://academy.globalrsd.co.uk`, `https://conferences.globalrsd.co.uk`, `https://membership.globalrsd.co.uk`, `https://awards.globalrsd.co.uk`, `https://workshops.globalrsd.co.uk`, `https://partners.globalrsd.co.uk`) sent a browser `Origin` header not present in `allowedOrigins`, triggering the `403` rejection.

## Resolution Implemented
- Created `src/lib/checkout-origin.ts` (`getAllowedCheckoutOrigin`) with:
  - Exact origin allowlist (`OFFICIAL_CHECKOUT_ORIGINS`) covering `https://www.globalrsd.co.uk`, `https://globalrsd.co.uk`, and official `*.globalrsd.co.uk` division subdomains.
  - Strict `Origin` validation (and `Referer` fallback only when `Origin` is absent), with no wildcard matching and no trust of arbitrary `x-forwarded-host` headers.
  - Localhost / `127.0.0.1` / `*.localhost` restricted strictly to `process.env.NODE_ENV !== "production"`.
  - Canonical redirect origin `https://www.globalrsd.co.uk` returned for Stripe `success_url` and `cancel_url` in production.
- Applied `getAllowedCheckoutOrigin` to both `src/app/api/checkout/route.ts` and `src/app/api/awards/checkout/route.ts`.
- Replaced unverified `"256-bit TLS"` / `"Encrypted 256-bit SSL"` wording in `src/app/checkout/page.tsx` and `src/app/awards/register/page.tsx` with `"Payments are securely processed by Stripe"`.
- Added unit tests in `tests/payments-and-workflows.test.mjs` covering all official origins, untrusted origin/referer rejection, and production vs. non-production localhost rules.
