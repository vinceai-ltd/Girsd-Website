# GIRSD Management Decisions — Reconciled Status

**Date:** 18 December 2026  
**Branch:** `fix/girsd-production-readiness`

## A. Confirmed CEO Decisions (Applied Locally)
- **Official Brand & Organisation:** GIRSD — Global Innovation for Research and Skills Development
- **Legal Entity:** Q Tech Private Ltd (England & Wales Company No. `15754767`)
- **Registrations:** ICO `ZB898637`, UKPRN `10101107`, CPD Approved Provider `788000` (displayed as clean logo-only strips without verification links or numbers)
- **Official Website:** `https://www.globalrsd.co.uk`
- **Official Technology Partner:** Vince AI (`https://www.vinceai.co.uk`)
- **Certificate Signatory:** `Dr. Chandrakumar`, `Director`
- **Payment Provider:** Stripe only
- **Learning Delivery:** Live online, recorded, self-paced, and blended learning
- **Additional Monthly Infrastructure Budget:** `$0`
- **Individual Course Accreditation:** Applications in progress; unsupported course-level CPD credit claims are omitted until formal approval is recorded.
- **2027 Membership Entitlements:** Prepared server-side and disabled by default pending 1 January 2027 / final activation sign-off.

## B. Remaining Legal & Rollout Approvals Required
1. **Legal Terms & Refunds (`docs/audit/LEGAL_DRAFT_FOR_REVIEW.md`):** Keep unpublished until qualified UK solicitor review confirms updates to `src/app/legal/terms/page.tsx` (aligning `5%` vs `20%` course member discount wording) and `src/app/legal/refunds/page.tsx` (UK Consumer Contracts Regulations 2013 `14-day` cooling-off wording).
2. **Production Credentials & Rollout:** Provision live/test Stripe API keys in target hosting, authorise hosted Supabase migrations, and approve production deployment / `git push`.
