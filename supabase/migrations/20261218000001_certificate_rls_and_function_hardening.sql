-- Harden RLS on original public.certificates table and restrict
-- privileged SECURITY DEFINER certificate numbering function to service_role only.

alter table public.certificates enable row level security;

revoke all on public.certificates from anon;
revoke insert, update, delete on public.certificates from authenticated;
grant select on public.certificates to authenticated;
grant all on public.certificates to service_role;

revoke all on public.certificate_sequences from anon, authenticated;
grant all on public.certificate_sequences to service_role;

revoke all on function public.next_girsd_certificate_ref(text, integer) from public, anon, authenticated;
grant execute on function public.next_girsd_certificate_ref(text, integer) to service_role;
