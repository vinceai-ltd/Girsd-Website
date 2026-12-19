# GIRSD Business Operations & Super Admin Manual

**Organisation:** Global Innovation for Research and Skills Development (GIRSD) — Trading name of **Q Tech Private Ltd** (Company No. `15754767`)  
**Registrations:** `UKPRN 10101107` · `CPD Approved Provider 788000` · `ICO ZB898637`  
**Canonical Domain:** `https://www.globalrsd.co.uk`

---

## 1. Core Operational Procedures
- **Super Admin (`/admin` & `/admin/certificates`):** Sign in via `/admin/login` (role `super_admin` in `public.admin_users`). Never share `ADMIN_KEY` or `SUPABASE_SERVICE_ROLE_KEY`.
- **Conference Management:** Update conference metadata/tickets in `/admin` (`events` collection). Unconfirmed venues must display `"Venue announcement forthcoming"`.
- **Research Review:** Track abstract/paper submissions in `/admin`; peer-review decisions trigger branded `review_decision` notifications.
- **Course Management:** Manage the 20 programmes in `courses` (`£350` standard; Academic Members & Industry Fellows receive `20%` discount = `£280`, Student `0%`). Do not publish course-level CPD credit claims until formal individual course accreditation is approved.
- **Membership Approvals:** Student (`£29`), Academic Member (`£69`), Industry Fellow (`£99`). Payment alone does not unlock member perks until Academic Board approval in `/admin`. Proposed 2027 workshop discounts (`10%`/`15%`/`20%`) and annual virtual listener pass remain disabled (`GIRSD_ENABLE_2027_PREVIEW=false`) until CEO sign-off for 1 January 2027.
- **Award Evaluation:** Free nominations (`£0`) reviewed in `/admin`; selected nominees receive registration invitation (`£255` optional Award Registration). Free digital recognition remains independent of optional paid registration or physical fulfilment quotes.
- **Certificate Issuance:** Issue single (`EDU`, `CON`, `PRE`, `MEM`, `FEL`, `AWD`, `INT`, `WS`, `SPK`, `REV`) or bulk CSV certificates in `/admin/certificates/issue` and `/admin/certificates/bulk`. Atomic references (`GIRSD-{TYPE}-{YEAR}-{SEQUENCE}`), unpredictable QR tokens, and single-page A4 landscape PDFs are stored in private `certificates` Storage. Revocations/reissues are recorded in `/admin/certificates/revocations` and `/admin/certificates/audit`.
- **Payments & Refunds (Stripe):** Monitor Stripe Dashboard (`Q TECH PRIVATE LTD`, `acct_1RppBWLojCMh0sxh`) and webhook `we_1TwOYnLojCMh0sxhAbp9kUV8` (`https://www.globalrsd.co.uk/api/stripe/webhook`). Refunds follow the UK Consumer Contracts Regulations 2013 `14-day` cooling-off & digital content waiver policy (`/legal/refunds`).
- **Email Administration (Resend):** All 22 branded templates are in `src/lib/email-templates.ts`. DNS SPF, DKIM (`resend._domainkey.globalrsd.co.uk`), and DMARC (`_dmarc.globalrsd.co.uk`) are managed in Cloudflare.
- **Customer Support & Enquiries:** Review `/admin` enquiries (`website_enquiries`) and advisor enquiries (`?enquiry=advisor`) daily.
- **Backup & Recovery:** Take Supabase snapshot / encrypted `pg_dump` before any schema change; restore via `psql` into a clean target database and verify `certificate_types` (`10`) and customer row counts.
- **Security Monitoring & Incident Response:** Monitor Supabase Security Advisors, Railway logs, and Stripe webhook failures. On regression, roll back Railway to the previous healthy deployment ID (`2a404564-1b57-40b0-9f48-caaba0faf99b` / `d434fb06-0816-4a35-a4a8-d5fc9d2a14cc`).

---

## 2. Maintenance Checklists

### Daily
- Check Stripe Dashboard for failed payments or webhook delivery retries.
- Review new `/admin` enquiries, award nominations, and membership applications.
- Check Railway runtime logs for `5xx` errors.

### Weekly
- Review `/admin/certificates/audit` for issued, revoked, and superseded certificates.
- Verify backup snapshot health in Supabase Dashboard.
- Spot-check `/verify` QR resolution and `/courses` / `/events` availability.

### Monthly
- Run `npm audit --omit=dev` and schedule security dependency updates.
- Review Resend bounce/complaint metrics and DMARC aggregate reports.
- Confirm legal pages (`/legal/terms`, `/legal/refunds`, `/legal/privacy`) match active commercial rules.
