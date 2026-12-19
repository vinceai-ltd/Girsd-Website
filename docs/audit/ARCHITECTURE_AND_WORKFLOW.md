# GIRSD Website Architecture & Workflow

**Canonical Production Origin:** `https://www.globalrsd.co.uk`  
**Approved Checkout Origins (`OFFICIAL_CHECKOUT_ORIGINS`):**
- `https://www.globalrsd.co.uk`
- `https://globalrsd.co.uk`
- `https://academy.globalrsd.co.uk`
- `https://conferences.globalrsd.co.uk`
- `https://membership.globalrsd.co.uk`
- `https://awards.globalrsd.co.uk`
- `https://workshops.globalrsd.co.uk`
- `https://partners.globalrsd.co.uk`

```mermaid
flowchart TD
  U["Visitor / Scholar / Delegate"] --> CF["Cloudflare DNS & HTTPS"]
  CF --> MW["Next.js Middleware (src/middleware.ts)"]

  MW -->|"www / apex globalrsd.co.uk"| HUB["Main Hub (/)"]
  MW -->|"conferences.globalrsd.co.uk"| CONF["/events/conferences"]
  MW -->|"academy.globalrsd.co.uk"| ACAD["/courses"]
  MW -->|"awards.globalrsd.co.uk"| AWD["/awards"]
  MW -->|"membership.globalrsd.co.uk"| MEM["/membership"]
  MW -->|"workshops.globalrsd.co.uk"| WS["/events/workshops"]
  MW -->|"partners.globalrsd.co.uk"| PART["/partner"]

  HUB -->|"Explore / Enrol / Book"| AUTH_CHK{"Authenticated?"}
  ACAD --> AUTH_CHK
  CONF --> AUTH_CHK
  MEM --> AUTH_CHK
  WS --> AUTH_CHK

  AUTH_CHK -->|"No"| LOGIN["/login or /register (Supabase Auth + Turnstile)"]
  LOGIN -->|"Returns to ?next="| CHK["/checkout (Order Summary & Server Pricing)"]
  AUTH_CHK -->|"Yes"| CHK

  CHK -->|"POST /api/checkout (Bearer JWT)"| AUTH_API{"Supabase JWT Valid?"}
  AUTH_API -->|"No"| ERR401["401 Please log in to complete checkout"]
  AUTH_API -->|"Yes"| PRICE["Server-Side Price & Member Discount Calculation"]
  PRICE --> ORIG{"Origin in OFFICIAL_CHECKOUT_ORIGINS?"}
  ORIG -->|"Yes -> Canonical https://www.globalrsd.co.uk"| STRIPE["Stripe Checkout Session (GBP, No Client Prices)"]
  ORIG -->|"Untrusted Origin / Referer"| ERR403["403 Checkout must be started from the official website"]

  STRIPE -->|"Success Redirect"| CONF_PG["https://www.globalrsd.co.uk/checkout/confirmation"]
  STRIPE -->|"Raw-Body Signature Verified POST /api/stripe/webhook"| DB[("Supabase Postgres (xcncnygcnkeoyfztzptu)")]
  DB -->|"Idempotent Order & Entitlement"| DASH["/dashboard & /dashboard/certificates (RLS auth.uid() = user_id)"]

  AWD -->|"Free Nomination POST /api/awards/nominate"| DB
  DB -->|"Admin Selects Nominee"| AWD_REG["/awards/register -> POST /api/awards/checkout (Origin Validated)"]
  AWD_REG --> STRIPE

  ADM["Super Admin (/admin & /admin/certificates)"] -->|"Issue / Bulk / Revoke / Reissue"| CERT_API["/api/admin/certificates"]
  CERT_API -->|"next_girsd_certificate_ref (service_role) + Token + A4 PDF"| DB
  CERT_API -->|"Private Bucket (public=false)"| STOR[("Supabase Storage: certificates")]
  CERT_API -->|"22 Branded Templates"| EMAIL["Resend Email Delivery"]

  PUB["Public Verifier (/verify, /verify-certificate -> 307 /verify, /verify/[token])"] -->|"QR Scan / Ref Lookup"| VER_API["POST /api/verify-certificate"]
  VER_API -->|"Checks valid / expired / revoked / superseded + Legacy GIRSD-2026-001"| DB
```
