-- =============================================================================
-- PKM CORPORATIONS — READY-TO-RUN PENDING MIGRATIONS (PHASE 7 + PHASE 8)
-- =============================================================================
-- Project: zzbvmblazawsbobakppl
-- Paste this ENTIRE file into: Supabase Dashboard -> SQL Editor -> New Query -> Run
-- Safe & idempotent: does NOT modify Phase 5/6 tables or delete any existing data.
-- Includes Phase 11 hardening: column-level UPDATE (is_read, read_at) on notifications.
-- =============================================================================

BEGIN;
-- =============================================================================
-- PKM CORPORATIONS — Phase 7 Migration: Enquiry, Lead & Quotation Management
-- =============================================================================
-- Additive, non-destructive migration (does NOT modify any Phase 5 or Phase 6
-- migration, and does NOT drop/truncate/recreate any existing table).
--
-- Strict Business Rule:
--   Quotations are business documents ONLY — NO payment gateway, checkout,
--   UPI, bank collection, or online transaction columns/tables exist.
--
-- Present this SQL for review before executing against the live database.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. New Enumerated Types (idempotent)
-- -----------------------------------------------------------------------------
DO $$ BEGIN
  CREATE TYPE public.enquiry_category AS ENUM (
    'general',
    'service',
    'product',
    'event',
    'catering',
    'property',
    'wholesale',
    'technical_support',
    'other'
  );
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE public.preferred_contact_method AS ENUM (
    'email',
    'phone',
    'whatsapp'
  );
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE public.lead_status AS ENUM (
    'new',
    'contacted',
    'qualified',
    'follow_up_required',
    'proposal_sent',
    'negotiation',
    'converted',
    'lost',
    'closed'
  );
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE public.lead_priority AS ENUM (
    'low',
    'medium',
    'high',
    'urgent'
  );
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE public.quotation_status AS ENUM (
    'draft',
    'pending_approval',
    'approved',
    'sent',
    'viewed',
    'accepted',
    'rejected',
    'expired',
    'cancelled'
  );
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE public.discount_type AS ENUM (
    'none',
    'fixed',
    'percent'
  );
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- -----------------------------------------------------------------------------
-- 2. Extend existing public.enquiries (additive nullable/defaulted columns)
-- -----------------------------------------------------------------------------
ALTER TABLE public.enquiries
  ADD COLUMN IF NOT EXISTS enquiry_category public.enquiry_category NOT NULL DEFAULT 'general',
  ADD COLUMN IF NOT EXISTS preferred_contact_method public.preferred_contact_method NOT NULL DEFAULT 'email';

CREATE INDEX IF NOT EXISTS idx_enquiries_category ON public.enquiries(enquiry_category) WHERE deleted_at IS NULL;

-- -----------------------------------------------------------------------------
-- 3. Internal Lead Management Tables (NEVER exposed to customers)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.leads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reference_code text NOT NULL UNIQUE DEFAULT public.generate_reference_code('PKM-LEAD'),
  enquiry_id uuid REFERENCES public.enquiries(id) ON DELETE SET NULL,
  division_id uuid REFERENCES public.divisions(id) ON DELETE SET NULL,
  customer_profile_id uuid REFERENCES public.customer_profiles(id) ON DELETE SET NULL,
  customer_name text NOT NULL CHECK (char_length(customer_name) BETWEEN 2 AND 120),
  customer_email text NOT NULL CHECK (customer_email ~* '^[^@\s]+@[^@\s]+\.[^@\s]{2,}$'),
  customer_phone text,
  requested_item text,
  lead_source text NOT NULL DEFAULT 'website_enquiry',
  priority public.lead_priority NOT NULL DEFAULT 'medium',
  status public.lead_status NOT NULL DEFAULT 'new',
  assigned_to uuid REFERENCES public.customer_profiles(id) ON DELETE SET NULL,
  estimated_value numeric(14, 2) CHECK (estimated_value IS NULL OR estimated_value >= 0),
  currency_code text NOT NULL DEFAULT 'INR' CHECK (char_length(currency_code) = 3),
  follow_up_date date,
  internal_summary text,
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  deleted_at timestamptz
);

