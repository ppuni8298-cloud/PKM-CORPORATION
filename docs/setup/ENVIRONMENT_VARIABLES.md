# PKM CORPORATIONS — Environment Variables Reference

Never commit `.env.local` or share secret keys in chat, logs, or screenshots. Only `.env.example` (with blank placeholders) belongs in version control.

## Current Local Configuration Status
- `.env.local` exists locally and is excluded by `.gitignore`.
- `NEXT_PUBLIC_SUPABASE_URL` is configured (matches the active Supabase project).
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` is configured (`sb_publishable_*` format, verified accepted by Auth API `HTTP 200`).
- `SUPABASE_SERVICE_ROLE_KEY` is configured server-side (`sb_secret_*` format, verified accepted by Storage & PostgREST APIs `HTTP 200`).
- **Not configured yet:** `SUPABASE_ACCESS_TOKEN`, `SUPABASE_DB_PASSWORD`, or `DATABASE_URL` (one of these is required for automated CLI/API DDL migrations without using the Dashboard SQL Editor).
- **Security action required:** Rotate the secret key in **Supabase Dashboard → Settings → API Keys** before production use and update `.env.local` locally.

| Variable | Scope | Required | Purpose |
|---|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | Public | For production/SEO | Canonical origin (no trailing slash). Used for `metadataBase` and Open Graph URLs. |
| `NEXT_PUBLIC_SUPABASE_URL` | Public | For live backend | Supabase project HTTPS URL (`https://<ref>.supabase.co`). |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Public | Preferred | Modern Supabase publishable client key (safe with RLS enabled). |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public | Legacy fallback | Supported automatically if `PUBLISHABLE_KEY` is blank. |
| `SUPABASE_SERVICE_ROLE_KEY` | **SERVER-ONLY** | For server enquiry persistence | Privileged key bypassing RLS. **NEVER** prefix with `NEXT_PUBLIC_` or import into client code. |
| `NEXT_PUBLIC_COMPANY_WHATSAPP` | Public | Future | Official business WhatsApp link/number once finalized. |
| `NEXT_PUBLIC_COMPANY_PHONE` | Public | Future | Official public telephone number once finalized. |
| `NEXT_PUBLIC_COMPANY_EMAIL` | Public | Future | Official public corporate email once finalized. |

## Validation Module
`lib/config/env.ts` validates public environment variables with Zod and falls back gracefully to `unconfigured` mode when values are omitted or blank—ensuring local development and static builds always stay healthy.
