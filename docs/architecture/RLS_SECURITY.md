# PKM CORPORATIONS — Row Level Security (RLS) Design

**Migration:** `supabase/migrations/20261229000200_rls_security.sql`  
**Posture:** **FAIL CLOSED** — RLS is enabled on **all 17 tables**.

## 1. Helper Functions (`SECURITY DEFINER`, `SET search_path = public, auth`)
- `public.current_app_role()` — reads the authenticated user's active role from `customer_profiles`.
- `public.current_division_id()` — reads the authenticated division manager's assigned division UUID.
- `public.has_any_role(allowed public.app_role[])` — evaluates role membership safely without trusting JWT user metadata or client headers.
- `public.can_manage_division(target_division_id uuid)` — grants access to `super_admin` / `operations_admin` globally, and to `division_manager` **only** when `target_division_id = current_division_id()`.

Execute privileges on these helpers are revoked from `PUBLIC` and granted only to `authenticated` and `service_role`.

## 2. Policy Matrix by Role
| Table Group | `anon` (Public) | `customer` | `division_manager` | `verification_admin` | `analytics_viewer` / `security_auditor` | `super_admin` / `operations_admin` |
|---|---|---|---|---|---|---|
| `company_settings`, `divisions`, `division_settings` | SELECT active/public | SELECT active | SELECT active | SELECT active | SELECT active | Manage (`super_admin` full) |
| `services`, `products`, categories | SELECT published/illustrative | SELECT published | CRUD own division | SELECT | SELECT | CRUD all |
| `properties` & `property_media` | SELECT **`active` + `verified` ONLY** | SELECT verified | CRUD own division | Read & verify | Read-only | CRUD all |
| `media_metadata` | SELECT public buckets only | Own uploads | Own division | Read-only | Auditor read | Full |
| `customer_profiles` | **DENY** | SELECT/UPDATE own (non-privileged fields only) | Own profile | Own profile | Auditor SELECT | Admin SELECT / `super_admin` manage |
| `enquiries` & `enquiry_items` | **DENY** (writes go via validated server API) | SELECT own | Read/Update **own division ONLY** | **DENY** | Read-only | Full |
| `quotation_requests` & items | **DENY** (writes go via validated server API) | SELECT own | Read/Update **own division ONLY** | **DENY** | Read-only | Full |
| `system_activity_logs` | **DENY** | INSERT own actor log only | INSERT own | INSERT own | Auditor SELECT | `super_admin` SELECT (append-only) |

## 3. Anti-Escalation Safeguards
- Users cannot read another user's profile, enquiries, or quotations.
- Division managers cannot query or mutate records belonging to another division.
- `trg_guard_profile_privileges` blocks any non-`super_admin` attempt to alter `role` or `assigned_division_id`.
- Unverified, draft, or rejected `properties` rows can never be exposed publicly; the database enforces `active => verified`.
- Direct anonymous inserts into `enquiries` / `quotation_requests` are disabled so every public submission must pass Zod validation, honeypot spam checks, and server-side error sanitization before persisting via the server-only `service_role` client.

## 4. Phase 6 Dependency Note
Policies scoped to `authenticated` users become fully active once Phase 6 introduces Supabase Auth signup/login, session refresh middleware/proxy, and admin provisioning for `customer_profiles`.
