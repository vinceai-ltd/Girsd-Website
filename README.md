# GIRSD Website (`www.globalrsd.co.uk`)

Official web platform for **Global Innovation for Research and Skills Development (GIRSD)**, a trading name of **Q Tech Private Ltd** (registered in England & Wales, Company No. `15754767`, UKPRN `10101107`, ICO `ZB898637`, CPD Approved Provider `#788000`).

- **Production URL:** [https://www.globalrsd.co.uk](https://www.globalrsd.co.uk)
- **Repository:** `vinceai-ltd/Girsd-Website`
- **Documentation:** [System Architecture](docs/ARCHITECTURE.md) · [Operations & Handover Runbook](docs/HANDOVER.md)

---

## Tech Stack

- **Framework:** Next.js `16.5.3` (App Router, Turbopack) + React `19` + TypeScript
- **Styling:** Tailwind CSS `3.x` with centralised CSS variables in `src/app/globals.css`
- **Database, Auth & Storage:** Supabase (`@supabase/ssr`, `@supabase/supabase-js`)
- **Payments:** Stripe (`stripe` v22 Checkout Sessions & signed Webhooks)
- **Email:** Resend (`resend` v6 transactional & enquiry emails)
- **Bot Protection:** Cloudflare Turnstile

---

## Prerequisites

- **Node.js:** `v20+` or `v22+` (Railway production uses `node@22`)
- **npm:** `v10+`
- **Optional (for local DB/email testing):** Supabase CLI + Docker/Colima

---

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env.local` and supply your development/sandbox credentials:
   ```bash
   cp .env.example .env.local
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

---

## Available Scripts

| Script | Purpose |
| --- | --- |
| `npm run dev` | Start Next.js local development server |
| `npm run build` | Build production Next.js bundle |
| `npm run start` | Start production server from `.next` |
| `npm run lint` | Run ESLint across `src/` |
| `npm run typecheck` | Run TypeScript type check (`tsc --noEmit`) |
| `npm test` | Run Node test suite (`tests/*.test.mjs`) |
| `npm run format` | Format codebase with Prettier |

---

## Deployment Overview

- **Hosting:** Railway (`girsd-website` service, `production` environment)
- **Release Branch:** `release/girsd-production-clean` and `main` (clean history without large historical archives)
- See [docs/HANDOVER.md](docs/HANDOVER.md) for deployment, rollback, and credential rotation procedures.
