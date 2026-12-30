-- =============================================================================
-- PKM CORPORATIONS — Phase 6 Migration: Auth Profile Extensions & Auto-Provision
-- =============================================================================
-- Additive, non-destructive migration (does NOT modify any Phase 5 migration).
--
-- Changes:
--   1. Adds nullable profile metadata columns to existing `public.customer_profiles`:
--      - avatar_path   (private Storage path inside `customer-documents`, owned by <id>/)
--      - address_line
--      - city
--      - state
--      - postal_code
--   2. Enforces ownership prefix constraint on `avatar_path` so a user can NEVER
--      reference another user's private avatar object.
--   3. Adds idempotent `auth.users` AFTER INSERT trigger to auto-provision a
--      `customer` profile for email/password AND Google OAuth sign-ups.
--      - Always assigns role = 'customer', assigned_division_id = NULL, is_active = true.
--      - NEVER reads or trusts role / division claims from `raw_user_meta_data`.
--      - Safe against duplicate callbacks/retries via ON CONFLICT (id) DO NOTHING.
-- =============================================================================

-- 1. Extend existing customer_profiles (no duplicate table created)
ALTER TABLE public.customer_profiles
  ADD COLUMN IF NOT EXISTS avatar_path text,
  ADD COLUMN IF NOT EXISTS address_line text,
  ADD COLUMN IF NOT EXISTS city text,
  ADD COLUMN IF NOT EXISTS state text,
  ADD COLUMN IF NOT EXISTS postal_code text;

-- Safe constraint checks (idempotent via DO block)
DO $$ BEGIN
  ALTER TABLE public.customer_profiles
    ADD CONSTRAINT customer_profiles_avatar_owner_prefix CHECK (
      avatar_path IS NULL OR avatar_path LIKE (id::text || '/%')
    );
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  ALTER TABLE public.customer_profiles
    ADD CONSTRAINT customer_profiles_address_length CHECK (
      address_line IS NULL OR char_length(address_line) <= 240
    );
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  ALTER TABLE public.customer_profiles
    ADD CONSTRAINT customer_profiles_postal_code_length CHECK (
      postal_code IS NULL OR char_length(postal_code) <= 20
    );
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- 2. Auto-provision customer profile safely on every new auth.users row
CREATE OR REPLACE FUNCTION public.handle_new_auth_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
DECLARE
  raw_name text;
  safe_name text;
BEGIN
  -- Derive display name safely from standard profile fields only.
  -- NEVER read role, assigned_division_id, or privilege flags from user_metadata.
  raw_name := COALESCE(
    NULLIF(trim(NEW.raw_user_meta_data ->> 'full_name'), ''),
    NULLIF(trim(NEW.raw_user_meta_data ->> 'name'), ''),
    NULLIF(trim(split_part(COALESCE(NEW.email, ''), '@', 1)), ''),
    'PKM Customer'
  );

  -- Enforce existing CHECK constraint: char_length(full_name) BETWEEN 2 AND 120
  safe_name := substring(raw_name FROM 1 FOR 120);
  IF char_length(safe_name) < 2 THEN
    safe_name := 'PKM Customer';
  END IF;

  INSERT INTO public.customer_profiles (
    id,
    role,
    assigned_division_id,
    customer_type,
    full_name,
    is_active
  ) VALUES (
    NEW.id,
    'customer',
    NULL,
    'individual',
    safe_name,
    true
  )
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
END;
$$;

-- Restrict direct invocation of trigger function
REVOKE ALL ON FUNCTION public.handle_new_auth_user() FROM PUBLIC;

DROP TRIGGER IF EXISTS trg_on_auth_user_created ON auth.users;
CREATE TRIGGER trg_on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_auth_user();

NOTIFY pgrst, 'reload schema';
