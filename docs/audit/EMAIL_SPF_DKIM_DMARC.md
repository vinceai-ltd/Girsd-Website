# Email Infrastructure & SPF / DKIM / DMARC Requirements

- **Local Testing**: Verified against local Mailpit (`http://127.0.0.1:54324/api/v1/messages`, HTTP 200) with zero external email delivery.
- **Templates Implemented**: 22 branded GIRSD HTML templates in `src/lib/email-templates.ts`.
- **Proposed Aliases (awaiting DNS/mailbox provisioning)**:
  - `info@globalrsd.co.uk`, `notifications@globalrsd.co.uk`, `conferences@globalrsd.co.uk`, `research@globalrsd.co.uk`, `academy@globalrsd.co.uk`, `certificates@globalrsd.co.uk`, `membership@globalrsd.co.uk`, `awards@globalrsd.co.uk`, `partnerships@globalrsd.co.uk`, `accounts@globalrsd.co.uk`, `support@globalrsd.co.uk`, `privacy@globalrsd.co.uk`.
- **Production DNS Requirements (Do Not Modify Without Approval)**:
  - **SPF**: Ensure `v=spf1` includes Amazon SES / Resend / Microsoft 365 as authorised senders.
  - **DKIM**: Verify `resend._domainkey.globalrsd.co.uk` and SES DKIM CNAMEs remain active in Cloudflare.
  - **DMARC**: Upgrade `_dmarc.globalrsd.co.uk` from `p=none` to `p=quarantine` / `p=reject` after monitoring DMARC reports.
