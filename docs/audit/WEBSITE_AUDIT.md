# GIRSD Website Audit

1. **Original issue**: Mixed service presentation, `From £Infinity` pricing on historical events with empty ticket arrays, conflicting `5%` vs `20%` course discount copy, outdated brand references (`Global Institute of Research & Skills Development`, `GlobalRSD`), and unsupported course-level CPD claims.
2. **Root cause**: Direct `Math.min(...tickets.map(...))` calls without empty/NaN guards; hardcoded discount and brand strings across JSON/TSX files; hero copy conflating CPD Provider #788000 approval with individual course accreditation.
3. **Files changed**: `src/lib/pricing-utils.ts`, `src/lib/data/events.ts`, `src/components/EventsCarousel.tsx`, `src/components/EventDirectory.tsx`, `src/app/events/[slug]/page.tsx`, `src/content/hero.json`, `src/content/pages.json`, `src/app/page.tsx`, `src/app/dashboard/page.tsx`, `src/app/verify/page.tsx`, `src/app/refer-a-colleague/page.tsx`, `src/app/refer-a-colleague/ReferralForm.tsx`, `src/components/EnrolPanel.tsx`, `src/components/MembershipTiersSection.tsx`, `src/components/SmartConcierge.tsx`, `tests/events-pricing.test.ts`.
4. **Resolution implemented**: Extracted safe pricing/lifecycle helpers (`formatEventStartingPrice`, `getEventLifecycleStatus`, `isEventCompleted`), standardized `GIRSD` / `Global Innovation for Research and Skills Development` branding and `20%` (Academic/Industry) course discount copy, and separated CPD Provider #788000 status from individual course accreditation.
5. **Tests performed**: `npm test` (`node --test tests/*.test.ts` — 5/5 passed), `npx tsc --noEmit`, and `npm run build`.
6. **Before-and-after results**: Past events with empty tickets previously rendered `From £Infinity`; they now render `Event Completed` with booking disabled.
7. **Remaining risks**: Live Supabase `site_content` records may still contain older copy if not synced; legal refund/terms wording requires UK solicitor sign-off.
8. **Unverified claims**: Individual course-level CPD activity listings (0 active on CPD Register as of 17 Dec 2026); `legal/terms/page.tsx` still states `5%` pending management approval.
9. **Required management decisions**: See `docs/audit/MANAGEMENT_DECISIONS.md`.
10. **Deployment and rollback instructions**: Merge `fix/girsd-production-readiness` after management review; rollback via `git revert <commit>` or Railway deployment rollback.
