# GIRSD Operations & Client Handover Runbook

## 1. Environment Variables & Third-Party Accounts

| Service | Purpose | Required Env Variables | Configured In | Admin / Owner |
| --- | --- | --- | --- | --- |
| **Railway** | Production app hosting & domains | All runtime env vars below | Railway `girsd-website` → Variables | Q Tech Private Ltd (`info@globalrsd.co.uk`) |
| **Supabase** | Auth (`/admin`, members), PostgreSQL, Private Storage | `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` | Railway + `.env.local` | Q Tech Private Ltd (`info@globalrsd.co.uk`) |
| **Stripe** | Live/Test Checkout Sessions & signed Webhooks | `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Railway + `.env.local` | Q Tech Private Ltd (`acct_1RppBWLojCMh0sxh`) |
| **Resend** | Enquiries, confirmations, reset emails | `RESEND_API_KEY`, `LEAD_TO_EMAIL`, `LEAD_FROM_EMAIL` | Railway + `.env.local` | Q Tech Private Ltd (`info@globalrsd.co.uk`) |
| **Cloudflare Turnstile** | Form & auth bot protection | `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY`, `TURNSTILE_SECRET`, `TURNSTILE_HOSTNAMES` | Railway + `.env.local` | Q Tech Private Ltd |
| **GitHub CMS Sync** | Optional admin JSON sync | `ADMIN_KEY`, `GITHUB_TOKEN`, `GITHUB_REPO`, `GITHUB_BRANCH` | Railway + `.env.local` | `vinceai-ltd/Girsd-Website` |
| **App Flags** | Canonical site URL & 2027 preview toggle | `NEXT_PUBLIC_SITE_URL`, `GIRSD_ENABLE_2027_PREVIEW` | Railway + `.env.local` | Q Tech Private Ltd |

---

## 2. Deployment & Rollback Guide

### Standard Release Workflow
Because `fix/girsd-production-readiness` contains older commits with a historical 207 MB archive rejected by GitHub's 100 MB limit, releases are pushed via `release/girsd-production-clean` and merged into `main`:

1. Verify locally:
   ```bash
   npm run lint
   npm run typecheck
   npm test
   npm run build
   ```
2. Cherry-pick verified commits onto `release/girsd-production-clean`, merge into `main`, and push both branches to `origin`.
3. Deploy to Railway production from the clean branch:
   ```bash
   railway up --detach
   railway deployment list --limit 3
   ```

### Rollback Procedure
- **Instant Railway Rollback:** In Railway Dashboard (`girsd-website` → Deployments), select the previous `SUCCESS` deployment and click **Redeploy / Rollback**.
- **Git Revert:** Revert the offending commit on `release/girsd-production-clean` and `main`, push to `origin`, and run `railway up --detach`.

---

## 3. Content Maintenance Guide (`/admin`)

1. Sign in at `https://www.globalrsd.co.uk/admin/login` using an authorised Supabase admin account.
2. **Conferences & Events (Events Tab):**
   - Click **Edit** on any event (or **+ Add Event**).
   - Update dates, venue, city/country, attendance format (`In-person & Virtual`, `In-person`, `Virtual`), registration status, ticket tiers (Tier ID, name, method, GBP price, inclusions), phase deadlines, themes, speakers, `Why Take Part?`, `Who Should Attend?`, `Call for Papers`, `Submission Guidelines`, `Publication Information`, `Venue & Travel Notes`, and `FAQs`.
   - Click **Apply Changes**, then **Save Events**.
3. **Executive Courses (Courses Tab):**
   - Edit cover image, code, category, level, GBP price, duration, study pace, delivery method, takeaways, skills, syllabus modules, assessment summary, certification text, and FAQs.
   - Click **Apply Changes**, then **Save Courses**.
   - *Important:* Only claim individual course CPD approval when that specific course has received written approval; organisation-level registration is **CPD Approved Provider #788000**.
4. **Awards, News, Pages & Certificates:** Managed in their respective `/admin` tabs and `/admin/certificates/*`.

---

## 4. Post-Handover Checklist

- [ ] Confirm client/team ownership of GitHub (`vinceai-ltd/Girsd-Website`), Railway project, Supabase project (`xcncnygcnkeoyfztzptu`), Stripe (`acct_1RppBWLojCMh0sxh`), Resend, Cloudflare DNS/Turnstile, and domain registrar (`globalrsd.co.uk`).
- [ ] Rotate sensitive credentials (`ADMIN_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `STRIPE_SECRET_KEY` / `STRIPE_WEBHOOK_SECRET`, `RESEND_API_KEY`, `GITHUB_TOKEN`, `TURNSTILE_SECRET_KEY`) if transferring across teams.
- [ ] Verify Stripe live webhook endpoint (`https://www.globalrsd.co.uk/api/stripe/webhook`) is active and receiving `checkout.session.completed` events.
- [ ] Verify DNS records for root (`www.globalrsd.co.uk`) and all 6 subdomains (`conferences`, `academy`, `awards`, `membership`, `workshops`, `partners`).

---

## 5. Low-Priority Engineering Backlog

- **Tailwind Token Consolidation:** Replace remaining arbitrary hex utility classes (such as `#071B33`, `#D4AF57`, `#FAF9F6` across `src/`) with centralised Tailwind theme aliases (`navy`, `gold`, `cream`) in `tailwind.config.ts` / `globals.css` in a dedicated visual-regression-tested refactor.
