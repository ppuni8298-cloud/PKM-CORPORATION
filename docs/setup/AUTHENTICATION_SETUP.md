# PKM CORPORATIONS — Authentication Setup Guide (Phase 6)

## Prerequisites
- Phase 5 Supabase backend live on project `zzbvmblazawsbobakppl` (`17/17` tables, `6/6` buckets, migrations `0001`–`0005` applied).
- `.env.local` configured locally with `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, and server-only `SUPABASE_SERVICE_ROLE_KEY`.

## Step 1 — Apply Phase 6 Additive Migration
Run `supabase/migrations/20261230000100_phase6_auth_profiles.sql` once in **Supabase Dashboard → SQL Editor** (or via `npx supabase db push` if CLI is linked).

This adds:
- Nullable `avatar_path`, `address_line`, `city`, `state`, and `postal_code` columns on `public.customer_profiles`.
- Ownership prefix constraint on `avatar_path`.
- Idempotent `trg_on_auth_user_created` trigger on `auth.users`.

*(Even before this migration runs, email/password auth, verification, recovery, `/account`, and core profile edits work against the existing Phase 5 schema; photo & address fields unlock automatically once applied.)*

## Step 2 — Configure Supabase URL Allowlist
In **Supabase Dashboard → Authentication → URL Configuration**:
- **Site URL:** `http://localhost:3000` *(switch to production HTTPS domain on deployment)*.
- **Redirect URLs:**
  - `http://localhost:3000/auth/callback`
  - `http://localhost:3000/auth/callback**`
  - `http://localhost:3000/reset-password`

## Step 3 — Email Delivery (Recommended Before Production)
Live inspection shows `SMTP_HOST_CONFIGURED: false` (default Supabase built-in mailer, which has strict hourly rate limits and is intended for testing only).
- Before public launch, configure custom SMTP (e.g. Resend, Postmark, or SES) in **Supabase Dashboard → Project Settings → Authentication → SMTP Settings**.
- Confirm **Confirm email** remains **ENABLED** (`MAILER_AUTOCONFIRM: false`).

## Step 4 — Google OAuth (Optional / Pending)
Follow [GOOGLE_OAUTH_SETUP.md](./GOOGLE_OAUTH_SETUP.md) to enable Google sign-in.

## Step 5 — Bootstrapping Your First `super_admin`
Public registrations always receive `role = 'customer'`. To promote your own real account to `super_admin`, run safely in **Supabase SQL Editor** (never expose in public UI):

```sql
UPDATE public.customer_profiles
SET role = 'super_admin', assigned_division_id = NULL
WHERE id = '<YOUR_AUTH_USER_UUID>';
```
