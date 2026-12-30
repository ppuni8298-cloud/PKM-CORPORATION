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
