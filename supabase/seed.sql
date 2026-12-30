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
