# PKM CORPORATIONS — Database Schema Architecture

**Engine:** Supabase PostgreSQL 15+  
**Migration:** `supabase/migrations/20261229000100_initial_schema.sql`  
**Seed:** `supabase/seed.sql` (company identity + 5 official divisions only; zero fake listings/customers)

> **Strict Business Rule:** Zero payment, Razorpay, Stripe, UPI, card, shopping cart, checkout, or transaction tables exist in this database schema.

## 1. Enumerated Types
- `app_role`: `super_admin`, `operations_admin`, `verification_admin`, `security_auditor`, `analytics_viewer`, `division_manager`, `customer`
- `customer_type`: `individual`, `business`
- `listing_status`: `draft`, `enquiry_only`, `illustrative`, `active`, `archived`
- `verification_status`: `not_applicable`, `unverified`, `pending_verification`, `verified`, `rejected`
- `enquiry_status`: `new`, `reviewing`, `responded`, `quoted`, `closed`, `spam`, `archived`
- `enquiry_intent`: `quotation`, `consultation`, `event_planning`, `custom_menu`, `buy`, `rent`, `lease`, `retail`, `wholesale`, `bulk`
- `property_transaction_type`: `buy`, `rent`, `lease`
- `fashion_collection`: `men`, `women`, `unisex`
- `dietary_label`: `veg`, `non_veg`, `customizable`

## 2. Tables & Relationships (17 Tables)

### Company & Division Configuration
| Table | Purpose | Key Relations |
|---|---|---|
| `company_settings` | Singleton parent configuration (`PKM CORPORATIONS`, tagline, HQ, nullable public contact channels) | Unique `singleton_key` |
| `divisions` | Official 5 divisions (`technologies`, `events`, `catering`, `realty`, `fashion-wholesale`) | Referenced by almost all domain tables |
| `division_settings` | Per-division catalogue route, contact slots, compliance notices, SEO defaults | 1:1 FK -> `divisions(id)` |

### Catalogue & Media
| Table | Purpose | Key Relations |
|---|---|---|
| `media_metadata` | Metadata for public & private Supabase Storage objects (`bucket_id`, `object_path`, MIME, size, `deleted_at`) | Optional FK -> `divisions(id)`, `auth.users(id)` |
| `service_categories` | Service groupings per division | FK -> `divisions(id)` |
| `services` | Tech, Events & Catering services with JSONB `features`, `deliverables`, `highlights`, `suitable_for`, `approach_steps` | FK -> `divisions(id)`, `service_categories(id)` |
| `product_categories` | Product/menu groupings per division | FK -> `divisions(id)` |
| `products` | Fashion & Wholesale apparel + illustrative Catering menu items (zero fake stock/prices) | FK -> `divisions(id)`, `product_categories(id)` |
| `properties` | PKM Realty listings with nullable `verified_price_label` and `rera_registration_number` | FK -> `divisions(id)`; **CHECK:** `active` requires `verified` |
| `property_media` | Ordered gallery join for properties | FK -> `properties(id)`, `media_metadata(id)` |
| `catalogue_media` | Ordered gallery join for either a `service` or a `product` | **CHECK:** exactly one of `service_id` / `product_id` non-null |

### Customer, Enquiries & Audit Foundation
| Table | Purpose | Key Relations |
|---|---|---|
| `customer_profiles` | Schema foundation for Phase 6 Auth (`role`, `assigned_division_id`, `customer_type`) | 1:1 FK -> `auth.users(id)`; trigger prevents role escalation |
| `enquiries` | General & division-specific enquiries with unique `reference_code`, honeypot flag, soft-delete | Optional FK -> `customer_profiles(id)`, `divisions(id)`, `media_metadata(id)` |
| `enquiry_items` | Optional linked service/product/property snapshots attached to an enquiry | FK -> `enquiries(id)` |
| `quotation_requests` | Formal quotation request records linked optionally to an enquiry | Optional FK -> `enquiries(id)`, `customer_profiles(id)`, `divisions(id)` |
| `quotation_request_items` | Line-item snapshots and specifications for quotation requests | FK -> `quotation_requests(id)` |
| `system_activity_logs` | Append-only audit log for sensitive staff operations | Optional FK -> `auth.users(id)`, `divisions(id)` |

## 3. Data Integrity & Triggers
- `public.set_updated_at()` automatically maintains `updated_at` across all 12 mutable tables.
- `public.generate_reference_code(prefix)` generates unique human-readable codes (`PKM-ENQ-YYYYMMDD-XXXXXX`, `PKM-QTN-YYYYMMDD-XXXXXX`).
- `public.guard_customer_profile_privileges()` prevents non-`super_admin` callers from self-assigning privileged roles or reassigning divisions.
- Soft-delete (`deleted_at`) preserves audit history on catalogue, profile, enquiry, and quotation records.
- Partial/composite indexes optimize slug lookups, division + status filtering, and timeline queries.
