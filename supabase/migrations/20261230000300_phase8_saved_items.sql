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
