-- ============================================================================
-- PKM CORPORATIONS — COMPLETE SUPABASE SETUP SCRIPT
-- ONE BRAND. MULTIPLE SOLUTIONS.
-- ============================================================================
-- Consolidated, security-reviewed SQL script for Supabase SQL Editor.
-- Execution order:
--   1. Initial Schema      (supabase/migrations/20261229000100_initial_schema.sql)
--   2. RLS Security        (supabase/migrations/20261229000200_rls_security.sql)
--   3. Storage Buckets     (supabase/migrations/20261229000300_storage_buckets.sql)
--   4. Seed Data           (supabase/seed.sql)
--
-- Notes:
--   - Wrapped in a single transaction (BEGIN; ... COMMIT;) for atomicity.
--   - Designed to be safe to re-run (IF NOT EXISTS / OR REPLACE / DROP POLICY IF EXISTS / ON CONFLICT).
--   - Contains NO API keys, passwords, service-role secrets, or payment tables.
--   - Contains NO destructive DROP TABLE or TRUNCATE statements.
--   - Strictly preserves all 5 official divisions including PKM Fashion & Wholesale.
-- ============================================================================

BEGIN;

-- ============================================================================
-- SECTION 1 OF 4: INITIAL SCHEMA
-- Source: supabase/migrations/20261229000100_initial_schema.sql
-- ============================================================================

-- =============================================================================
-- PKM CORPORATIONS — Migration 0001: Initial Normalized Database Schema
-- =============================================================================
-- Strict Business Rule:
--   NO payment, Razorpay, Stripe, UPI, card, checkout, shopping cart, or
--   transaction tables exist anywhere in this schema.
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- -----------------------------------------------------------------------------
-- 1. Enumerated Types
-- -----------------------------------------------------------------------------
DO $$ BEGIN
  CREATE TYPE public.app_role AS ENUM (
    'super_admin',
    'operations_admin',
    'verification_admin',
    'security_auditor',
    'analytics_viewer',
    'division_manager',
    'customer'
  );
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE public.customer_type AS ENUM ('individual', 'business');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE public.listing_status AS ENUM (
    'draft',
    'enquiry_only',
    'illustrative',
    'active',
    'archived'
  );
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE public.verification_status AS ENUM (
    'not_applicable',
    'unverified',
    'pending_verification',
    'verified',
    'rejected'
  );
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE public.enquiry_status AS ENUM (
    'new',
    'reviewing',
    'responded',
    'quoted',
    'closed',
    'spam',
    'archived'
  );
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE public.enquiry_intent AS ENUM (
    'quotation',
    'consultation',
    'event_planning',
    'custom_menu',
    'buy',
    'rent',
    'lease',
    'retail',
    'wholesale',
    'bulk'
  );
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE public.property_transaction_type AS ENUM ('buy', 'rent', 'lease');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE public.fashion_collection AS ENUM ('men', 'women', 'unisex');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE public.dietary_label AS ENUM ('veg', 'non_veg', 'customizable');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- -----------------------------------------------------------------------------
-- 2. Utility Functions
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.generate_reference_code(prefix text)
RETURNS text
LANGUAGE plpgsql
SET search_path = public
AS $$
DECLARE
  date_part text := to_char(now() AT TIME ZONE 'UTC', 'YYYYMMDD');
  random_part text := upper(substring(replace(gen_random_uuid()::text, '-', '') FROM 1 FOR 6));
BEGIN
  RETURN upper(prefix) || '-' || date_part || '-' || random_part;
END;
$$;

-- -----------------------------------------------------------------------------
-- 3. Company & Division Configuration
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.company_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  singleton_key text NOT NULL UNIQUE DEFAULT 'pkm_primary',
  company_name text NOT NULL CHECK (char_length(company_name) BETWEEN 2 AND 120),
  tagline text NOT NULL,
  headquarters_location text NOT NULL,
  public_phone text,
  public_email text CHECK (public_email IS NULL OR public_email ~* '^[^@\s]+@[^@\s]+\.[^@\s]{2,}$'),
  public_whatsapp text,
  enquiry_mode text NOT NULL DEFAULT 'direct_quotation'
    CHECK (enquiry_mode IN ('direct_quotation')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.divisions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9-]+$'),
  name text NOT NULL UNIQUE,
  short_name text NOT NULL,
  category_label text NOT NULL,
  description text NOT NULL,
  icon_name text NOT NULL,
  accent_token text NOT NULL,
  sort_order integer NOT NULL DEFAULT 0 CHECK (sort_order >= 0),
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.division_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  division_id uuid NOT NULL UNIQUE REFERENCES public.divisions(id) ON DELETE CASCADE,
  catalogue_route text NOT NULL,
  contact_phone text,
  contact_email text CHECK (contact_email IS NULL OR contact_email ~* '^[^@\s]+@[^@\s]+\.[^@\s]{2,}$'),
  contact_whatsapp text,
  accepts_public_enquiries boolean NOT NULL DEFAULT true,
  requires_verification_badge boolean NOT NULL DEFAULT false,
  compliance_notice text,
  seo_title text,
  seo_description text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- -----------------------------------------------------------------------------
-- 4. Media Metadata (tracks public & private Storage objects safely)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.media_metadata (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  bucket_id text NOT NULL CHECK (bucket_id IN (
    'company-assets',
    'division-assets',
    'catalogue-images',
    'property-images',
    'customer-documents',
    'enquiry-attachments'
  )),
  object_path text NOT NULL,
  original_filename text NOT NULL,
  mime_type text NOT NULL,
  byte_size bigint NOT NULL CHECK (byte_size > 0 AND byte_size <= 10485760),
  alt_text text,
  caption text,
  division_id uuid REFERENCES public.divisions(id) ON DELETE SET NULL,
  is_public boolean NOT NULL DEFAULT false,
  uploaded_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  deleted_at timestamptz,
  UNIQUE (bucket_id, object_path),
  CONSTRAINT public_bucket_consistency CHECK (
    (bucket_id IN ('customer-documents', 'enquiry-attachments') AND is_public = false)
    OR (bucket_id IN ('company-assets', 'division-assets', 'catalogue-images', 'property-images'))
  )
);

-- -----------------------------------------------------------------------------
-- 5. Catalogue & Business Data
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.service_categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  division_id uuid NOT NULL REFERENCES public.divisions(id) ON DELETE CASCADE,
  slug text NOT NULL CHECK (slug ~ '^[a-z0-9-]+$'),
  name text NOT NULL,
  description text,
  sort_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  deleted_at timestamptz,
  UNIQUE (division_id, slug)
);

