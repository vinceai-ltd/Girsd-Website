# GIRSD System & Website Architecture

## 1. High-Level Architecture

```mermaid
flowchart TB
    Visitor["Visitor / Researcher / Executive"] -->|HTTPS| Edge["Railway Edge & Custom Domains"]
    Edge -->|Host header| MW["src/middleware.ts\nSubdomain Root Rewrites\n(conferences, academy, awards,\nmembership, workshops, partners)"]
    MW --> App["Next.js 16 App Router\n(SSR + Static + API Routes)"]

    App -->|Read/Write Content & Records| SupaDB["Supabase PostgreSQL\n(site_content, orders, certificates,\nmemberships, awards, RLS)"]
    App -->|Admin & Member Sessions| SupaAuth["Supabase Auth"]
    App -->|Private PDFs & Media| SupaStore["Supabase Storage\n(site-media, private certificates)"]

    App -->|Bot Verification| Turnstile["Cloudflare Turnstile"]
    App -->|Create Checkout Session| Stripe["Stripe Checkout\n(GBP Pricing + Consent)"]
    Stripe -->|Signed Event| Webhook["/api/stripe/webhook\n(Signature + Idempotency)"]
    Webhook --> SupaDB
    Webhook --> Resend["Resend Transactional Email"]
    App -->|Enquiries & Leads| Resend
```

---

## 2. Subdomain Routing (`src/middleware.ts` & `next.config.mjs`)

- **`src/middleware.ts`** inspects the `Host` header for both `*.globalrsd.co.uk` and `*.localhost` and rewrites root `/` requests to division landing pages:
  - `conferences.globalrsd.co.uk/` → `/events/conferences`
  - `academy.globalrsd.co.uk/` → `/courses`
  - `awards.globalrsd.co.uk/` → `/awards`
  - `membership.globalrsd.co.uk/` → `/membership`
  - `workshops.globalrsd.co.uk/` → `/events/workshops`
  - `partners.globalrsd.co.uk/` → `/partner`
- Non-root paths (such as `conferences.globalrsd.co.uk/events/oxford-2027`) pass through directly so shared pages, event detail slugs, authentication, and legal routes resolve without duplicate prefixes.
- **`next.config.mjs`** enforces security headers (`CSP`, `HSTS`, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`), legacy course/awards redirects, duplicate-prefix redirects (`/events/conferences/events/:slug` → `/events/:slug`), and remote image patterns:
  - `images.remotePatterns` permits `https` (`hostname: "**"`) and local development hosts (`127.0.0.1`, `localhost`) so admin-uploaded images in Supabase Storage (`site-media`) render cleanly alongside `unoptimized` external URLs. Do not restrict `hostname` blindly without verifying all Supabase project storage hostnames.

---

## 3. Directory & File Structure

| Path | Responsibility |
| --- | --- |
| `src/app/` | App Router pages, layouts, `/admin` CMS, and `/api/*` route handlers |
| `src/components/` | Reusable UI components (`HomepageSlides.tsx`, `EventHero.tsx`, `EventContentAccordion.tsx`, `TicketSelector.tsx`, `CourseCatalogueClient.tsx`, `EnrolPanel.tsx`, etc.) |
| `src/content/` | Version-controlled JSON fallbacks (`events.json`, `courses.json`, `awards.json`, `site.json`, `hero.json`, `news.json`, `pages.json`, `promotions.json`) |
| `src/lib/` | Domain helpers (`data/events.ts`, `data/courses.ts`, `pricing-utils.ts`, `certificates.ts`, `divisions.ts`, `email-templates.ts`, `site.ts`, `server/site-content.ts`) |
| `supabase/` | SQL migrations (`supabase/migrations/`) and local Supabase config (`config.toml`) |
| `public/` | Static brand assets (crest, logos, course & event imagery, favicon files) |
| `tests/` | Node unit & local integration test suites (`tests/*.test.mjs`) |
| `scripts/` | Verification, browser checkout, and QA automation scripts |
| `docs/` | Architecture, handover runbook, and audit records |

---

## 4. Core User & Data Flows

1. **Conferences & Events (`/events`, `/events/conferences`, `/events/[slug]`):**
   - Listing cards show cover image, acronym, category, date, country, attendance format, and registration status (no monetary amounts).
   - Event detail pages use a full-width hero (`EventHero.tsx`) and side-by-side section list (`EventContentAccordion.tsx`) with `08. Registration & Pricing` (`TicketSelector.tsx`).
2. **Executive Courses (`/courses`, `/courses/[slug]`):**
   - Displays catalogue search/filter/sort (`CourseCatalogueClient.tsx`) and Coursera-inspired syllabus, outcomes, skills, assessment breakdown, and sticky enrolment sidebar (`EnrolPanel.tsx`).
3. **Stripe Checkout & Fulfilment (`/checkout` → `/api/checkout` → `/api/stripe/webhook`):**
   - Enforces official origin validation, server-side pricing/membership discount calculation, and consent capture before creating a Stripe Checkout Session.
   - `/api/stripe/webhook` verifies `stripe-signature`, ensures idempotent order/enrolment persistence in Supabase, and triggers Resend confirmation emails.
4. **CMS & Dynamic Content (`/admin` → `/api/admin/save`):**
   - Authenticated Super Admins edit events, courses, awards, memberships, certificates, and pages; updates persist to Supabase `site_content`.

---

## 5. Design System Reference

Defined in `src/app/globals.css` and `tailwind.config.ts`:
- **Primary (Oxford / Deep Navy):** `--color-primary: #0B1F3A`, `#071B33`, `--color-primary-dark: #071527`
- **Accent (Royal / Heritage Gold):** `--color-accent: #B88A2E`, `#D4AF57`, `#E8C980`
- **Surfaces:** `--color-bg: #F7F7F4` / `#FAF9F6` (Ivory), `--color-surface: #FFFFFF`
- **Typography:** `Playfair Display` (`font-display`) for headings and `Inter` (`font-body`) for body copy.
