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