CREATE TABLE IF NOT EXISTS public.services (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  division_id uuid NOT NULL REFERENCES public.divisions(id) ON DELETE CASCADE,
  category_id uuid REFERENCES public.service_categories(id) ON DELETE SET NULL,
  slug text NOT NULL CHECK (slug ~ '^[a-z0-9-]+$'),
  title text NOT NULL,
  short_description text NOT NULL,
  description text NOT NULL,
  features jsonb NOT NULL DEFAULT '[]'::jsonb,
  deliverables jsonb NOT NULL DEFAULT '[]'::jsonb,
  highlights jsonb NOT NULL DEFAULT '[]'::jsonb,
  suitable_for jsonb NOT NULL DEFAULT '[]'::jsonb,
  approach_steps jsonb NOT NULL DEFAULT '[]'::jsonb,
  default_enquiry_intent public.enquiry_intent NOT NULL DEFAULT 'quotation',
  listing_status public.listing_status NOT NULL DEFAULT 'enquiry_only',
  verification_status public.verification_status NOT NULL DEFAULT 'not_applicable',
  is_illustrative boolean NOT NULL DEFAULT false,
  customisation_note text,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  deleted_at timestamptz,
  UNIQUE (division_id, slug)
);

CREATE TABLE IF NOT EXISTS public.product_categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  division_id uuid NOT NULL REFERENCES public.divisions(id) ON DELETE CASCADE,
  slug text NOT NULL CHECK (slug ~ '^[a-z0-9-]+$'),
  name text NOT NULL,
  description text,
  sort_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  deleted_at timestamptz,
  UNIQUE (division_id, slug)
);

CREATE TABLE IF NOT EXISTS public.products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  division_id uuid NOT NULL REFERENCES public.divisions(id) ON DELETE CASCADE,
  category_id uuid REFERENCES public.product_categories(id) ON DELETE SET NULL,
  slug text NOT NULL CHECK (slug ~ '^[a-z0-9-]+$'),
  title text NOT NULL,
  short_description text NOT NULL,
  description text NOT NULL,
  sku_reference text,
  -- Fashion & Wholesale attributes (nullable when not applicable)
  fashion_collection public.fashion_collection,
  style_group text,
  verified_sizes jsonb,
  verified_colors jsonb,
  fabric_note text,
  wholesale_enquiry_available boolean NOT NULL DEFAULT false,
  retail_enquiry_available boolean NOT NULL DEFAULT false,
  -- Catering menu concept attributes (nullable when not applicable)
  cuisine text,
  dietary public.dietary_label,
  course_type text,
  -- Governance
  default_enquiry_intent public.enquiry_intent NOT NULL DEFAULT 'quotation',
  listing_status public.listing_status NOT NULL DEFAULT 'illustrative',
  verification_status public.verification_status NOT NULL DEFAULT 'not_applicable',
  is_illustrative boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  deleted_at timestamptz,
  UNIQUE (division_id, slug)
);

CREATE TABLE IF NOT EXISTS public.properties (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  division_id uuid NOT NULL REFERENCES public.divisions(id) ON DELETE CASCADE,
  slug text NOT NULL CHECK (slug ~ '^[a-z0-9-]+$'),
  title text NOT NULL,
  property_type text NOT NULL,
  transaction_type public.property_transaction_type NOT NULL,
  location_label text NOT NULL,
  city text NOT NULL DEFAULT 'Bengaluru',
  state text NOT NULL DEFAULT 'Karnataka',
  description text NOT NULL,
  area_value numeric(12, 2) CHECK (area_value IS NULL OR area_value >= 0),
  area_unit text CHECK (area_unit IS NULL OR area_unit IN ('sq. ft.', 'sq. yd.', 'acres')),
  bedrooms integer CHECK (bedrooms IS NULL OR bedrooms >= 0),
  bathrooms integer CHECK (bathrooms IS NULL OR bathrooms >= 0),
  -- Strictly NULL unless verified against owner/legal records
  verified_price_label text,
  rera_registration_number text,
  features jsonb NOT NULL DEFAULT '[]'::jsonb,
  compliance_note text,
  listing_status public.listing_status NOT NULL DEFAULT 'draft',
  verification_status public.verification_status NOT NULL DEFAULT 'unverified',
  verified_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  verified_at timestamptz,
  is_illustrative boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  deleted_at timestamptz,
  UNIQUE (division_id, slug),
  CONSTRAINT active_property_requires_verification CHECK (
    listing_status <> 'active' OR verification_status = 'verified'
  )
);

CREATE TABLE IF NOT EXISTS public.property_media (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id uuid NOT NULL REFERENCES public.properties(id) ON DELETE CASCADE,
  media_id uuid NOT NULL REFERENCES public.media_metadata(id) ON DELETE CASCADE,
  sort_order integer NOT NULL DEFAULT 0,
  is_primary boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (property_id, media_id)
);

CREATE TABLE IF NOT EXISTS public.catalogue_media (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  service_id uuid REFERENCES public.services(id) ON DELETE CASCADE,
  product_id uuid REFERENCES public.products(id) ON DELETE CASCADE,
  media_id uuid NOT NULL REFERENCES public.media_metadata(id) ON DELETE CASCADE,
  sort_order integer NOT NULL DEFAULT 0,
  is_primary boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT catalogue_media_single_target CHECK (
    ((service_id IS NOT NULL)::int + (product_id IS NOT NULL)::int) = 1
  )
);

-- -----------------------------------------------------------------------------
-- 6. Customer Profile Foundation (Auth UI & Flows Deferred to Phase 6)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.customer_profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL DEFAULT 'customer',
  assigned_division_id uuid REFERENCES public.divisions(id) ON DELETE SET NULL,
  customer_type public.customer_type NOT NULL DEFAULT 'individual',
  full_name text NOT NULL CHECK (char_length(full_name) BETWEEN 2 AND 120),
  company_name text,
  phone text,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  deleted_at timestamptz,
  CONSTRAINT division_manager_requires_division CHECK (
    role <> 'division_manager' OR assigned_division_id IS NOT NULL
  )
);

-- -----------------------------------------------------------------------------
-- 7. Enquiries & Quotation Requests (No Payment Data)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.enquiries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reference_code text NOT NULL UNIQUE DEFAULT public.generate_reference_code('PKM-ENQ'),
  customer_profile_id uuid REFERENCES public.customer_profiles(id) ON DELETE SET NULL,
  division_id uuid REFERENCES public.divisions(id) ON DELETE SET NULL,
  customer_type public.customer_type NOT NULL DEFAULT 'individual',
  enquiry_intent public.enquiry_intent NOT NULL DEFAULT 'quotation',
  status public.enquiry_status NOT NULL DEFAULT 'new',
  full_name text NOT NULL CHECK (char_length(full_name) BETWEEN 2 AND 120),
  email text NOT NULL CHECK (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]{2,}$'),
  phone text,
  requirements text,
  budget_range text,
  message text NOT NULL CHECK (char_length(message) BETWEEN 15 AND 2000),
  source_path text,
  attachment_media_id uuid REFERENCES public.media_metadata(id) ON DELETE SET NULL,
  honeypot_triggered boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  deleted_at timestamptz
);

