# Production Readiness

1. **Original issue**: Multiple production-readiness gaps across pricing, branding, accreditation, SEO, and testing.
2. **Root cause**: Iterative edits across JSON/TSX files without centralized helpers or regression tests.
3. **Files changed**: See `WEBSITE_AUDIT.md` and `BUG_FIX_REPORT.md`.
4. **Resolution implemented**: Fixed `Infinity` pricing, added event lifecycle helpers, standardized `GIRSD` branding and `20%` course discount copy, updated accreditation copy, and added regression tests.
5. **Tests performed**: `npm test`, `npx tsc --noEmit`, `npm run build`.
6. **Before-and-after results**: Build and typecheck pass cleanly with 5/5 tests passing.
7. **Remaining risks**: Pending management sign-off on legal terms (`10-day` vs `14-day` cooling-off period and `5%` vs `20%` in `legal/terms/page.tsx`) and `courses.json` CPD FAQs.
8. **Unverified claims**: Individual course CPD listings.
9. **Required management decisions**: See `MANAGEMENT_DECISIONS.md`.
10. **Deployment and rollback instructions**: Merge `fix/girsd-production-readiness` into `main` only after reviewing `MANAGEMENT_DECISIONS.md`.