CREATE TABLE IF NOT EXISTS public.lead_activities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  lead_id uuid NOT NULL REFERENCES public.leads(id) ON DELETE CASCADE,
  actor_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  activity_type text NOT NULL CHECK (activity_type IN (
    'created', 'note', 'status_change', 'assignment', 'follow_up', 'quotation_linked'
  )),
  content text NOT NULL CHECK (char_length(content) BETWEEN 1 AND 2000),
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- -----------------------------------------------------------------------------
-- 4. Quotation Documents & Line Items (Business Documents — No Payments)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.quotations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reference_code text NOT NULL UNIQUE DEFAULT public.generate_reference_code('PKM-QTO'),
  enquiry_id uuid REFERENCES public.enquiries(id) ON DELETE SET NULL,
  lead_id uuid REFERENCES public.leads(id) ON DELETE SET NULL,
  quotation_request_id uuid REFERENCES public.quotation_requests(id) ON DELETE SET NULL,
  division_id uuid REFERENCES public.divisions(id) ON DELETE SET NULL,
  customer_profile_id uuid REFERENCES public.customer_profiles(id) ON DELETE SET NULL,
  customer_name text NOT NULL CHECK (char_length(customer_name) BETWEEN 2 AND 120),
  customer_email text NOT NULL CHECK (customer_email ~* '^[^@\s]+@[^@\s]+\.[^@\s]{2,}$'),
  customer_phone text,
  customer_company text,
  title text NOT NULL CHECK (char_length(title) BETWEEN 3 AND 160),
  status public.quotation_status NOT NULL DEFAULT 'draft',
  currency_code text NOT NULL DEFAULT 'INR' CHECK (char_length(currency_code) = 3),
  discount_type public.discount_type NOT NULL DEFAULT 'none',
  discount_value numeric(14, 2) NOT NULL DEFAULT 0 CHECK (discount_value >= 0),
  tax_rate_percent numeric(5, 2) NOT NULL DEFAULT 0 CHECK (tax_rate_percent >= 0 AND tax_rate_percent <= 100),
  subtotal numeric(14, 2) NOT NULL DEFAULT 0 CHECK (subtotal >= 0),
  discount_amount numeric(14, 2) NOT NULL DEFAULT 0 CHECK (discount_amount >= 0),
  taxable_amount numeric(14, 2) NOT NULL DEFAULT 0 CHECK (taxable_amount >= 0),
  tax_amount numeric(14, 2) NOT NULL DEFAULT 0 CHECK (tax_amount >= 0),
  grand_total numeric(14, 2) NOT NULL DEFAULT 0 CHECK (grand_total >= 0),
  valid_until date,
  terms_and_conditions text,
  customer_notes text,
  internal_notes text,
  customer_response_note text,
  responded_at timestamptz,
  approved_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  approved_at timestamptz,
  sent_at timestamptz,
  viewed_at timestamptz,
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  deleted_at timestamptz
);

CREATE TABLE IF NOT EXISTS public.quotation_line_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  quotation_id uuid NOT NULL REFERENCES public.quotations(id) ON DELETE CASCADE,
  sort_order integer NOT NULL DEFAULT 0,
  description text NOT NULL CHECK (char_length(description) BETWEEN 2 AND 300),
  quantity numeric(12, 2) NOT NULL CHECK (quantity > 0),
  unit text NOT NULL DEFAULT 'unit' CHECK (char_length(unit) BETWEEN 1 AND 40),
  unit_price numeric(14, 2) NOT NULL CHECK (unit_price >= 0),
  line_total numeric(14, 2) NOT NULL CHECK (line_total >= 0),
  created_at timestamptz NOT NULL DEFAULT now()
);