CREATE TABLE IF NOT EXISTS public.enquiry_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  enquiry_id uuid NOT NULL REFERENCES public.enquiries(id) ON DELETE CASCADE,
  service_id uuid REFERENCES public.services(id) ON DELETE SET NULL,
  product_id uuid REFERENCES public.products(id) ON DELETE SET NULL,
  property_id uuid REFERENCES public.properties(id) ON DELETE SET NULL,
  item_title_snapshot text NOT NULL,
  item_slug_snapshot text,
  quantity_note text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.quotation_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reference_code text NOT NULL UNIQUE DEFAULT public.generate_reference_code('PKM-QTN'),
  enquiry_id uuid REFERENCES public.enquiries(id) ON DELETE SET NULL,
  customer_profile_id uuid REFERENCES public.customer_profiles(id) ON DELETE SET NULL,
  division_id uuid REFERENCES public.divisions(id) ON DELETE SET NULL,
  customer_type public.customer_type NOT NULL DEFAULT 'individual',
  enquiry_intent public.enquiry_intent NOT NULL DEFAULT 'quotation',
  status public.enquiry_status NOT NULL DEFAULT 'new',
  requested_by_name text NOT NULL CHECK (char_length(requested_by_name) BETWEEN 2 AND 120),
  requested_by_email text NOT NULL CHECK (requested_by_email ~* '^[^@\s]+@[^@\s]+\.[^@\s]{2,}$'),
  requested_by_phone text,
  requirements text,
  budget_range text,
  notes text NOT NULL CHECK (char_length(notes) BETWEEN 15 AND 2000),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  deleted_at timestamptz
);

CREATE TABLE IF NOT EXISTS public.quotation_request_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  quotation_request_id uuid NOT NULL REFERENCES public.quotation_requests(id) ON DELETE CASCADE,
  service_id uuid REFERENCES public.services(id) ON DELETE SET NULL,
  product_id uuid REFERENCES public.products(id) ON DELETE SET NULL,
  property_id uuid REFERENCES public.properties(id) ON DELETE SET NULL,
  item_title_snapshot text NOT NULL,
  item_slug_snapshot text,
  quantity_note text,
  specifications jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- -----------------------------------------------------------------------------
-- 8. System Activity Logs (Append-Only Audit Trail)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.system_activity_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  actor_role public.app_role,
  division_id uuid REFERENCES public.divisions(id) ON DELETE SET NULL,
  action text NOT NULL,
  entity_type text NOT NULL,
  entity_id uuid,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- -----------------------------------------------------------------------------
-- 9. Triggers (updated_at & role-escalation prevention)
-- -----------------------------------------------------------------------------
DO $$
DECLARE
  tbl text;
BEGIN
  FOREACH tbl IN ARRAY ARRAY[
    'company_settings',
    'divisions',
    'division_settings',
    'media_metadata',
    'service_categories',
    'services',
    'product_categories',
    'products',
    'properties',
    'customer_profiles',
    'enquiries',
    'quotation_requests'
  ] LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS trg_%I_updated_at ON public.%I;', tbl, tbl);
    EXECUTE format(
      'CREATE TRIGGER trg_%I_updated_at BEFORE UPDATE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();',
      tbl,
      tbl
    );
  END LOOP;
END $$;

CREATE OR REPLACE FUNCTION public.guard_customer_profile_privileges()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
DECLARE
  caller_role public.app_role;
BEGIN
  -- Allow trusted server-side service role calls or direct SQL Editor admin sessions
  IF auth.role() = 'service_role'
     OR (auth.uid() IS NULL AND auth.role() IS DISTINCT FROM 'anon' AND auth.role() IS DISTINCT FROM 'authenticated') THEN
    RETURN NEW;
  END IF;

  SELECT cp.role INTO caller_role
  FROM public.customer_profiles cp
  WHERE cp.id = auth.uid()
    AND cp.is_active = true
    AND cp.deleted_at IS NULL;

  IF TG_OP = 'INSERT' THEN
    IF NEW.role <> 'customer' OR NEW.assigned_division_id IS NOT NULL OR NEW.is_active = false OR NEW.deleted_at IS NOT NULL THEN
      IF caller_role IS DISTINCT FROM 'super_admin' THEN
        RAISE EXCEPTION 'Unauthorized role, division, or account-state assignment on profile creation.';
      END IF;
    END IF;
  ELSIF TG_OP = 'UPDATE' THEN
    IF (
         NEW.role IS DISTINCT FROM OLD.role
         OR NEW.assigned_division_id IS DISTINCT FROM OLD.assigned_division_id
         OR NEW.is_active IS DISTINCT FROM OLD.is_active
         OR NEW.deleted_at IS DISTINCT FROM OLD.deleted_at
       )
       AND caller_role IS DISTINCT FROM 'super_admin' THEN
      RAISE EXCEPTION 'Unauthorized role escalation, division reassignment, or account-state change.';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.guard_property_verification()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
DECLARE
  caller_role public.app_role;
  is_material_change boolean;
BEGIN
  -- Allow trusted server-side service role or direct SQL Editor admin sessions
  IF auth.role() = 'service_role'
     OR (auth.uid() IS NULL AND auth.role() IS DISTINCT FROM 'anon' AND auth.role() IS DISTINCT FROM 'authenticated') THEN
    RETURN NEW;
  END IF;

  SELECT cp.role INTO caller_role
  FROM public.customer_profiles cp
  WHERE cp.id = auth.uid()
    AND cp.is_active = true
    AND cp.deleted_at IS NULL;

  -- Authorized verifiers (super_admin & verification_admin)
  IF caller_role IN ('super_admin', 'verification_admin') THEN
    IF NEW.verification_status = 'verified'
       AND (TG_OP = 'INSERT' OR OLD.verification_status IS DISTINCT FROM 'verified') THEN
      IF NEW.verified_by IS NULL THEN
        NEW.verified_by = auth.uid();
      END IF;
      IF NEW.verified_at IS NULL THEN
        NEW.verified_at = now();
      END IF;
    END IF;
    RETURN NEW;
  END IF;

  -- Non-verifier callers (including division_manager & operations_admin):
  -- strictly forbidden from setting or modifying verification fields.
  IF TG_OP = 'INSERT' THEN
    IF NEW.verification_status IS DISTINCT FROM 'unverified'
       OR NEW.verified_by IS NOT NULL
       OR NEW.verified_at IS NOT NULL THEN
      RAISE EXCEPTION 'Only verification_admin or super_admin may set verification_status, verified_by, or verified_at.';
    END IF;
    RETURN NEW;
  END IF;

  -- TG_OP = 'UPDATE'
  IF NEW.verification_status IS DISTINCT FROM OLD.verification_status
     OR NEW.verified_by IS DISTINCT FROM OLD.verified_by
     OR NEW.verified_at IS DISTINCT FROM OLD.verified_at THEN
    RAISE EXCEPTION 'Only verification_admin or super_admin may change verification_status, verified_by, or verified_at.';
  END IF;

  -- If an already-verified property has material fields modified by a non-verifier,
  -- automatically invalidate verification and pull active listings back to draft.
  IF OLD.verification_status = 'verified' THEN
    is_material_change := (
      NEW.location_label IS DISTINCT FROM OLD.location_label
      OR NEW.city IS DISTINCT FROM OLD.city
      OR NEW.state IS DISTINCT FROM OLD.state
      OR NEW.property_type IS DISTINCT FROM OLD.property_type
      OR NEW.transaction_type IS DISTINCT FROM OLD.transaction_type
      OR NEW.area_value IS DISTINCT FROM OLD.area_value
      OR NEW.area_unit IS DISTINCT FROM OLD.area_unit
      OR NEW.verified_price_label IS DISTINCT FROM OLD.verified_price_label
      OR NEW.rera_registration_number IS DISTINCT FROM OLD.rera_registration_number
    );

    IF is_material_change THEN
      NEW.verification_status := 'pending_verification';
      NEW.verified_by := NULL;
      NEW.verified_at := NULL;

      -- Keep active_property_requires_verification CHECK constraint satisfied
      -- and immediately remove un-reverified listing from public view.
      IF NEW.listing_status = 'active' THEN
        NEW.listing_status := 'draft';
      END IF;
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_guard_profile_privileges ON public.customer_profiles;
CREATE TRIGGER trg_guard_profile_privileges
  BEFORE INSERT OR UPDATE ON public.customer_profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.guard_customer_profile_privileges();

