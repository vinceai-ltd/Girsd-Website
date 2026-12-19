# Motion Design System (`src/components/Motion.tsx`)

- **Primitives**: `FadeIn`, `StaggerContainer`, `HoverLift`, `AnimatedUnderline`, plus `Reveal.tsx` (`threshold: 0.05` with `800ms` failsafe so elements never stick at `opacity: 0`).
- **Constraints**: Native CSS transitions + `IntersectionObserver`, `200ms–350ms ease-out`, `prefers-reduced-motion` respected, zero scroll-hijacking, zero LCP delay.
