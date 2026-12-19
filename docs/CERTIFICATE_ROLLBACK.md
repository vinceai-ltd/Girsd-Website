# Certificate System Rollback Instructions

1. **Code Rollback**: Revert the Stage 3 commits on `fix/girsd-production-readiness` using `git revert <commit-sha>`.
2. **Database Rollback (if migration was applied)**:
   - Drop new tables in reverse dependency order (`certificate_sequences`, `certificate_audit_logs`, `certificate_revocations`, `certificate_status_history`, `certificate_verification_tokens`, `certificate_issuance_batches`, `accreditation_records`, `certificate_templates`, `certificate_types`).
   - Existing `public.certificates` columns (`id`, `name`, `course`, `issued_date`) and rows remain intact.