DROP TRIGGER IF EXISTS trg_guard_property_verification ON public.properties;
CREATE TRIGGER trg_guard_property_verification
  BEFORE INSERT OR UPDATE ON public.properties
  FOR EACH ROW
  EXECUTE FUNCTION public.guard_property_verification();

-- -----------------------------------------------------------------------------
-- 10. Performance & Lookup Indexes
-- -----------------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_divisions_slug ON public.divisions(slug) WHERE is_active = true;
CREATE INDEX IF NOT EXISTS idx_service_categories_division ON public.service_categories(division_id) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_services_division_status ON public.services(division_id, listing_status) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_services_category ON public.services(category_id) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_product_categories_division ON public.product_categories(division_id) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_products_division_status ON public.products(division_id, listing_status) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_products_collection ON public.products(fashion_collection) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_properties_division_status ON public.properties(division_id, listing_status, verification_status) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_properties_tx_city ON public.properties(transaction_type, city) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_property_media_property ON public.property_media(property_id, sort_order);
CREATE INDEX IF NOT EXISTS idx_catalogue_media_service ON public.catalogue_media(service_id) WHERE service_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_catalogue_media_product ON public.catalogue_media(product_id) WHERE product_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_media_metadata_bucket ON public.media_metadata(bucket_id, division_id) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_customer_profiles_role_div ON public.customer_profiles(role, assigned_division_id) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_enquiries_division_status ON public.enquiries(division_id, status, created_at DESC) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_enquiries_customer ON public.enquiries(customer_profile_id) WHERE customer_profile_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_enquiry_items_enquiry ON public.enquiry_items(enquiry_id);
CREATE INDEX IF NOT EXISTS idx_quotation_requests_div_status ON public.quotation_requests(division_id, status, created_at DESC) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_quotation_items_req ON public.quotation_request_items(quotation_request_id);
CREATE INDEX IF NOT EXISTS idx_activity_logs_created ON public.system_activity_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_activity_logs_division ON public.system_activity_logs(division_id, created_at DESC) WHERE division_id IS NOT NULL;

-- ============================================================================
-- SECTION 2 OF 4: ROW LEVEL SECURITY (RLS) POLICIES
-- Source: supabase/migrations/20261229000200_rls_security.sql
-- ============================================================================

-- =============================================================================
-- PKM CORPORATIONS — Migration 0002: Row Level Security (RLS) Policies
-- =============================================================================
-- Security Posture: FAIL CLOSED (Hardened during SQL Security Audit).
-- Roles supported for Phase 6 authentication:
--   super_admin, operations_admin, verification_admin, security_auditor,
--   analytics_viewer, division_manager, customer
--
-- Key Guarantees:
--   - Anonymous users CANNOT read customer_profiles, enquiries, quotations,
--     private media_metadata, unverified properties, or system_activity_logs.
--   - Direct anonymous INSERT to enquiries / quotation_requests is denied so
--     public submissions pass through validated server-side API routes.
--   - Division managers are strictly isolated to their assigned division
--     across services, products, categories, properties, media,
--     catalogue_media, enquiries, and quotation_requests.
--   - analytics_viewer does NOT receive raw customer PII table access.
--   - verification_admin can read & update properties for verification
--     without unrestricted create/delete privileges.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. Secure Authorization Helper Functions
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.current_app_role()
RETURNS public.app_role
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, auth
AS $$
  SELECT cp.role
  FROM public.customer_profiles cp
  WHERE cp.id = auth.uid()
    AND cp.is_active = true
    AND cp.deleted_at IS NULL
  LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.current_division_id()
RETURNS uuid
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, auth
AS $$
  SELECT cp.assigned_division_id
  FROM public.customer_profiles cp
  WHERE cp.id = auth.uid()
    AND cp.is_active = true
    AND cp.deleted_at IS NULL
  LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.current_division_slug()
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, auth
AS $$
  SELECT d.slug
  FROM public.customer_profiles cp
  JOIN public.divisions d ON d.id = cp.assigned_division_id
  WHERE cp.id = auth.uid()
    AND cp.is_active = true
    AND cp.deleted_at IS NULL
    AND d.is_active = true
  LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.has_any_role(allowed public.app_role[])
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, auth
AS $$
  SELECT COALESCE(public.current_app_role() = ANY(allowed), false);
$$;

