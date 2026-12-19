# Supabase Migrations Status

- **CLI Version**: `3.4.0` (`/opt/homebrew/bin/supabase`).
- **Local DB Status**: `supabase status` reported `docker: command not found (podman also not found)` — local Docker/Podman is not installed in this environment, so live local Postgres migration execution remains **unexecuted**.
- **Hosted Production DB**: Untouched (`0` live migrations applied).
- **Prepared Migration**: `supabase/migrations/20261217_certificate_system.sql` is version-controlled and ready to run with `supabase db push` or `supabase migration up` once Docker/local Supabase is started or management approves production rollout.
