# Local Database Backup & Restoration Evidence

- **Source DB**: Disposable local Supabase Postgres (`supabase_db_girsd-local-supabase`, `127.0.0.1:54322`).
- **Backup Command**: `docker exec supabase_db_girsd-local-supabase pg_dump -U postgres -d postgres --schema=public | gzip > /tmp/girsd_backup.sql.gz`
- **Restoration Target**: Fresh disposable database `girsd_restore_test`.
- **Verification Results**:
  - `SELECT count(*) FROM public.certificate_types;` → **`10`**
  - `SELECT id, name FROM public.certificates WHERE id='GIRSD-2026-001';` → **`GIRSD-2026-001 | Historical Legacy Recipient`**
- **Migration Prefix Reconciliation**: Existing repository migrations contain duplicate `YYYYMMDD` prefixes (`20261123_*`, `20261127_*`). Do not blindly delete or rename previously applied migrations on production; reconcile `supabase_migrations.schema_migrations` timestamps during maintenance window or use `supabase/migrations/20261217_certificate_system.sql` directly on the target DB.
