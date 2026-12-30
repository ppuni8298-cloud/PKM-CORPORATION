# PKM CORPORATIONS — Central Admin Dashboard Architecture

**Phase:** 9 (Central Admin Dashboard & Business Control Centre)  
**Brand:** PKM CORPORATIONS (`ONE BRAND. MULTIPLE SOLUTIONS.`)  
**Business Model:** Direct Enquiry & Quotation (No online payments, checkout, or gateways)

---

## 1. Routes & Navigation

All central administration pages reside under `/admin/*` and render dynamically (`export const dynamic = "force-dynamic"`). They share `WorkspaceNav` (`mode="staff"`) and enforce server-side session verification via `requireRole(...)`.

| Route | Component | Allowed Roles | Purpose |
| :--- | :--- | :--- | :--- |
| `/admin` | `AdminOverviewClient` | All `STAFF_ROLES` (scoped for `division_manager`) | Live KPI overview, division activity table/bars, alerts, recent immutable audit events |
| `/admin/divisions` | `AdminDivisionsClient` | `super_admin`, `operations_admin`, `security_auditor`, `analytics_viewer` | Manage all 5 official divisions, activation flags, compliance notices, SEO & enquiry toggles (no delete) |
| `/admin/users` | `AdminUsersClient` | `super_admin`, `operations_admin`, `security_auditor` | Searchable, role-filterable customer & staff directory |
| `/admin/users/[id]` | `AdminUserDetailClient` | `super_admin`, `operations_admin`, `security_auditor` | Profile inspection, recent enquiries, `super_admin`-only role/division/status governance |
| `/admin/enquiries` | `StaffEnquiriesClient` *(Phase 7)* | `STAFF_ROLES` | Cross-division enquiry review (`division_manager` scoped) |
| `/admin/leads`, `/admin/leads/[id]` | `StaffLeadsClient` *(Phase 7)* | `STAFF_ROLES` | Pipeline management & internal notes (activates once Phase 7 SQL runs) |
| `/admin/quotations`, `/admin/quotations/[id]` | `StaffQuotationsClient` *(Phase 7)* | `STAFF_ROLES` | Quotation drafts, approval workflow, PDF export (activates once Phase 7 SQL runs) |
| `/admin/catalogue` | `AdminCatalogueClient` | `super_admin`, `operations_admin`, `verification_admin`, `security_auditor` | Create draft services/products/properties, publish/archive, Karnataka RERA verification gate |
| `/admin/reports` | `AdminReportsClient` | `super_admin`, `operations_admin`, `analytics_viewer`, `security_auditor` | Live division comparisons, status breakdowns, date-range analytics, safe CSV exports |
| `/admin/audit-logs` | `AdminAuditLogsClient` | `super_admin`, `security_auditor` | Read-only immutable chronological audit log with action & date filters |
| `/admin/notifications` | `NotificationsClient` *(Phase 7)* | `STAFF_ROLES` | In-app notifications center (SMTP email not configured) |
| `/admin/settings` | `AdminSettingsClient` | `super_admin`, `operations_admin`, `security_auditor` | Parent company display settings (`super_admin`-only writes; preserves `direct_quotation`) |

---

## 2. API Endpoints

| Endpoint | Methods | Authorization | Notes |
| :--- | :--- | :--- | :--- |
| `/api/admin/overview` | `GET` | `STAFF_ROLES` | Returns real DB metrics only; `null` for migration-pending tables |
| `/api/admin/divisions` | `GET`, `PATCH` | Read: Central (`super_admin`, `operations_admin`, `security_auditor`, `analytics_viewer`); Write: `super_admin`, `operations_admin` | Never deletes divisions; writes `division_updated` audit log |
| `/api/admin/users` | `GET` | `super_admin`, `operations_admin`, `security_auditor` | Merges `customer_profiles` with `auth.admin.listUsers` emails |
| `/api/admin/users/[id]` | `GET`, `PATCH` | Read: Central; Write: **`super_admin` ONLY** | Prevents self-demotion/self-deactivation; requires `assignedDivisionId` for `division_manager` |
| `/api/admin/catalogue` | `GET`, `POST`, `PATCH` | Create/Publish: `super_admin`, `operations_admin`; Verify Property: `super_admin`, `verification_admin` | Properties start `draft` + `unverified`; blocks `active` until `verified` |
| `/api/admin/audit-logs` | `GET` | `super_admin`, `security_auditor` | Strictly read-only (`PATCH`/`DELETE` return `405`) |
| `/api/admin/reports` | `GET` | `super_admin`, `operations_admin`, `analytics_viewer`, `security_auditor` | Date-range (`from`/`to`) live aggregations |
| `/api/admin/reports/export` | `GET` | `super_admin`, `operations_admin`, `analytics_viewer` | RFC-4180 CSV with formula-injection neutralization & zero PII |
| `/api/admin/settings` | `GET`, `PATCH` | Read: Central; Write: **`super_admin` ONLY** | Preserves `enquiry_mode = 'direct_quotation'` |

---

## 3. Data Integrity & Pending Migrations

- **Live Tables Used:** `company_settings`, `divisions`, `division_settings`, `customer_profiles`, `services`, `products`, `properties`, `enquiries`, `system_activity_logs`.
- **Pending Migrations (Handled Gracefully with `—` / `null`):**
  - `supabase/migrations/20261230000200_phase7_leads_quotations.sql` (`leads`, `lead_activities`, `quotations`, `quotation_line_items`, `notifications`)
  - `supabase/migrations/20261230000300_phase8_saved_items.sql` (`customer_saved_items`)
- **UI Components (`components/phase9/`):**
  - `AdminOverviewClient.tsx`
  - `AdminDivisionsClient.tsx`
  - `AdminUsersClient.tsx`
  - `AdminUserDetailClient.tsx`
  - `AdminCatalogueClient.tsx`
  - `AdminAuditLogsClient.tsx`
  - `AdminReportsClient.tsx`
  - `AdminSettingsClient.tsx`
