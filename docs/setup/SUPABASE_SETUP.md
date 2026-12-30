# PKM CORPORATIONS — Supabase Setup Guide

## Current Status (Verified 2026-12-29)
- **Supabase API Connectivity:** **REACHABLE** — Auth health (`HTTP 200`), publishable key accepted (`HTTP 200`), Storage API (`HTTP 200`), and PostgREST OpenAPI (`HTTP 200`) all succeeded against the project configured in `.env.local`.
- **Database Schema & Seed:** **NOT YET APPLIED** — live inspection returned `0/17` expected `public.*` tables (`PGRST205` on all 17 tables including `company_settings` and `divisions`), `0` exposed RPCs, and `0/6` storage buckets.
- **Automated DDL Access:** Neither `supabase` CLI, `psql`, `SUPABASE_ACCESS_TOKEN`, `SUPABASE_DB_PASSWORD`, nor `DATABASE_URL` is configured on this host. Supabase REST (`sb_secret_*`) keys cannot execute arbitrary SQL DDL (`CREATE TABLE` / `CREATE POLICY` / `CREATE TRIGGER`).

> **Why SQL Editor can show "Success" while tables remain missing:**
> 1. The script was executed in a **different Supabase project** than the URL configured in `.env.local`.
> 2. Only a **highlighted selection** (e.g., comments, `BEGIN;`, or `COMMIT;`) was executed — Supabase SQL Editor runs only the selected text when highlighted.
> 3. An empty/other query tab was executed instead of the full 1,593-line `supabase/PKM_COMPLETE_SETUP.sql` script.

## Option A — Apply via Supabase CLI (No Manual SQL Copying)
Provide a Personal Access Token (`SUPABASE_ACCESS_TOKEN`) or database password locally (never paste secrets in chat):

```powershell
# 1. Authenticate Supabase CLI
npx supabase login

# 2. Link to your project ref (from NEXT_PUBLIC_SUPABASE_URL)
npx supabase link --project-ref <YOUR_PROJECT_REF>

# 3. Push the three reviewed migrations in order (includes property verification fix)
npx supabase db push

# 4. Seed baseline company_settings, 5 official divisions, and division_settings
npx supabase db execute --file supabase/seed.sql
```

*(Note: After pushing migrations via CLI, `storage.buckets` and `storage.objects` policies are applied automatically from `20261229000300_storage_buckets.sql`.)*

## Option B — Apply via Consolidated SQL in Supabase Dashboard
If not using the CLI:
1. Confirm the active project in **Supabase Dashboard** matches `NEXT_PUBLIC_SUPABASE_URL` in `.env.local`.
2. Open **SQL Editor → New query**.
3. Ensure **no text is highlighted**, paste the entire contents of `supabase/PKM_COMPLETE_SETUP.sql` (includes `BEGIN; ... COMMIT;` and `NOTIFY pgrst, 'reload schema';`), and click **Run**.
4. In a new query tab, verify:
   ```sql
   SELECT
     (SELECT count(*) FROM information_schema.tables WHERE table_schema = 'public' AND table_type = 'BASE TABLE') AS public_tables,
     (SELECT count(*) FROM pg_tables WHERE schemaname = 'public' AND rowsecurity = true) AS rls_enabled_tables,
     (SELECT count(*) FROM public.divisions) AS divisions_count,
     (SELECT count(*) FROM storage.buckets WHERE id IN (
       'company-assets', 'division-assets', 'catalogue-images',
       'property-images', 'customer-documents', 'enquiry-attachments'
     )) AS storage_buckets,
     (SELECT count(*) FROM storage.buckets WHERE id IN ('customer-documents', 'enquiry-attachments') AND public = false) AS private_buckets_ok;
   ```
   Expected: `public_tables = 17`, `rls_enabled_tables = 17`, `divisions_count = 5`, `storage_buckets = 6`, `private_buckets_ok = 2`.

## Option C — Apply via Official Supabase Antigravity Plugin (MCP)
Install the official Supabase plugin from the Agent Marketplace to grant authenticated MCP access for running migrations and inspecting the live database directly without manual SQL copying or CLI setup.

## Post-Setup Verification
Start the app (`pnpm run dev`) and inspect:
- `GET http://localhost:3000/api/health` -> should return `"status": "healthy"` and `"schemaReady": true`.
- `GET http://localhost:3000/api/catalogue/technologies` -> returns catalogue response.
- Confirm `customer-documents` and `enquiry-attachments` are marked **Private** in **Supabase Studio → Storage**.
- Rotate the previously shared secret key in **Supabase Dashboard → Settings → API Keys** and update `.env.local` locally.
