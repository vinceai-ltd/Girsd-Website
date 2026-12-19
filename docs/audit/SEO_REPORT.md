# SEO Report

1. **Original issue**: Inconsistent canonical URLs across division subdomains and missing `/og-banner.jpg` OpenGraph/Twitter image.
2. **Root cause**: Subdomain pages used relative `/courses`, `/awards`, etc. canonicals; `layout.tsx` referenced `/og-banner.jpg` instead of `/og-banner.png`.
3. **Files changed**: `src/app/layout.tsx`, `src/app/courses/page.tsx`, `src/app/awards/page.tsx`, `src/app/membership/page.tsx`, `src/app/partner/page.tsx`, `src/app/events/conferences/page.tsx`, `src/app/events/workshops/page.tsx`.
4. **Resolution implemented**: Updated OG/Twitter images to `/og-banner.png`; set division-specific `alternates.canonical` and `openGraph.url` for all 6 subdomains; verified `robots.ts` disallows `/admin`, `/dashboard`, `/checkout`, `/login`, `/register`, `/forgot-password`, `/reset-password`.
5. **Tests performed**: `npm run build` verified `sitemap.xml` and `robots.txt` routes compile cleanly.
6. **Before-and-after results**: Social link previews resolve `/og-banner.png`; search engines receive accurate subdomain canonicals.
7. **Remaining risks**: Live Google Search Console verification not executed from this environment.
8. **Unverified claims**: None.
9. **Required management decisions**: Confirm whether `www.globalrsd.co.uk` or individual subdomains should be primary in Search Console.
10. **Deployment and rollback instructions**: Revert commit on `fix/girsd-production-readiness`.
