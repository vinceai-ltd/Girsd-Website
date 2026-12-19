# Accessibility Report (Axe + Lighthouse)

- **Lighthouse Accessibility**: Improved from **93** to **97**.
- **Axe Automated Checks**:
  - `/` (Homepage): **0 violations** (down from 10 nodes: 3 `color-contrast` + 7 `label-content-name-mismatch`).
  - `/verify-certificate`: **0 violations**.
  - `/checkout`: **0 violations**.
  - Remaining `color-contrast` items on `/events/conferences` (1 node), `/courses` (21 nodes), and `/membership` (5 nodes) are logged for follow-up contrast polish.
- **Fixes Applied**: Removed mismatched `aria-label` attributes on `Header.tsx`, `SmartConcierge.tsx`, and `TrustBadges.tsx`; upgraded `text-gold` -> `text-gold-light` and `text-slate-500` -> `text-slate-300` on dark navy surfaces in `EventsCarousel.tsx`, `TrustBadges.tsx`, and `Footer.tsx`.
