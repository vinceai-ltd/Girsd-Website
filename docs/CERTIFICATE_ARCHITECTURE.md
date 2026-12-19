# GIRSD Certificate Management & Verification Architecture

- **Database Migration**: `supabase/migrations/20261217_certificate_system.sql` extends `public.certificates` while preserving existing legacy rows (`GIRSD-2026-001`, etc.) and adds `certificate_types`, `certificate_templates`, `accreditation_records`, `certificate_issuance_batches`, `certificate_verification_tokens`, `certificate_status_history`, `certificate_revocations`, `certificate_audit_logs`, and `certificate_sequences`.
- **Certificate Types**: `EDU`, `CON`, `PRE`, `MEM`, `FEL`, `AWD`, `INT`, `WS`, `SPK`, `REV` formatted as `GIRSD-{TYPE}-{YEAR}-{SEQUENCE}`.
- **Verification**: `/verify/[token]` (unpredictable token + legacy ID fallback) + `/verify` + `/verify-certificate` backed by `/api/verify-certificate`.
- **Template**: A4 landscape ivory/navy/gold template (`src/components/CertificateTemplate.tsx`) with `SAMPLE` watermark support for synthetic previews.