CREATE OR REPLACE FUNCTION public.can_manage_division(target_division_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, auth
AS $$
  SELECT CASE
    WHEN public.has_any_role(ARRAY['super_admin', 'operations_admin']::public.app_role[]) THEN true
    WHEN public.current_app_role() = 'division_manager'
         AND target_division_id IS NOT NULL
         AND public.current_division_id() = target_division_id THEN true
    ELSE false
  END;
$$;

REVOKE ALL ON FUNCTION public.current_app_role() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.current_division_id() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.current_division_slug() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.has_any_role(public.app_role[]) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.can_manage_division(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.current_app_role() TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.current_division_id() TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.current_division_slug() TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.has_any_role(public.app_role[]) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.can_manage_division(uuid) TO authenticated, service_role;

-- -----------------------------------------------------------------------------
-- 2. Enable RLS on ALL 17 Application Tables
-- -----------------------------------------------------------------------------
ALTER TABLE public.company_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.divisions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.division_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.media_metadata ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.service_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.properties ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.property_media ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.catalogue_media ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customer_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enquiry_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quotation_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quotation_request_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.system_activity_logs ENABLE ROW LEVEL SECURITY;

-- -----------------------------------------------------------------------------
-- 3. Company & Division Configuration Policies
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "public_read_company_settings" ON public.company_settings;
CREATE POLICY "public_read_company_settings"
  ON public.company_settings FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "super_admin_manage_company_settings" ON public.company_settings;
CREATE POLICY "super_admin_manage_company_settings"
  ON public.company_settings FOR ALL TO authenticated
  USING (public.has_any_role(ARRAY['super_admin']::public.app_role[]))
  WITH CHECK (public.has_any_role(ARRAY['super_admin']::public.app_role[]));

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

DROP POLICY IF EXISTS "super_admin_manage_divisions" ON public.divisions;
CREATE POLICY "super_admin_manage_divisions"
  ON public.divisions FOR ALL TO authenticated
  USING (public.has_any_role(ARRAY['super_admin']::public.app_role[]))
  WITH CHECK (public.has_any_role(ARRAY['super_admin']::public.app_role[]));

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

DROP POLICY IF EXISTS "admin_manage_division_settings" ON public.division_settings;
CREATE POLICY "admin_manage_division_settings"
  ON public.division_settings FOR ALL TO authenticated
  USING (public.has_any_role(ARRAY['super_admin', 'operations_admin']::public.app_role[]))
  WITH CHECK (public.has_any_role(ARRAY['super_admin', 'operations_admin']::public.app_role[]));

-- -----------------------------------------------------------------------------
-- 4. Media Metadata Policies (strict division & bucket isolation)
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "public_read_public_media_metadata" ON public.media_metadata;
CREATE POLICY "public_read_public_media_metadata"
  ON public.media_metadata FOR SELECT
  USING (
    deleted_at IS NULL
    AND is_public = true
    AND bucket_id IN ('company-assets', 'division-assets', 'catalogue-images', 'property-images')
  );

DROP POLICY IF EXISTS "staff_read_media_metadata" ON public.media_metadata;
CREATE POLICY "staff_read_media_metadata"
  ON public.media_metadata FOR SELECT TO authenticated
  USING (
    deleted_at IS NULL
    AND (
      uploaded_by = auth.uid()
      OR public.can_manage_division(division_id)
      OR public.has_any_role(ARRAY['verification_admin', 'security_auditor']::public.app_role[])
    )
  );

DROP POLICY IF EXISTS "staff_manage_media_metadata" ON public.media_metadata;
CREATE POLICY "staff_manage_media_metadata"
  ON public.media_metadata FOR ALL TO authenticated
  USING (
    public.has_any_role(ARRAY['super_admin', 'operations_admin']::public.app_role[])
    OR (
      public.current_app_role() = 'division_manager'
      AND division_id = public.current_division_id()
      AND bucket_id IN ('division-assets', 'catalogue-images', 'property-images')
    )
  )
  WITH CHECK (
    public.has_any_role(ARRAY['super_admin', 'operations_admin']::public.app_role[])
    OR (
      public.current_app_role() = 'division_manager'
      AND division_id = public.current_division_id()
      AND bucket_id IN ('division-assets', 'catalogue-images', 'property-images')
    )
  );

-- -----------------------------------------------------------------------------
-- 5. Catalogue & Property Policies (strict cross-division FK verification)
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "public_read_service_categories" ON public.service_categories;
CREATE POLICY "public_read_service_categories"
  ON public.service_categories FOR SELECT
  USING (deleted_at IS NULL AND is_active = true);

DROP POLICY IF EXISTS "staff_manage_service_categories" ON public.service_categories;
CREATE POLICY "staff_manage_service_categories"
  ON public.service_categories FOR ALL TO authenticated
  USING (public.can_manage_division(division_id))
  WITH CHECK (public.can_manage_division(division_id));

DROP POLICY IF EXISTS "public_read_published_services" ON public.services;
CREATE POLICY "public_read_published_services"
  ON public.services FOR SELECT
  USING (
    deleted_at IS NULL
    AND listing_status IN ('enquiry_only', 'active', 'illustrative')
  );

DROP POLICY IF EXISTS "staff_manage_services" ON public.services;
CREATE POLICY "staff_manage_services"
  ON public.services FOR ALL TO authenticated
  USING (public.can_manage_division(division_id))
  WITH CHECK (
    public.can_manage_division(division_id)
    AND (
      category_id IS NULL
      OR EXISTS (
        SELECT 1 FROM public.service_categories sc
        WHERE sc.id = services.category_id
          AND sc.division_id = services.division_id
      )
    )
  );

DROP POLICY IF EXISTS "public_read_product_categories" ON public.product_categories;
CREATE POLICY "public_read_product_categories"
  ON public.product_categories FOR SELECT
  USING (deleted_at IS NULL AND is_active = true);

DROP POLICY IF EXISTS "staff_manage_product_categories" ON public.product_categories;
CREATE POLICY "staff_manage_product_categories"
  ON public.product_categories FOR ALL TO authenticated
  USING (public.can_manage_division(division_id))
  WITH CHECK (public.can_manage_division(division_id));

DROP POLICY IF EXISTS "public_read_published_products" ON public.products;
CREATE POLICY "public_read_published_products"
  ON public.products FOR SELECT
  USING (
    deleted_at IS NULL
    AND listing_status IN ('enquiry_only', 'active', 'illustrative')
  );

DROP POLICY IF EXISTS "staff_manage_products" ON public.products;
CREATE POLICY "staff_manage_products"
  ON public.products FOR ALL TO authenticated
  USING (public.can_manage_division(division_id))
  WITH CHECK (
    public.can_manage_division(division_id)
    AND (
      category_id IS NULL
      OR EXISTS (
        SELECT 1 FROM public.product_categories pc
        WHERE pc.id = products.category_id
          AND pc.division_id = products.division_id
      )
    )
  );

-- Realty: Public sees ONLY verified active listings (never unverified or draft!)
DROP POLICY IF EXISTS "public_read_verified_properties" ON public.properties;
CREATE POLICY "public_read_verified_properties"
  ON public.properties FOR SELECT
  USING (
    deleted_at IS NULL
    AND listing_status = 'active'
    AND verification_status = 'verified'
  );

DROP POLICY IF EXISTS "staff_read_properties" ON public.properties;
CREATE POLICY "staff_read_properties"
  ON public.properties FOR SELECT TO authenticated
  USING (
    deleted_at IS NULL
    AND (
      public.can_manage_division(division_id)
      OR public.has_any_role(ARRAY['verification_admin', 'analytics_viewer', 'security_auditor']::public.app_role[])
    )
  );

DROP POLICY IF EXISTS "staff_manage_properties" ON public.properties;
DROP POLICY IF EXISTS "division_manage_properties_insert" ON public.properties;
CREATE POLICY "division_manage_properties_insert"
  ON public.properties FOR INSERT TO authenticated
  WITH CHECK (public.can_manage_division(division_id));

DROP POLICY IF EXISTS "division_or_verifier_update_properties" ON public.properties;
CREATE POLICY "division_or_verifier_update_properties"
  ON public.properties FOR UPDATE TO authenticated
  USING (
    public.can_manage_division(division_id)
    OR public.has_any_role(ARRAY['verification_admin']::public.app_role[])
  )
  WITH CHECK (
    public.can_manage_division(division_id)
    OR public.has_any_role(ARRAY['verification_admin']::public.app_role[])
  );

DROP POLICY IF EXISTS "admin_or_division_delete_properties" ON public.properties;
CREATE POLICY "admin_or_division_delete_properties"
  ON public.properties FOR DELETE TO authenticated
  USING (public.can_manage_division(division_id));

DROP POLICY IF EXISTS "public_read_verified_property_media" ON public.property_media;
CREATE POLICY "public_read_verified_property_media"
  ON public.property_media FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.properties p
      WHERE p.id = property_media.property_id
        AND p.deleted_at IS NULL
        AND p.listing_status = 'active'
        AND p.verification_status = 'verified'
    )
  );

