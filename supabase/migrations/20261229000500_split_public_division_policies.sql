-- =============================================================================
-- PKM CORPORATIONS — Migration 0005: Split Public Division SELECT Policies
-- =============================================================================
-- Fixes PostgreSQL 42501 ("permission denied for function has_any_role") when
-- `anon` (publishable key) reads `public.divisions` or `public.division_settings`.
--
-- Keeps `EXECUTE` on all `SECURITY DEFINER` authorization helper functions
-- strictly REVOKED from `PUBLIC` and `anon`, while splitting SELECT policies
-- cleanly between `anon` (active rows only) and `authenticated` (active rows
-- OR authorized admins/managers).
-- =============================================================================

-- public.divisions
DROP POLICY IF EXISTS "public_read_active_divisions" ON public.divisions;
DROP POLICY IF EXISTS "anon_read_active_divisions" ON public.divisions;
CREATE POLICY "anon_read_active_divisions"
  ON public.divisions FOR SELECT TO anon
  USING (is_active = true);

DROP POLICY IF EXISTS "authenticated_read_divisions" ON public.divisions;
CREATE POLICY "authenticated_read_divisions"
  ON public.divisions FOR SELECT TO authenticated
  USING (
    is_active = true
    OR public.has_any_role(ARRAY['super_admin', 'operations_admin']::public.app_role[])
  );

-- public.division_settings
DROP POLICY IF EXISTS "public_read_division_settings" ON public.division_settings;
DROP POLICY IF EXISTS "anon_read_division_settings" ON public.division_settings;
CREATE POLICY "anon_read_division_settings"
  ON public.division_settings FOR SELECT TO anon
  USING (
    EXISTS (
      SELECT 1 FROM public.divisions d
      WHERE d.id = division_settings.division_id AND d.is_active = true
    )
  );

DROP POLICY IF EXISTS "authenticated_read_division_settings" ON public.division_settings;
CREATE POLICY "authenticated_read_division_settings"
  ON public.division_settings FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.divisions d
      WHERE d.id = division_settings.division_id AND d.is_active = true
    )
    OR public.can_manage_division(division_id)
  );

NOTIFY pgrst, 'reload schema';
