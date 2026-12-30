-- =============================================================================
-- PKM CORPORATIONS — Migration 0004: Explicit Least-Privilege Table Grants
-- =============================================================================
-- Fixes PostgreSQL 42501 ("permission denied for table ...") on Supabase
-- projects where newly created `public` schema tables do not auto-receive
-- grants for `anon`, `authenticated`, or `service_role`.
--
-- Security Model (Least Privilege + RLS Fail-Closed):
--   - `anon` gets SELECT ONLY on public catalogue/config tables (row-level
--     visibility remains strictly filtered by RLS, e.g., active/verified
--     properties only, non-deleted rows, public media only).
--   - `anon` has ZERO grants on customer_profiles, enquiries, enquiry_items,
--     quotation_requests, quotation_request_items, and system_activity_logs.
--   - `authenticated` gets only the verbs required by RLS policies; every row
--     operation remains gated by RLS and privilege/verification guard triggers.
--   - `service_role` gets server-side CRUD solely for trusted server modules
--     (`lib/supabase/admin.ts`) behind Zod validation & honeypot checks.
--   - Does NOT drop tables, truncate data, weaken RLS, or add payment tables.
-- =============================================================================

GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;

-- 1. Intentionally public read-only tables (rows still filtered by RLS)
GRANT SELECT ON TABLE
  public.company_settings,
  public.divisions,
  public.division_settings,
  public.media_metadata,
  public.service_categories,
  public.services,
  public.product_categories,
  public.products,
  public.properties,
  public.property_media,
  public.catalogue_media
TO anon;

-- Explicit zero-access enforcement for anon on private/PII tables
REVOKE ALL ON TABLE
  public.customer_profiles,
  public.enquiries,
  public.enquiry_items,
  public.quotation_requests,
  public.quotation_request_items,
  public.system_activity_logs
FROM anon;

-- 2. Authenticated role (every verb enforced by RLS + guard triggers)
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE
  public.company_settings,
  public.divisions,
  public.division_settings,
  public.media_metadata,
  public.service_categories,
  public.services,
  public.product_categories,
  public.products,
  public.properties,
  public.property_media,
  public.catalogue_media
TO authenticated;

GRANT SELECT, INSERT, UPDATE ON TABLE public.customer_profiles TO authenticated;
GRANT SELECT, UPDATE ON TABLE
  public.enquiries,
  public.quotation_requests
TO authenticated;
GRANT SELECT ON TABLE
  public.enquiry_items,
  public.quotation_request_items
TO authenticated;
GRANT SELECT, INSERT ON TABLE public.system_activity_logs TO authenticated;

-- 3. Trusted server-only service_role (bypasses RLS inside server API routes)
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO service_role;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO service_role;

-- Refresh PostgREST schema & privilege cache immediately
NOTIFY pgrst, 'reload schema';
