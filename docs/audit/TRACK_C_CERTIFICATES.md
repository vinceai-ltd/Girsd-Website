# Track C — Certificate System Implementation Requirements (Next Stage)

1. **Role-Controlled Issuance**: Admin/Academic Board only via server-side Supabase RLS and authenticated API routes.
2. **Unique Display References & Unpredictable Tokens**: Short human-readable reference (e.g., `GIRSD-YYYY-NNNN`) paired with a cryptographically random verification token (`crypto.randomUUID()` / 32-byte hex).
3. **QR Codes & Private PDFs**: Store generated PDFs in a private Supabase Storage bucket; issue time-limited signed URLs only to the authenticated owner or admin.
4. **Status History, Revocation, Expiry & Reissue**: Track `active | revoked | expired | reissued` with immutable audit timestamps and reason codes.
5. **Public Verification Privacy**: `/verify-certificate` and `/verify` return only non-sensitive credential validity (holder name, programme title, issue date, status)—never email, address, or phone.
6. **Legacy Compatibility**: Preserve existing `/verify` and `/verify-certificate` lookup routes for previously issued certificates.
