# GIRSD Hosted Supabase Migration & Readiness Plan

**Target Project:** `GIRSD's Database` (`xcncnygcnkeoyfztzptu`, Postgres `17.6.1.166`, region `ap-northeast-1`)  
**Date:** 18 December 2026  
**Policy:** Read-only inspection only; zero hosted writes performed without explicit CEO/CTO approval.

## 1. Hosted vs. Local Migration Comparison

### Hosted `supabase_migrations.schema_migrations` (Observed)
- `20261201094823` (`seed_admin_users`)

### Hosted `public` Tables Already Present (Observed)
- `public.orders` (1 row, RLS enabled)
- `public.certificates` (0 rows, RLS enabled)
- `public.membership_applications` (0 rows, RLS enabled)
- `public.award_nominations` (39 rows, RLS enabled)
- `public.award_registrations` (5 rows, RLS enabled)
- `public.site_content` (1 row, RLS enabled)
- `public.website_enquiries` (9 rows, RLS enabled)
- `public.member_profiles` (0 rows, RLS enabled)
- `public.abstract_submissions` (0 rows, RLS enabled)
- `public.job_applications` (0 rows, RLS enabled)
- `public.admin_users` (3 rows, RLS enabled)
- `public.api_rate_limits` (4 rows, RLS enabled)

### Missing on Hosted DB (Present in `supabase/migrations/`)
The certificate management & verification schema has **not** yet been applied to `xcncnygcnkeoyfztzptu`:
- Tables: `certificate_types`, `certificate_templates`, `certificate_status_history`, `certificate_revocations`, `certificate_verification_tokens`, `certificate_issuance_batches`, `certificate_audit_logs`, `accreditation_records`
- Columns on `public.certificates`: certificate lifecycle, token, type, and signatory extensions from `20261217_certificate_system.sql`
- Functions & Hardening: `next_girsd_certificate_ref` and privilege restrictions from `20261218000001_certificate_rls_and_function_hardening.sql`
- Private `certificates` Storage bucket and RLS policies

### Hosted Security Advisor Findings (Read-Only)
1. **Leaked Password Protection Disabled** (`auth_leaked_password_protection`) — enable in Supabase Auth settings.
2. **Mutable `search_path`** on `public.update_updated_at_column()`.
3. **`SECURITY DEFINER` RPC Exposure** to `anon`/`authenticated` on `admin_users_guard_self_update()`, `is_authorized_admin(text)`, `is_super_admin()`, `rls_auto_enable()`.

## 2. Ordered Production Migration Plan (Requires Approval)
1. **Pre-Migration Backup:** Take a full Supabase dashboard snapshot + encrypted `pg_dump` before any DDL.
2. **Do NOT Blindly Replay Baseline:** `20261122000001`–`20261205` correspond to tables already created manually on `xcncnygcnkeoyfztzptu` (containing live rows such as 39 award nominations and 9 enquiries).
3. **Apply Certificate System Migrations in Order:**
   - Apply `supabase/migrations/20261217_certificate_system.sql` (idempotent `IF NOT EXISTS` / `ADD COLUMN IF NOT EXISTS` statements).
   - Apply `supabase/migrations/20261218000001_certificate_rls_and_function_hardening.sql` (enforces RLS on `public.certificates` and revokes `PUBLIC`/`anon`/`authenticated` `EXECUTE` on `next_girsd_certificate_ref`).
4. **Provision Private Storage Bucket:** Ensure `certificates` bucket exists with `public = false`.
5. **Post-Migration Validation:**
   - Verify `SELECT count(*) FROM public.certificate_types;` returns `10`.
   - Verify `award_nominations` (`39`), `award_registrations` (`5`), `website_enquiries` (`9`), `orders` (`1`), `admin_users` (`3`) row counts are intact.
   - Verify `anon` role cannot select from `public.certificates` or execute `next_girsd_certificate_ref`.
6. **Rollback Procedure:** Restore from the pre-migration encrypted backup/snapshot if any validation check fails.
