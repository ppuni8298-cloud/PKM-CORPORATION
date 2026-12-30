# PKM CORPORATIONS — Central Admin Security Architecture

**Phase:** 9  
**Live Supabase Project:** `zzbvmblazawsbobakppl`

---

## 1. Server-Side Identity & RBAC

- Every `/admin/*` page calls `requireRole(...)` on the server using verified Supabase SSR sessions (`auth.getUser()`), never trusting cookies alone or `user_metadata`.
- Every `/api/admin/*` route calls `getVerifiedSession()`, returning `401 UNAUTHORIZED` when unauthenticated and `403 FORBIDDEN` when the authenticated user's `customer_profiles.role` lacks the required privilege.
- Role values strictly use the existing PostgreSQL `public.app_role` enum:
  `super_admin`, `operations_admin`, `verification_admin`, `security_auditor`, `analytics_viewer`, `division_manager`, `customer`.

## 2. Privilege Escalation & Lockout Controls

- **Role & Permission Changes:** Strictly restricted to `super_admin` in `PATCH /api/admin/users/[id]`.
- **Self-Lockout Guard:** `super_admin` accounts cannot demote or deactivate themselves.
- **Division Manager Isolation:**
  - Setting role to `division_manager` requires a valid `assignedDivisionId`.
  - Non-`division_manager` role updates automatically clear `assigned_division_id`.
  - `division_manager` receives `403` on `/api/admin/users`, `/api/admin/divisions`, `/api/admin/settings`, `/api/admin/audit-logs`, `/api/admin/catalogue`, and `/api/admin/reports`.
  - `/api/admin/overview` scopes `division_manager` queries strictly to their `assignedDivisionId` (`scope: "assigned-division"`).

## 3. Karnataka RERA & Catalogue Governance

- New real-estate listings inserted via `POST /api/admin/catalogue` always initialize with `listing_status: "draft"` and `verification_status: "unverified"`.
- Only `verification_admin` or `super_admin` may update `verificationStatus`.
- Attempting to publish a property (`listingStatus: "active"`) while `verification_status !== "verified"` fails closed with `400 VERIFICATION_REQUIRED`.
- Official PKM divisions cannot be deleted via API or UI, preserving referential integrity across enquiries, catalogues, and audit records.

## 4. Immutable Audit Trail

- Privileged mutations (`division_updated`, `user_permissions_updated`, `service_created`, `service_status_updated`, `product_created`, `product_status_updated`, `property_created`, `property_status_updated`, `company_settings_updated`) append entries to `public.system_activity_logs` via `writeActivityLog`.
- `/api/admin/audit-logs` implements `GET` only (`PATCH` and `DELETE` return `405 Method Not Allowed`).

## 5. Key Separation, Privacy & Exports

- `createSupabaseAdminClient()` is strictly server-only and never imported by client components (`CLIENT_SECRET_LEAK_HITS=0`).
- `/api/admin/reports/export` omits all customer PII (`email`, `phone`, `full_name`) and neutralizes spreadsheet formula injection (`=`, `+`, `-`, `@`, `\t`, `\r` prefixed with `'`).
- Company settings (`PATCH /api/admin/settings`) are `super_admin`-only and preserve `enquiry_mode = "direct_quotation"` (zero online payments).
- Existing Phase 5–8 RLS policies remain intact and unweakened.
