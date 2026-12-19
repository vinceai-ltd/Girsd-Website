# Accreditation Review

1. **Original issue**: Hero and referral copy claimed individual courses were `"CPD-Accredited"` / `"20-CPD-credit"`, while the public CPD Register for Q Tech Private Ltd (Provider #788000) showed 0 active individual course listings as of 17 December 2026.
2. **Root cause**: Provider-level approval (#788000) was conflated with individual course-level accreditation.
3. **Files changed**: `src/content/hero.json`, `src/app/refer-a-colleague/page.tsx`, `src/app/refer-a-colleague/ReferralForm.tsx`, `src/components/MembershipTiersSection.tsx`.
4. **Resolution implemented**: Updated copy to state **CPD Approved Provider #788000** and **Professional Executive Certificates**, removing unsupported `"20-CPD-credit"` and `"CPD-Accredited"` course claims.
5. **Tests performed**: Code grep and `npm run build`.
6. **Before-and-after results**: Public-facing hero and referral copy now accurately reflects provider approval without overclaiming individual course accreditation.
7. **Remaining risks**: `src/content/courses.json` still contains detailed syllabus/FAQ text referencing CPD credits; review and update once individual course activity numbers are issued or archived.
8. **Unverified claims**: Individual course activity reference numbers on The CPD Group register.
9. **Required management decisions**: Submit individual courses to The CPD Group or approve updating `courses.json` FAQs to remove credit claims.
10. **Deployment and rollback instructions**: Standard Git revert.
