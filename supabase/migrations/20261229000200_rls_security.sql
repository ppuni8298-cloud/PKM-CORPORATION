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
