# GIRSD Production Release & Rollback Runbook

**Date:** 18 December 2026  
**Service:** Railway `girsd-website` (`https://www.globalrsd.co.uk`)  
**Live Deployment Baseline:** `0a0a93fd-cabe-475a-bd01-fa07885abc88` (status: `SUCCESS`)  
**Clean GitHub Release Branch:** `release/girsd-production-clean` (based on `origin/main` `b949fe6`, zero oversized objects)  
**Full Engineering Branch:** `fix/girsd-production-readiness` (local backup bundle at `/Users/shahul/Downloads/Girsd-Website-backup-20261218.bundle`)

## Pre-Release Checklist
1. **GitHub Push (Approval Required):**
   - `git push -u origin release/girsd-production-clean` (non-force push; max blob size 1.64 MB).
   - Do not merge to `main` until CEO review is complete.
2. **Hosted Supabase Backup & Migrations (Approval Required):**
   - Create Supabase dashboard snapshot + encrypted `pg_dump` before applying `20261217_certificate_system.sql` and `20261218000001_certificate_rls_and_function_hardening.sql`.
   - Enable `Leaked Password Protection` in Supabase Auth.
3. **Production Deployment (Approval Required):**
   - Deploy from the approved commit via `railway up --detach` (`.railwayignore` excludes `.git`, `*.zip`, `docs/audit`, `tests`, `scripts`).
4. **Post-Deployment Health Checks:**
   - `GET https://www.globalrsd.co.uk` -> `200`
   - `GET https://www.globalrsd.co.uk/courses` -> `200`
   - `GET https://www.globalrsd.co.uk/awards` -> `200`
   - `GET https://www.globalrsd.co.uk/verify-certificate` -> `307` -> `/verify` (`200`)
   - Verify `POST /api/checkout` from `https://www.globalrsd.co.uk` and `https://academy.globalrsd.co.uk` creates a Stripe Checkout Session (no `403`).
5. **Rollback Procedure:**
   - **Application Rollback:** In Railway (`girsd-website` -> Deployments), redeploy previous healthy deployment `0a0a93fd-cabe-475a-bd01-fa07885abc88` (or `92f78aea-8755-451a-b7b4-b517015bb83b`).
   - **Database Rollback:** Restore from pre-migration Supabase snapshot / encrypted `pg_dump`.
