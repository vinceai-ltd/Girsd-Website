# Stage 2.5 UI/UX Redesign Summary

- **Homepage**: Replaced rotating carousel with a stable, high-contrast institutional hero (`Present your research. Build professional skills.`), added interactive SVG 2027 conference map (`ConferenceMap.tsx`), AI Governance & Business Analysis spotlights, community cards, certificate verification, partnerships, and verified registrations.
- **Membership**: Added `MembershipCalculator.tsx` anchored strictly to `ACTIVE_ENTITLEMENTS` (proposed 2027 benefits remain disabled by default).
- **Navigation & Mobile**: 5-item main menu + utility bar (`Verify a certificate`, `Contact`, `Sign in` / `My dashboard`); non-overlapping desktop-only floating feedback tab; 0 horizontal overflow across `320px`–`1920px`.
