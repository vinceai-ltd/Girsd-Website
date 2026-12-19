# Certificate Test Results

- **Unit & Integration Tests**: `tests/certificates.test.mjs` verified all 10 certificate types, `GIRSD-{TYPE}-{YEAR}-{SEQUENCE}` formatting, 32-char random tokens, expiry/revocation/superseded state resolution, accreditation credit gating, and public privacy stripping.
- **Local Supabase DB Tests**: **Blocked / Unexecuted** — Docker/Podman is not installed on this machine (`docker: command not found`).
- **Browser & Build Verification**: Verified via `npm run lint`, `npx tsc --noEmit`, `npm test`, `npm run build`, and Playwright screenshots of `/verify/[token]`, `/dashboard/certificates`, and `/admin/certificates`.