-- -----------------------------------------------------------------------------
-- 5. In-App Notifications Table
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  recipient_user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  division_id uuid REFERENCES public.divisions(id) ON DELETE SET NULL,
  event_type text NOT NULL CHECK (event_type IN (
    'new_enquiry',
    'lead_assigned',
    'follow_up_due',
    'quotation_created',
    'quotation_approved',
    'quotation_sent',
    'quotation_responded'
  )),
  title text NOT NULL CHECK (char_length(title) BETWEEN 2 AND 160),
  body text NOT NULL CHECK (char_length(body) BETWEEN 2 AND 500),
  entity_type text,
  entity_id uuid,
  action_href text,
  is_read boolean NOT NULL DEFAULT false,
  read_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- -----------------------------------------------------------------------------
-- 6. updated_at Triggers (reuses existing public.set_updated_at)
-- -----------------------------------------------------------------------------
DROP TRIGGER IF EXISTS trg_leads_updated_at ON public.leads;
CREATE TRIGGER trg_leads_updated_at
  BEFORE UPDATE ON public.leads
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_quotations_updated_at ON public.quotations;
CREATE TRIGGER trg_quotations_updated_at
  BEFORE UPDATE ON public.quotations
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 7. Indexes
-- -----------------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_leads_division_status ON public.leads(division_id, status, priority, created_at DESC) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_leads_assigned ON public.leads(assigned_to) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_leads_enquiry ON public.leads(enquiry_id) WHERE enquiry_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_lead_activities_lead ON public.lead_activities(lead_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_quotations_division_status ON public.quotations(division_id, status, created_at DESC) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_quotations_customer ON public.quotations(customer_profile_id, created_at DESC) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_quotations_lead ON public.quotations(lead_id) WHERE lead_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_quotation_lines_quotation ON public.quotation_line_items(quotation_id, sort_order);
CREATE INDEX IF NOT EXISTS idx_notifications_recipient ON public.notifications(recipient_user_id, is_read, created_at DESC);

-- -----------------------------------------------------------------------------
-- 8. Row Level Security (FAIL CLOSED)
-- -----------------------------------------------------------------------------
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lead_activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quotations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quotation_line_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- Leads: STRICTLY INTERNAL STAFF (zero customer access)
DROP POLICY IF EXISTS "staff_read_leads" ON public.leads;
CREATE POLICY "staff_read_leads"
  ON public.leads FOR SELECT TO authenticated
  USING (
    deleted_at IS NULL
    AND (
      public.can_manage_division(division_id)
      OR public.has_any_role(ARRAY['security_auditor']::public.app_role[])
    )
  );

DROP POLICY IF EXISTS "staff_insert_leads" ON public.leads;
CREATE POLICY "staff_insert_leads"
  ON public.leads FOR INSERT TO authenticated
  WITH CHECK (public.can_manage_division(division_id));

DROP POLICY IF EXISTS "staff_update_leads" ON public.leads;
CREATE POLICY "staff_update_leads"
  ON public.leads FOR UPDATE TO authenticated
  USING (public.can_manage_division(division_id))
  WITH CHECK (public.can_manage_division(division_id));

DROP POLICY IF EXISTS "admin_delete_leads" ON public.leads;
CREATE POLICY "admin_delete_leads"
  ON public.leads FOR DELETE TO authenticated
  USING (public.has_any_role(ARRAY['super_admin', 'operations_admin']::public.app_role[]));

-- Lead activities: STRICTLY INTERNAL STAFF (internal notes never leak to customers)
DROP POLICY IF EXISTS "staff_read_lead_activities" ON public.lead_activities;
CREATE POLICY "staff_read_lead_activities"
  ON public.lead_activities FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.leads l
      WHERE l.id = lead_activities.lead_id
        AND l.deleted_at IS NULL
        AND (
          public.can_manage_division(l.division_id)
          OR public.has_any_role(ARRAY['security_auditor']::public.app_role[])
        )
    )
  );