DROP POLICY IF EXISTS "staff_manage_property_media" ON public.property_media;
CREATE POLICY "staff_manage_property_media"
  ON public.property_media FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.properties p
      WHERE p.id = property_media.property_id
        AND public.can_manage_division(p.division_id)
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.properties p
      JOIN public.media_metadata m ON m.id = property_media.media_id
      WHERE p.id = property_media.property_id
        AND m.deleted_at IS NULL
        AND m.bucket_id = 'property-images'
        AND public.can_manage_division(p.division_id)
        AND (
          public.has_any_role(ARRAY['super_admin', 'operations_admin']::public.app_role[])
          OR m.division_id = p.division_id
        )
    )
  );

DROP POLICY IF EXISTS "public_read_catalogue_media" ON public.catalogue_media;
CREATE POLICY "public_read_catalogue_media"
  ON public.catalogue_media FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.media_metadata m
      WHERE m.id = catalogue_media.media_id
        AND m.deleted_at IS NULL
        AND m.is_public = true
    )
  );

-- Fixed: strict division scoping on BOTH target (service/product) AND media_metadata
DROP POLICY IF EXISTS "staff_manage_catalogue_media" ON public.catalogue_media;
CREATE POLICY "staff_manage_catalogue_media"
  ON public.catalogue_media FOR ALL TO authenticated
  USING (
    (
      service_id IS NOT NULL
      AND EXISTS (
        SELECT 1 FROM public.services s
        WHERE s.id = catalogue_media.service_id
          AND public.can_manage_division(s.division_id)
      )
    )
    OR (
      product_id IS NOT NULL
      AND EXISTS (
        SELECT 1 FROM public.products p
        WHERE p.id = catalogue_media.product_id
          AND public.can_manage_division(p.division_id)
      )
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.media_metadata m
      WHERE m.id = catalogue_media.media_id
        AND m.deleted_at IS NULL
        AND m.bucket_id IN ('division-assets', 'catalogue-images')
        AND (
          public.has_any_role(ARRAY['super_admin', 'operations_admin']::public.app_role[])
          OR (m.division_id IS NOT NULL AND public.can_manage_division(m.division_id))
        )
    )
    AND (
      (
        service_id IS NOT NULL
        AND product_id IS NULL
        AND EXISTS (
          SELECT 1 FROM public.services s
          WHERE s.id = catalogue_media.service_id
            AND public.can_manage_division(s.division_id)
        )
      )
      OR (
        product_id IS NOT NULL
        AND service_id IS NULL
        AND EXISTS (
          SELECT 1 FROM public.products p
          WHERE p.id = catalogue_media.product_id
            AND public.can_manage_division(p.division_id)
        )
      )
    )
  );

-- -----------------------------------------------------------------------------
-- 6. Customer Profiles (No Public Read; Trigger Prevents Role/State Escalation)
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "users_read_own_profile" ON public.customer_profiles;
CREATE POLICY "users_read_own_profile"
  ON public.customer_profiles FOR SELECT TO authenticated
  USING (
    id = auth.uid()
    OR public.has_any_role(ARRAY['super_admin', 'operations_admin', 'security_auditor']::public.app_role[])
  );

DROP POLICY IF EXISTS "users_update_own_non_privileged_profile" ON public.customer_profiles;
CREATE POLICY "users_update_own_non_privileged_profile"
  ON public.customer_profiles FOR UPDATE TO authenticated
  USING (id = auth.uid() OR public.has_any_role(ARRAY['super_admin']::public.app_role[]))
  WITH CHECK (id = auth.uid() OR public.has_any_role(ARRAY['super_admin']::public.app_role[]));

DROP POLICY IF EXISTS "users_insert_own_customer_profile" ON public.customer_profiles;
CREATE POLICY "users_insert_own_customer_profile"
  ON public.customer_profiles FOR INSERT TO authenticated
  WITH CHECK (id = auth.uid() OR public.has_any_role(ARRAY['super_admin']::public.app_role[]));

-- -----------------------------------------------------------------------------
-- 7. Enquiries & Quotations (Private; Strict Division Isolation; No analytics PII)
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "read_enquiries_authorized" ON public.enquiries;
CREATE POLICY "read_enquiries_authorized"
  ON public.enquiries FOR SELECT TO authenticated
  USING (
    deleted_at IS NULL
    AND (
      customer_profile_id = auth.uid()
      OR public.can_manage_division(division_id)
      OR public.has_any_role(ARRAY['security_auditor']::public.app_role[])
    )
  );

DROP POLICY IF EXISTS "manage_enquiries_authorized" ON public.enquiries;
CREATE POLICY "manage_enquiries_authorized"
  ON public.enquiries FOR UPDATE TO authenticated
  USING (public.can_manage_division(division_id))
  WITH CHECK (public.can_manage_division(division_id));

DROP POLICY IF EXISTS "read_enquiry_items_authorized" ON public.enquiry_items;
CREATE POLICY "read_enquiry_items_authorized"
  ON public.enquiry_items FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.enquiries e
      WHERE e.id = enquiry_items.enquiry_id
        AND e.deleted_at IS NULL
        AND (
          e.customer_profile_id = auth.uid()
          OR public.can_manage_division(e.division_id)
          OR public.has_any_role(ARRAY['security_auditor']::public.app_role[])
        )
    )
  );

DROP POLICY IF EXISTS "read_quotation_requests_authorized" ON public.quotation_requests;
CREATE POLICY "read_quotation_requests_authorized"
  ON public.quotation_requests FOR SELECT TO authenticated
  USING (
    deleted_at IS NULL
    AND (
      customer_profile_id = auth.uid()
      OR public.can_manage_division(division_id)
      OR public.has_any_role(ARRAY['security_auditor']::public.app_role[])
    )
  );

DROP POLICY IF EXISTS "manage_quotation_requests_authorized" ON public.quotation_requests;
CREATE POLICY "manage_quotation_requests_authorized"
  ON public.quotation_requests FOR UPDATE TO authenticated
  USING (public.can_manage_division(division_id))
  WITH CHECK (public.can_manage_division(division_id));

