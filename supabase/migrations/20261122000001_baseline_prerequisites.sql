-- Baseline prerequisite tables so supabase/migrations/*.sql can replay
-- cleanly from a completely empty database without manual schema.sql pre-apply.
-- All statements are idempotent (IF NOT EXISTS).

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users (id) on delete set null,
  email text,
  kind text not null check (kind in ('ticket', 'course', 'membership', 'award_registration', 'unknown')),
  title text not null,
  slug text,
  tier text,
  quantity integer not null default 1,
  amount integer not null default 0,
  currency text not null default 'gbp',
  stripe_session_id text unique,
  status text not null default 'paid',
  cancelled_at timestamptz,
  created_at timestamptz not null default now()
);

alter table public.orders enable row level security;

drop policy if exists "Users read own orders" on public.orders;
create policy "Users read own orders"
  on public.orders for select
  using (auth.uid() = user_id);

create index if not exists orders_user_id_idx on public.orders (user_id);
create index if not exists orders_kind_idx on public.orders (kind);

create table if not exists public.conference_registrations (
  id uuid primary key default gen_random_uuid(),
  stripe_session_id text not null,
  attendee_number integer not null check (attendee_number between 1 and 5),
  user_id uuid references auth.users (id) on delete set null,
  event_slug text not null,
  event_title text not null,
  ticket_tier text not null,
  full_name text not null,
  email text not null,
  affiliation text,
  country text,
  payment_status text not null default 'pending'
    check (payment_status in ('pending', 'paid', 'cancelled')),
  created_at timestamptz not null default now(),
  paid_at timestamptz,
  unique (stripe_session_id, attendee_number)
);

alter table public.conference_registrations enable row level security;

create table if not exists public.certificates (
  id text primary key,
  name text not null,
  course text not null,
  issued_date date not null default current_date
);

alter table public.certificates enable row level security;

create table if not exists public.membership_applications (
  id text primary key,
  user_id uuid references auth.users (id) on delete cascade,
  applicant_name text not null,
  email text not null,
  email_type text not null default 'personal_public',
  email_verified boolean not null default false,
  phone text,
  institution text not null,
  department text,
  role_title text not null,
  tier_id text not null,
  tier_name text not null,
  annual_fee integer not null default 0,
  proof_type text,
  document_filename text,
  document_file_url text,
  payment_status text not null default 'unpaid',
  stripe_session_id text,
  status text not null default 'APPLICATION_SUBMITTED',
  reviewer_notes text,
  rejection_reason text,
  reviewed_by text,
  reviewed_at timestamptz,
  membership_id text unique,
  valid_from timestamptz,
  valid_until timestamptz,
  audit_log jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.membership_applications enable row level security;

drop policy if exists "Users read own membership applications" on public.membership_applications;
create policy "Users read own membership applications"
  on public.membership_applications for select
  using (auth.uid() = user_id);
