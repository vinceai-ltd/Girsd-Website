-- ============================================================================
-- GIRSD Stage 3: Certificate Management, Accreditation & Verification System
-- Preserves existing public.certificates rows and legacy IDs.
-- Local migration only — DO NOT apply to hosted production without approval.
-- ============================================================================

-- 1. Certificate Types (10 official GIRSD types)
create table if not exists public.certificate_types (
  code text primary key,
  name text not null,
  description text not null,
  default_expiry_months integer,
  created_at timestamptz not null default now()
);

insert into public.certificate_types (code, name, description, default_expiry_months) values
  ('EDU', 'Course Completion', 'Executive and professional education course completion', null),
  ('CON', 'Conference Participation', 'International conference delegate participation', null),
  ('PRE', 'Research Paper Presentation', 'Peer-reviewed research paper presentation', null),
  ('MEM', 'Membership', 'Annual GIRSD professional or student membership', 12),
  ('FEL', 'Fellowship', 'GIRSD Fellowship recognition (FGIRSD)', 12),
  ('AWD', 'Award Recognition', 'GIRSD Global Awards recognition', null),
  ('INT', 'Internship', 'Accredited research or skills internship completion', null),
  ('WS',  'Workshop', 'Practical skills workshop completion', null),
  ('SPK', 'Speaker Recognition', 'Keynote or invited conference speaker recognition', null),
  ('REV', 'Reviewer Recognition', 'Technical programme committee or peer-reviewer recognition', null)
on conflict (code) do nothing;

-- 2. Certificate Templates
create table if not exists public.certificate_templates (
  id uuid primary key default gen_random_uuid(),
  type_code text not null references public.certificate_types (code),
  name text not null,
  version integer not null default 1,
  layout_config jsonb not null default '{}'::jsonb,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. Accreditation Records (Course / Programme level)
create table if not exists public.accreditation_records (
  id uuid primary key default gen_random_uuid(),
  programme_slug text not null,
  programme_title text not null,
  status text not null check (status in ('not_applied', 'application_in_progress', 'approved', 'expired', 'withdrawn')),
  accrediting_organisation text not null default 'The CPD Group',
  provider_reference text not null default '788000',
  activity_reference text,
  approved_credit_value numeric(6,2),
  approval_date date,
  expiry_date date,
  evidence_reference text,
  verification_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 4. Issuance Batches (Bulk CSV / cohort issuance)
create table if not exists public.certificate_issuance_batches (
  id uuid primary key default gen_random_uuid(),
  batch_name text not null,
  type_code text not null references public.certificate_types (code),
  total_rows integer not null default 0,
  issued_count integer not null default 0,
  failed_count integer not null default 0,
  status text not null default 'draft' check (status in ('draft', 'approved', 'completed', 'failed')),
  created_by text not null,
  approved_by text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 5. Extend existing public.certificates table safely
alter table public.certificates
  add column if not exists uuid uuid not null default gen_random_uuid(),
  add column if not exists verification_token text,
  add column if not exists user_id uuid references auth.users (id) on delete set null,
  add column if not exists type_code text references public.certificate_types (code),
  add column if not exists template_id uuid references public.certificate_templates (id),
  add column if not exists batch_id uuid references public.certificate_issuance_batches (id),
  add column if not exists accreditation_record_id uuid references public.accreditation_records (id),
  add column if not exists programme_ref text,
  add column if not exists expiry_date date,
  add column if not exists accreditation_snapshot jsonb,
  add column if not exists verified_cpd_credits numeric(6,2),
  add column if not exists status text not null default 'valid' check (status in ('draft', 'valid', 'expired', 'revoked', 'superseded')),
  add column if not exists pdf_storage_path text,
  add column if not exists pdf_sha256 text,
  add column if not exists issued_by text,
  add column if not exists revocation_reason text,
  add column if not exists replacement_certificate_id text references public.certificates (id),
  add column if not exists idempotency_key text,
  add column if not exists created_at timestamptz not null default now(),
  add column if not exists updated_at timestamptz not null default now();

create unique index if not exists idx_certificates_uuid on public.certificates (uuid);
create unique index if not exists idx_certificates_token on public.certificates (verification_token) where verification_token is not null;
create unique index if not exists idx_certificates_idempotency on public.certificates (idempotency_key) where idempotency_key is not null;
create index if not exists idx_certificates_user_id on public.certificates (user_id);
create index if not exists idx_certificates_status on public.certificates (status);

-- 6. Verification Tokens (supports token rotation & multi-token history)
create table if not exists public.certificate_verification_tokens (
  id uuid primary key default gen_random_uuid(),
  certificate_id text not null references public.certificates (id) on delete cascade,
  token text not null unique,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  revoked_at timestamptz
);

-- 7. Append-only Status History
create table if not exists public.certificate_status_history (
  id uuid primary key default gen_random_uuid(),
  certificate_id text not null references public.certificates (id) on delete cascade,
  previous_status text,
  new_status text not null,
  changed_by text not null,
  reason text,
  created_at timestamptz not null default now()
);

-- 8. Revocations
create table if not exists public.certificate_revocations (
  id uuid primary key default gen_random_uuid(),
  certificate_id text not null references public.certificates (id) on delete cascade,
  revoked_by text not null,
  reason text not null,
  replacement_certificate_id text references public.certificates (id),
  revoked_at timestamptz not null default now()
);

-- 9. Append-only Audit Logs
create table if not exists public.certificate_audit_logs (
  id uuid primary key default gen_random_uuid(),
  certificate_id text references public.certificates (id) on delete set null,
  actor text not null,
  action text not null,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- 10. Atomic sequence counter for GIRSD-{TYPE}-{YEAR}-{SEQUENCE}
create table if not exists public.certificate_sequences (
  type_code text not null references public.certificate_types (code),
  year integer not null,
  last_seq integer not null default 0,
  primary key (type_code, year)
);

create or replace function public.next_girsd_certificate_ref(p_type text, p_year integer)
returns text
language plpgsql
security definer
as $$
declare
  v_seq integer;
begin
  insert into public.certificate_sequences (type_code, year, last_seq)
  values (p_type, p_year, 1)
  on conflict (type_code, year)
  do update set last_seq = public.certificate_sequences.last_seq + 1
  returning last_seq into v_seq;

  return format('GIRSD-%s-%s-%s', p_type, p_year, lpad(v_seq::text, 6, '0'));
end;
$$;

-- 11. Row Level Security
alter table public.certificate_types enable row level security;
alter table public.certificate_templates enable row level security;
alter table public.accreditation_records enable row level security;
alter table public.certificate_issuance_batches enable row level security;
alter table public.certificate_verification_tokens enable row level security;
alter table public.certificate_status_history enable row level security;
alter table public.certificate_revocations enable row level security;
alter table public.certificate_audit_logs enable row level security;
alter table public.certificate_sequences enable row level security;

-- Authenticated users can read only their own certificates
drop policy if exists "Users can read own certificates" on public.certificates;
create policy "Users can read own certificates"
  on public.certificates
  for select
  to authenticated
  using (auth.uid() = user_id);