DROP POLICY IF EXISTS "staff_insert_lead_activities" ON public.lead_activities;
CREATE POLICY "staff_insert_lead_activities"
  ON public.lead_activities FOR INSERT TO authenticated
  WITH CHECK (
    actor_id = (select auth.uid())
    AND EXISTS (
      SELECT 1 FROM public.leads l
      WHERE l.id = lead_activities.lead_id
        AND l.deleted_at IS NULL
        AND public.can_manage_division(l.division_id)
    )
  );

-- Quotations: Customers see ONLY their own sent/viewed/responded quotations;
-- internal notes MUST be stripped in server API responses for customers.
DROP POLICY IF EXISTS "read_quotations_authorized" ON public.quotations;
CREATE POLICY "read_quotations_authorized"
  ON public.quotations FOR SELECT TO authenticated
  USING (
    deleted_at IS NULL
    AND (
      public.can_manage_division(division_id)
      OR public.has_any_role(ARRAY['security_auditor']::public.app_role[])
      OR (
        customer_profile_id = (select auth.uid())
        AND status IN ('sent', 'viewed', 'accepted', 'rejected', 'expired', 'cancelled')
      )
    )
  );

DROP POLICY IF EXISTS "staff_insert_quotations" ON public.quotations;
CREATE POLICY "staff_insert_quotations"
  ON public.quotations FOR INSERT TO authenticated
  WITH CHECK (public.can_manage_division(division_id));

DROP POLICY IF EXISTS "staff_update_quotations" ON public.quotations;
CREATE POLICY "staff_update_quotations"
  ON public.quotations FOR UPDATE TO authenticated
  USING (public.can_manage_division(division_id))
  WITH CHECK (public.can_manage_division(division_id));

DROP POLICY IF EXISTS "admin_delete_quotations" ON public.quotations;
CREATE POLICY "admin_delete_quotations"
  ON public.quotations FOR DELETE TO authenticated
  USING (public.has_any_role(ARRAY['super_admin', 'operations_admin']::public.app_role[]));

-- Quotation line items inherit parent quotation visibility
DROP POLICY IF EXISTS "read_quotation_lines_authorized" ON public.quotation_line_items;
CREATE POLICY "read_quotation_lines_authorized"
  ON public.quotation_line_items FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.quotations q
      WHERE q.id = quotation_line_items.quotation_id
        AND q.deleted_at IS NULL
        AND (
          public.can_manage_division(q.division_id)
          OR public.has_any_role(ARRAY['security_auditor']::public.app_role[])
          OR (
            q.customer_profile_id = (select auth.uid())
            AND q.status IN ('sent', 'viewed', 'accepted', 'rejected', 'expired', 'cancelled')
          )
        )
    )
  );

DROP POLICY IF EXISTS "staff_manage_quotation_lines" ON public.quotation_line_items;
CREATE POLICY "staff_manage_quotation_lines"
  ON public.quotation_line_items FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.quotations q
      WHERE q.id = quotation_line_items.quotation_id
        AND public.can_manage_division(q.division_id)
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.quotations q
      WHERE q.id = quotation_line_items.quotation_id
        AND public.can_manage_division(q.division_id)
    )
  );

-- Notifications: Recipient-only read & mark-read
DROP POLICY IF EXISTS "recipient_read_notifications" ON public.notifications;
CREATE POLICY "recipient_read_notifications"
  ON public.notifications FOR SELECT TO authenticated
  USING (recipient_user_id = (select auth.uid()));

DROP POLICY IF EXISTS "recipient_update_notifications" ON public.notifications;
CREATE POLICY "recipient_update_notifications"
  ON public.notifications FOR UPDATE TO authenticated
  USING (recipient_user_id = (select auth.uid()))
  WITH CHECK (recipient_user_id = (select auth.uid()));

