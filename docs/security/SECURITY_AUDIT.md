# PKM CORPORATIONS — Phase 11 Security Audit

**Project Root:** `C:\Users\ADMIN\OneDrive\Pictures\Desktop\PKM`  
**Supabase Project:** `zzbvmblazawsbobakppl`

---

## 1. Executive Findings & Remediations Applied

| ID | Severity | Area | Finding | Status |
| :--- | :--- | :--- | :--- | :--- |
| S1 | Medium | HTTP Headers | `next.config.ts` omitted standard security headers. | **FIXED** — Added `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`, `X-DNS-Prefetch-Control: off` (keeping `poweredByHeader: false`). |
| S2 | Medium | Abuse / Rate Limiting | Public `POST` endpoints (`/api/enquiries`, `/api/quotations`, `/api/attachments`) had no per-IP request throttling. | **FIXED** — Added zero-dependency sliding-window limiter (`lib/security/rate-limit.ts`) returning `429` + `Retry-After`. *Note:* Multi-instance production deployments should add Redis/Upstash or WAF throttling. |
| S3 | Medium | DB Grants (Pending SQL) | `20261230000200_phase7_leads_quotations.sql` granted full-row `UPDATE` on `public.notifications` to `authenticated`. | **FIXED (in pending SQL)** — Restricted to column-level `GRANT UPDATE (is_read, read_at) ON TABLE public.notifications TO authenticated`. |
| S4 | Low | PDF Generation | Footer em-dash `"—"` was stripped to whitespace by ASCII `pdfEscape()`. | **FIXED** — Replaced with ASCII `" - "`. |
| S5 | Low | Type Hygiene | `AdminUserDetailClient.tsx` typed `address_line_1` instead of `address_line`. | **FIXED** — Aligned to `address_line`. |
| S6 | Open (Manual) | Secret Hygiene | A Supabase secret key was pasted into chat during Phase 5. | **OPEN — MANUAL ACTION** — Rotate key in Supabase Dashboard → Settings → API Keys and update `.env.local` locally before production launch. |
| S7 | Open (External) | OAuth / SMTP | `EXTERNAL_GOOGLE=false`, `HAS_SMTP=false`, `HAS_SITE_URL=false`. | **BLOCKED BY CONFIGURATION** — Configure Google Cloud OAuth, SMTP, and canonical domain before production launch. |

---

## 2. Verified Controls

- **Authentication & Sessions:** Supabase SSR PKCE flow (`@supabase/ssr`), server verification via `auth.getUser()`, `proxy.ts` protecting `/account`, `/admin`, `/dashboard`, `/manager`, strict open-redirect sanitization (`lib/auth/redirects.ts`).
- **Role Spoofing & Escalation:** `user_metadata.role` ignored; `PATCH /api/account/profile` allowlists editable fields only; DB trigger `trg_guard_profile_privileges` and `division_manager_requires_division` check constraint enforced.
- **Karnataka RERA & Realty Governance:** New properties initialize `draft` + `unverified`; `division_manager` cannot self-verify (`403`) or publish unverified listings (`400`); material edits automatically reset `verified` listings to `pending_verification`.
- **Uploads & Storage:** `customer-documents` & `enquiry-attachments` confirmed **private** (`public: false`); MIME + byte-size allowlists + `buildSafeStoragePath()` traversal protection; short-lived signed URLs (`3600s`).
- **Exports & PDFs:** CSV exports neutralize formula injection (`=`, `+`, `-`, `@`, `\t`, `\r`) and exclude raw customer PII. Quotation PDFs omit `internal_notes` and carry `Cache-Control: private, no-store`.
- **Repository & Bundle Secrets:**
  - `.gitignore` excludes `.env`, `.env.local`, `.env.*.local` while keeping `.env.example` placeholder-only.
  - Source scan: `CLIENT_SECRET_LEAK_HITS=0`.
  - Compiled `.next/static/chunks/` scan: **0 actual secret keys** (1 match of literal prefix `sb_secret_` verified as `@supabase/supabase-js`'s built-in `startsWith("sb_secret_")` browser safety guard, 0 trailing characters).
- **No Payments Rule:** 4 keyword matches across the repository are explicit `"NO payment / Razorpay / Stripe"` comments only. Zero gateways, checkout routes, or payment tables exist.
