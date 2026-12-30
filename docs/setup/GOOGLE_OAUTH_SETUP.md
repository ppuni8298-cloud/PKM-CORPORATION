# PKM CORPORATIONS — Role-Based Access Control (RBAC)

## Authoritative Role Enum (`public.app_role`)
Defined in Phase 5 (`20261229000100_initial_schema.sql`) and mirrored in `lib/auth/roles.ts`:

| Role | Scope | Access |
|---|---|---|
| `super_admin` | Parent company | Full administrative control; only role allowed to change `customer_profiles.role` / `assigned_division_id` (plus `service_role`). |
| `operations_admin` | Parent company | Operational management across divisions; cannot assign roles or verify properties. |
| `verification_admin` | Parent company | Property verification authority (`verified` / `rejected`). |
| `security_auditor` | Parent company | Read-only audit trail (`system_activity_logs`) and security visibility. |
| `analytics_viewer` | Parent company | Non-PII analytics visibility only (no raw customer enquiry/quotation PII). |
| `division_manager` | Assigned division only | Strictly isolated to `assigned_division_id` across services, products, properties, media, enquiries, and quotations. Cannot self-verify properties. |
| `customer` | Own records only | Default role for all public email/password and Google OAuth registrations. Accesses `/account` and own profile/records only. |

## Enforcement Layers
1. **Next.js 16 Proxy (`proxy.ts`):** Optimistic redirect for unauthenticated users on `/account`, `/admin`, `/dashboard` → `/login?next=<safePath>`.
2. **Server Components & Route Handlers:** Authoritative checks via `requireAuth()`, `requireRole(allowedRoles)`, and `getVerifiedUser()` (`auth.getUser()`).
   - `/admin` currently serves as a minimal RBAC verification gate (`requireRole(STAFF_ROLES)`), redirecting `customer` accounts to `/account?notice=unauthorized`. Full admin/manager dashboards are deferred to later phases.
3. **PostgreSQL RLS Policies (17/17 tables):** Fail-closed row isolation enforced by `current_app_role()`, `current_division_id()`, `current_division_slug()`, `has_any_role()`, and `can_manage_division()`.
4. **PostgreSQL Triggers:**
   - `trg_guard_profile_privileges` blocks non-`super_admin` role, division, `is_active`, and `deleted_at` escalation.
   - `trg_guard_property_verification` blocks non-verifier property verification tampering and resets verified properties to `pending_verification` + `draft` on material edits.
5. **Least-Privilege SQL Grants:** Zero `anon` privileges on private/PII tables (`customer_profiles`, `enquiries`, `enquiry_items`, `quotation_requests`, `quotation_request_items`, `system_activity_logs`).
