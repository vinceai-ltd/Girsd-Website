# Performance Report (Measured Local Lighthouse)

| Metric | Before (Baseline) | After (Stage 2.5) |
| :--- | :--- | :--- |
| **Performance** | `68` | **`100`** |
| **Accessibility** | `93` | **`97`** |
| **Best Practices** | `100` | **`100`** |
| **SEO** | `100` | **`100`** |
| **LCP** | `0.9 s` | **`0.9 s`** |
| **CLS** | `0` | **`0.002`** |
| **Total Blocking Time (TBT)** | `4,190 ms` | **`90 ms`** |
| **Console Errors** | `6` | **`0`** |

**Optimizations Applied**:
- Replaced render-blocking Google Fonts `<link>` with `next/font/google` (`Inter`, `Playfair_Display`).
- Replaced blocking `LoadingScreen` overlay with a non-blocking component.
- Migrated `EventsCarousel` raw `<img>` elements to `next/image` (`WebP`/`AVIF` + responsive sizing).
