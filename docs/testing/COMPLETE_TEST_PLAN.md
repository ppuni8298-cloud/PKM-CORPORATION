# PKM CORPORATIONS — Phase 11 Complete Test Plan

This document catalogs every test category executed in Phase 11, distinguishing live API/unit verification from external-provider or browser-tooling blocks.

| Area | Test Method | Target Coverage |
| :--- | :--- | :--- |
| TypeScript & Linting | `pnpm run typecheck`, `pnpm run lint` | Strict types, React 19 hook rules, zero warnings |
| Production Build | `pnpm run build` | All 75 static routes + dynamic App Router & APIs |
| Pure Unit & Static Checks | `node scratch/phase11-unit.js` | Open-redirect sanitizer, quotation math, CSV neutralization, security headers, rate limits, pending SQL grant, a11y basics, payment & secret scans |
| Live Supabase Schema & Storage | Direct REST/Storage check | 17/17 live tables, 6 buckets visibility, `anon` 42501 blocks, Auth flags |
| 7-Role Authorization Matrix | `node scratch/phase11-e2e.js` | 8 endpoints × 7 roles (`56` matrix checks) + write-boundary checks |
| Realty RERA Compliance | Live API | Manager self-verify blocked (`403`), `verification_admin` verify (`200`), material edit resets to `pending_verification` |
| End-to-End Public & Enquiry Flow | Live HTTP | 18 public/division/catalogue/auth routes (`200`), 5 catalogue APIs (`200`), authenticated `POST /api/enquiries` (`201`), IDOR check, rate-limit `429` |
| External Providers | Config check | Google OAuth (`EXTERNAL_GOOGLE=false` — **BLOCKED**), SMTP (`HAS_SMTP=false` — **BLOCKED**) |
| Pending Migrations Workflows | Live DB check | Leads, quotations, quotation PDF, notifications, saved items (**BLOCKED** pending SQL apply) |
| Browser Visual / Lighthouse / Playwright | Tool check | Unavailable on host (**NOT RUN**) |