DROP POLICY IF EXISTS "read_quotation_request_items_authorized" ON public.quotation_request_items;
CREATE POLICY "read_quotation_request_items_authorized"
  ON public.quotation_request_items FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.quotation_requests q
      WHERE q.id = quotation_request_items.quotation_request_id
        AND q.deleted_at IS NULL
        AND (
          q.customer_profile_id = auth.uid()
          OR public.can_manage_division(q.division_id)
          OR public.has_any_role(ARRAY['security_auditor']::public.app_role[])
        )
    )
  );

-- -----------------------------------------------------------------------------
-- 8. System Activity Logs (Append-Only; Anti-Spoofing Insert Check)
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "auditors_read_activity_logs" ON public.system_activity_logs;
CREATE POLICY "auditors_read_activity_logs"
  ON public.system_activity_logs FOR SELECT TO authenticated
  USING (
    public.has_any_role(ARRAY['super_admin', 'security_auditor']::public.app_role[])
  );

DROP POLICY IF EXISTS "authenticated_insert_activity_logs" ON public.system_activity_logs;
CREATE POLICY "authenticated_insert_activity_logs"
  ON public.system_activity_logs FOR INSERT TO authenticated
  WITH CHECK (
    actor_id = auth.uid()
    AND (actor_role IS NULL OR actor_role = public.current_app_role())
    AND (
      division_id IS NULL
      OR public.can_manage_division(division_id)
      OR public.current_app_role() = 'customer'
    )
  );

-- ============================================================================
-- SECTION 3 OF 4: STORAGE BUCKETS & STORAGE POLICIES
-- Source: supabase/migrations/20261229000300_storage_buckets.sql
-- ============================================================================

-- =============================================================================
-- PKM CORPORATIONS — Migration 0003: Supabase Storage Buckets & Policies
-- =============================================================================
-- Hardened during SQL Security Audit:
--   - Public read ONLY on company-assets, division-assets, catalogue-images,
--     and property-images.
--   - company-assets writes/updates/deletes restricted to super_admin &
--     operations_admin only.
--   - division-assets, catalogue-images, and property-images writes/updates
--     for division_manager are STRICTLY scoped to `<division-slug>/...`.
--   - customer-documents (PRIVATE): scoped to `<auth.uid()>/...` for owner;
--     authorized read for super_admin, verification_admin, security_auditor.
--   - enquiry-attachments (PRIVATE): zero public read; division_manager read
--     STRICTLY scoped to `<division-slug>/...`.
-- =============================================================================

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  (
    'company-assets',
    'company-assets',
    true,
    5242880,
    ARRAY['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml']
  ),
  (
    'division-assets',
    'division-assets',
    true,
    10485760,
    ARRAY['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml', 'video/webm', 'video/mp4']
  ),
  (
    'catalogue-images',
    'catalogue-images',
    true,
    5242880,
    ARRAY['image/png', 'image/jpeg', 'image/webp', 'image/avif']
  ),
  (
    'property-images',
    'property-images',
    true,
    8388608,
    ARRAY['image/png', 'image/jpeg', 'image/webp', 'image/avif']
  ),
  (
    'customer-documents',
    'customer-documents',
    false,
    10485760,
    ARRAY['application/pdf', 'image/png', 'image/jpeg', 'image/webp']
  ),
  (
    'enquiry-attachments',
    'enquiry-attachments',
    false,
    10485760,
    ARRAY[
      'application/pdf',
      'image/png',
      'image/jpeg',
      'image/webp',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ]
  )
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- Public read access ONLY for intentionally public asset buckets
DROP POLICY IF EXISTS "public_read_pkm_public_buckets" ON storage.objects;
CREATE POLICY "public_read_pkm_public_buckets"
  ON storage.objects FOR SELECT
  USING (
    bucket_id IN ('company-assets', 'division-assets', 'catalogue-images', 'property-images')
  );

-- company-assets: super_admin & operations_admin ONLY
DROP POLICY IF EXISTS "admin_manage_company_assets_insert" ON storage.objects;
CREATE POLICY "admin_manage_company_assets_insert"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'company-assets'
    AND public.has_any_role(ARRAY['super_admin', 'operations_admin']::public.app_role[])
  );

DROP POLICY IF EXISTS "admin_manage_company_assets_update" ON storage.objects;
CREATE POLICY "admin_manage_company_assets_update"
  ON storage.objects FOR UPDATE TO authenticated
  USING (
    bucket_id = 'company-assets'
    AND public.has_any_role(ARRAY['super_admin', 'operations_admin']::public.app_role[])
  )
  WITH CHECK (
    bucket_id = 'company-assets'
    AND public.has_any_role(ARRAY['super_admin', 'operations_admin']::public.app_role[])
  );

-- Division-scoped public buckets (division-assets, catalogue-images, property-images)
DROP POLICY IF EXISTS "admin_write_public_buckets" ON storage.objects;
CREATE POLICY "admin_write_public_buckets"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id IN ('division-assets', 'catalogue-images', 'property-images')
    AND (
      public.has_any_role(ARRAY['super_admin', 'operations_admin']::public.app_role[])
      OR (
        public.current_app_role() = 'division_manager'
        AND (storage.foldername(name))[1] = public.current_division_slug()
      )
    )
  );

DROP POLICY IF EXISTS "admin_update_public_buckets" ON storage.objects;
CREATE POLICY "admin_update_public_buckets"
  ON storage.objects FOR UPDATE TO authenticated
  USING (
    bucket_id IN ('division-assets', 'catalogue-images', 'property-images')
    AND (
      public.has_any_role(ARRAY['super_admin', 'operations_admin']::public.app_role[])
      OR (
        public.current_app_role() = 'division_manager'
        AND (storage.foldername(name))[1] = public.current_division_slug()
      )
    )
  )
  WITH CHECK (
    bucket_id IN ('division-assets', 'catalogue-images', 'property-images')
    AND (
      public.has_any_role(ARRAY['super_admin', 'operations_admin']::public.app_role[])
      OR (
        public.current_app_role() = 'division_manager'
        AND (storage.foldername(name))[1] = public.current_division_slug()
      )
    )
  );

DROP POLICY IF EXISTS "admin_delete_public_buckets" ON storage.objects;
CREATE POLICY "admin_delete_public_buckets"
  ON storage.objects FOR DELETE TO authenticated
  USING (
    bucket_id IN ('company-assets', 'division-assets', 'catalogue-images', 'property-images')
    AND (
      public.has_any_role(ARRAY['super_admin', 'operations_admin']::public.app_role[])
      OR (
        bucket_id <> 'company-assets'
        AND public.current_app_role() = 'division_manager'
        AND (storage.foldername(name))[1] = public.current_division_slug()
      )
    )
  );

