# PKM CORPORATIONS — Database & Storage Security Review

**Phase:** 11  
**Live Supabase Project:** `zzbvmblazawsbobakppl`

---

## 1. Live Database State (Verified via REST & Storage APIs)

- **Live Tables (`17/17` Phase 5 & 6 tables present):**
  `company_settings`, `divisions`, `division_settings`, `media_metadata`, `service_categories`, `services`, `product_categories`, `products`, `properties`, `property_media`, `catalogue_media`, `customer_profiles`, `enquiries`, `enquiry_items`, `quotation_requests`, `quotation_request_items`, `system_activity_logs`.
- **Anonymous Private-Table Blocks (Verified Live):**
  - `customer_profiles`: `BLOCKED(42501)`
  - `enquiries`: `BLOCKED(42501)`
  - `quotation_requests`: `BLOCKED(42501)`
  - `system_activity_logs`: `BLOCKED(42501)`
- **Storage Buckets (`6/6` Verified Live):**
  - Public: `company-assets`, `division-assets`, `catalogue-images`, `property-images`
  - Private (`public: false`): `customer-documents`, `enquiry-attachments`
- **Database Check Constraint Verified Live:**
  - `division_manager_requires_division` rejected updating a user to `division_manager` with `assigned_division_id = NULL`.
- **Auth Provider Flags Verified Live:**
  - `EXTERNAL_GOOGLE=false`, `SIGNUP_DISABLED=false`, `MAILER_AUTOCONFIRM=false`.

---

## 2. Pending Migrations Review (NOT Applied — Blocked)

| Migration | Status on Live DB | Exact Blocker |
| :--- | :--- | :--- |
| `20261230000200_phase7_leads_quotations.sql` | **PENDING (5 missing tables: `leads`, `lead_activities`, `quotations`, `quotation_line_items`, `notifications`)** | `HAS_PSQL=false`, `HAS_SUPABASE_CLI=false`, `HAS_DATABASE_URL=false`, `HAS_SUPABASE_ACCESS_TOKEN=false` on this host (REST/Storage API keys only). |
| `20261230000300_phase8_saved_items.sql` | **PENDING (1 missing table: `customer_saved_items`)** | Same blocker — requires authenticated SQL execution in Supabase SQL Editor or linked Supabase CLI. |

### Static Review Summary
- Both migrations are **additive and idempotent** (`CREATE TABLE IF NOT EXISTS`, `ADD COLUMN IF NOT EXISTS`, `CREATE INDEX IF NOT EXISTS`, `DROP POLICY IF EXISTS`, `DO $$ ... EXCEPTION WHEN duplicate_object THEN NULL`).
- Both enable RLS (`ENABLE ROW LEVEL SECURITY`), wrap `auth.uid()` in `(select auth.uid())`, revoke `anon` privileges (`REVOKE ALL ... FROM anon`), and apply least-privilege grants.
- **Hardening applied in Phase 11 (local SQL, pending apply):** Restricted `public.notifications` authenticated update grant to `GRANT UPDATE (is_read, read_at)` so recipients cannot tamper with notification titles, bodies, or event types.
- No destructive `DROP TABLE`, `TRUNCATE`, or payment columns exist.
- **Database was left unchanged.** Apply reviewed SQL via Supabase Dashboard SQL Editor or linked Supabase CLI when ready.