-- -----------------------------------------------------------------------------
-- 9. Explicit Least-Privilege Grants (ZERO anon access)
-- -----------------------------------------------------------------------------
REVOKE ALL ON TABLE
  public.leads,
  public.lead_activities,
  public.quotations,
  public.quotation_line_items,
  public.notifications
FROM anon;

GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE
  public.leads,
  public.quotations,
  public.quotation_line_items
TO authenticated;

GRANT SELECT, INSERT ON TABLE public.lead_activities TO authenticated;
GRANT SELECT ON TABLE public.notifications TO authenticated;
GRANT UPDATE (is_read, read_at) ON TABLE public.notifications TO authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE
  public.leads,
  public.lead_activities,
  public.quotations,
  public.quotation_line_items,
  public.notifications
TO service_role;

NOTIFY pgrst, 'reload schema';

-- =============================================================================
-- PKM CORPORATIONS — Phase 8 Migration: Customer Saved Items
-- =============================================================================
-- Additive, non-destructive migration (does NOT modify any Phase 5–7 migration).
-- Supports bookmarking services, products, and properties across all five
-- official PKM divisions (`technologies`, `events`, `catering`, `realty`,
-- `fashion-wholesale`).
--
-- Strictly NO payment, cart, or checkout semantics.
-- Present this SQL for review before executing against the live database.
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.customer_saved_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_profile_id uuid NOT NULL REFERENCES public.customer_profiles(id) ON DELETE CASCADE,
  division_slug text NOT NULL CHECK (division_slug IN (
    'technologies',
    'events',
    'catering',
    'realty',
    'fashion-wholesale'
  )),
  item_type text NOT NULL CHECK (item_type IN (
    'service',
    'product',
    'property',
    'menu_item'
  )),
  item_slug text NOT NULL CHECK (item_slug ~ '^[a-z0-9-]+$' AND char_length(item_slug) <= 160),
  item_title text NOT NULL CHECK (char_length(item_title) BETWEEN 2 AND 180),
  item_route text NOT NULL CHECK (item_route LIKE '/divisions/%' AND char_length(item_route) <= 240),
  notes text CHECK (notes IS NULL OR char_length(notes) <= 500),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (customer_profile_id, division_slug, item_type, item_slug)
);

CREATE INDEX IF NOT EXISTS idx_customer_saved_items_owner
  ON public.customer_saved_items(customer_profile_id, created_at DESC);

ALTER TABLE public.customer_saved_items ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "owner_read_saved_items" ON public.customer_saved_items;
CREATE POLICY "owner_read_saved_items"
  ON public.customer_saved_items FOR SELECT TO authenticated
  USING (customer_profile_id = (select auth.uid()));

DROP POLICY IF EXISTS "owner_insert_saved_items" ON public.customer_saved_items;
CREATE POLICY "owner_insert_saved_items"
  ON public.customer_saved_items FOR INSERT TO authenticated
  WITH CHECK (customer_profile_id = (select auth.uid()));

DROP POLICY IF EXISTS "owner_delete_saved_items" ON public.customer_saved_items;
CREATE POLICY "owner_delete_saved_items"
  ON public.customer_saved_items FOR DELETE TO authenticated
  USING (customer_profile_id = (select auth.uid()));

-- Zero anon access; least-privilege authenticated & server-only service_role grants
REVOKE ALL ON TABLE public.customer_saved_items FROM anon;
GRANT SELECT, INSERT, DELETE ON TABLE public.customer_saved_items TO authenticated;
GRANT SELECT, INSERT, DELETE ON TABLE public.customer_saved_items TO service_role;

NOTIFY pgrst, 'reload schema';

COMMIT;

-- Final verification query (confirms all 6 tables exist with RLS enabled):
SELECT tablename, rowsecurity
FROM pg_tables
WHERE schemaname = 'public'
  AND tablename IN ('leads','lead_activities','quotations','quotation_line_items','notifications','customer_saved_items')
ORDER BY tablename;
