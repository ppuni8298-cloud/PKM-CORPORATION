# PKM CORPORATIONS — Supabase Preparation Guide

## 1. Phase 1 Status
No production Supabase project, credentials, database tables, auth sessions, or mock backend responses have been created in Phase 1.

The codebase includes a typed, environment-gated integration boundary under `lib/supabase/` ready for future phases:
- `lib/supabase/types.ts` — Reserved empty `Database` schema interface (zero tables in Phase 1; no payment tables ever).
- `lib/supabase/client.ts` — `createSupabaseBrowserClient()` using `@supabase/ssr`. Returns `null` safely when env vars are unset.
- `lib/supabase/server.ts` — `createSupabaseServerClient()` guarded by `import "server-only"` so it can never enter a client bundle.
- `lib/supabase/index.ts` — Safe exports and `getSupabaseConfigurationStatus()` (returns configured boolean and key mode without exposing secret values).

## 2. Environment Variables
See `.env.example`:
- `NEXT_PUBLIC_SUPABASE_URL=` — Supabase project URL
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=` — Preferred modern publishable key (`sb_publishable_...`)
- `NEXT_PUBLIC_SUPABASE_ANON_KEY=` — Legacy anon key fallback supported automatically by `getPublicEnv()`
- `SUPABASE_SERVICE_ROLE_KEY=` — **Server-only** secret; NEVER prefix with `NEXT_PUBLIC_` or read in client code.

## 3. Future Provisioning Checklist (Phase 2+)
1. Create separate Supabase projects for staging/development and production.
2. Copy `.env.example` to `.env.local` locally (ignored by `.gitignore`).
3. Add variables inside Vercel Project Settings -> Environment Variables (never commit secrets).
4. Enable Row Level Security (RLS) on every table before exposing queries via browser clients.
5. Generate real TypeScript types with the Supabase CLI into `lib/supabase/types.ts`.
6. Never create payment, checkout, card, UPI, or gateway transaction tables.
