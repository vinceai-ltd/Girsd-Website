# Bug Fix Report

1. **Original issue**: `From £Infinity` displayed on events with empty `tickets: []` (e.g., past events); completed events still rendered `TicketSelector`; `events/[slug]`, `courses/[slug]`, and `news/[slug]` returned 404 if Supabase `site_content` lacked newer local JSON slugs.
2. **Root cause**: Unchecked `Math.min(...event.tickets.map(...))` returns `Infinity` on empty arrays; `site_content` array replaced local JSON fallback completely.
3. **Files changed**: `src/lib/pricing-utils.ts`, `src/lib/data/events.ts`, `src/components/EventsCarousel.tsx`, `src/components/EventDirectory.tsx`, `src/app/events/[slug]/page.tsx`, `src/app/courses/[slug]/page.tsx`, `src/app/news/[slug]/page.tsx`, `tests/events-pricing.test.ts`.
4. **Resolution implemented**: Added `getStartingTicketPrice`, `isEventCompleted`, `getEventLifecycleStatus`, and `formatEventStartingPrice`; disabled `TicketSelector` for completed events; added local JSON fallback for detail pages.
5. **Tests performed**: 5 unit/regression tests in `tests/events-pricing.test.ts` covering empty, null, undefined, NaN, free (`£0`), past, and upcoming events.
6. **Before-and-after results**: Eliminated `Infinity`/`NaN` pricing strings and fixed slug 404s.
7. **Remaining risks**: Any custom event objects stored solely in Supabase without `tickets` will show `Coming Soon` or `Event Completed` safely.
8. **Unverified claims**: None.
9. **Required management decisions**: Confirm whether `Student` membership remains `0%` course discount (`10%` conferences) while `Academic`/`Industry` are `20%`.
10. **Deployment and rollback instructions**: Standard Git revert on `fix/girsd-production-readiness`.