-- Private bucket: customer-documents (scoped to <auth.uid()>/... folder or admin/auditor)
DROP POLICY IF EXISTS "owner_or_admin_read_customer_documents" ON storage.objects;
CREATE POLICY "owner_or_admin_read_customer_documents"
  ON storage.objects FOR SELECT TO authenticated
  USING (
    bucket_id = 'customer-documents'
    AND (
      (storage.foldername(name))[1] = auth.uid()::text
      OR public.has_any_role(ARRAY['super_admin', 'verification_admin', 'security_auditor']::public.app_role[])
    )
  );

DROP POLICY IF EXISTS "owner_upload_customer_documents" ON storage.objects;
CREATE POLICY "owner_upload_customer_documents"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'customer-documents'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

DROP POLICY IF EXISTS "owner_update_customer_documents" ON storage.objects;
CREATE POLICY "owner_update_customer_documents"
  ON storage.objects FOR UPDATE TO authenticated
  USING (
    bucket_id = 'customer-documents'
    AND (storage.foldername(name))[1] = auth.uid()::text
  )
  WITH CHECK (
    bucket_id = 'customer-documents'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

DROP POLICY IF EXISTS "owner_or_super_admin_delete_customer_documents" ON storage.objects;
CREATE POLICY "owner_or_super_admin_delete_customer_documents"
  ON storage.objects FOR DELETE TO authenticated
  USING (
    bucket_id = 'customer-documents'
    AND (
      (storage.foldername(name))[1] = auth.uid()::text
      OR public.has_any_role(ARRAY['super_admin']::public.app_role[])
    )
  );

-- Private bucket: enquiry-attachments (division-isolated staff read; writes via server API)
DROP POLICY IF EXISTS "staff_read_enquiry_attachments" ON storage.objects;
CREATE POLICY "staff_read_enquiry_attachments"
  ON storage.objects FOR SELECT TO authenticated
  USING (
    bucket_id = 'enquiry-attachments'
    AND (
      public.has_any_role(ARRAY['super_admin', 'operations_admin', 'security_auditor']::public.app_role[])
      OR (
        public.current_app_role() = 'division_manager'
        AND (storage.foldername(name))[1] = public.current_division_slug()
      )
    )
  );

DROP POLICY IF EXISTS "admin_delete_enquiry_attachments" ON storage.objects;
CREATE POLICY "admin_delete_enquiry_attachments"
  ON storage.objects FOR DELETE TO authenticated
  USING (
    bucket_id = 'enquiry-attachments'
    AND public.has_any_role(ARRAY['super_admin', 'operations_admin']::public.app_role[])
  );

-- ============================================================================
-- SECTION 4 OF 4: SEED DATA
-- Source: supabase/seed.sql
-- ============================================================================

-- =============================================================================
-- PKM CORPORATIONS — Idempotent Baseline Seed Data
-- =============================================================================
-- Contains ONLY verified official parent company identity and the five
-- official business divisions.
--
-- Strictly NO fake customers, phone numbers, email addresses, property
-- listings, RERA registration numbers, stock counts, prices, or reviews.
-- =============================================================================

INSERT INTO public.company_settings (
  singleton_key,
  company_name,
  tagline,
  headquarters_location,
  enquiry_mode
) VALUES (
  'pkm_primary',
  'PKM CORPORATIONS',
  'ONE BRAND. MULTIPLE SOLUTIONS.',
  'Bengaluru, Karnataka, India',
  'direct_quotation'
)
ON CONFLICT (singleton_key) DO UPDATE SET
  company_name = EXCLUDED.company_name,
  tagline = EXCLUDED.tagline,
  headquarters_location = EXCLUDED.headquarters_location;

INSERT INTO public.divisions (
  slug, name, short_name, category_label, description, icon_name, accent_token, sort_order, is_active
) VALUES
  (
    'technologies',
    'PKM Technologies',
    'Technologies',
    'Website Development & Software Solutions',
    'Enterprise web platforms, custom software engineering, cloud readiness, and digital transformation systems.',
    'cpu',
    'var(--division-tech)',
    1,
    true
  ),
  (
    'events',
    'PKM Events',
    'Events',
    'Event Management',
    'Corporate summits, brand launches, cultural celebrations, and end-to-end production experiences.',
    'sparkles',
    'var(--division-events)',
    2,
    true
  ),
  (
    'catering',
    'PKM Catering',
    'Catering',
    'Catering Services',
    'Refined culinary service for corporate hospitality, grand banquets, institutional dining, and private gatherings.',
    'utensils-crossed',
    'var(--division-catering)',
    3,
    true
  ),
  (
    'realty',
    'PKM Realty',
    'Realty',
    'Real Estate Services',
    'Residential, commercial, and advisory real estate solutions built around transparency and long-term value.',
    'building-2',
    'var(--division-realty)',
    4,
    true
  ),
  (
    'fashion-wholesale',
    'PKM Fashion & Wholesale',
    'Fashion & Wholesale',
    'Apparel, Retail & Wholesale Supply',
    'Curated fashion apparel, tailored corporate wear, and dependable wholesale supply for retailers and businesses.',
    'shirt',
    'var(--division-fashion)',
    5,
    true
  )
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  short_name = EXCLUDED.short_name,
  category_label = EXCLUDED.category_label,
  description = EXCLUDED.description,
  icon_name = EXCLUDED.icon_name,
  accent_token = EXCLUDED.accent_token,
  sort_order = EXCLUDED.sort_order;

INSERT INTO public.division_settings (
  division_id, catalogue_route, accepts_public_enquiries, requires_verification_badge, compliance_notice
)
SELECT
  d.id,
  CASE d.slug
    WHEN 'technologies' THEN '/divisions/technologies/catalogue'
    WHEN 'events' THEN '/divisions/events/catalogue'
    WHEN 'catering' THEN '/divisions/catering/catalogue'
    WHEN 'realty' THEN '/divisions/realty/properties'
    WHEN 'fashion-wholesale' THEN '/divisions/fashion-wholesale/catalogue'
  END,
  true,
  (d.slug = 'realty'),
  CASE d.slug
    WHEN 'realty' THEN 'General property enquiries are distinct from verified listings. Independently verify title and applicable Karnataka RERA (K-RERA) registration before any transaction.'
    WHEN 'fashion-wholesale' THEN 'Catalogue and enquiry only. No shopping cart, checkout, or online payment processing.'
    WHEN 'catering' THEN 'Menus, availability, and quotations are confirmed directly during enquiry consultation.'
    WHEN 'technologies' THEN 'All e-commerce builds and services are enquiry-based with no online payment processing.'
    ELSE NULL
  END
FROM public.divisions d
ON CONFLICT (division_id) DO NOTHING;

-- ============================================================================
-- SECTION 5 OF 5: EXPLICIT LEAST-PRIVILEGE TABLE GRANTS
-- Source: supabase/migrations/20261229000400_role_grants.sql
-- ============================================================================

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

COMMIT;

-- Refresh PostgREST schema cache so API routes immediately see all 17 tables & RPCs
NOTIFY pgrst, 'reload schema';

-- ============================================================================
-- END OF PKM CORPORATIONS COMPLETE SETUP SCRIPT
-- ============================================================================
