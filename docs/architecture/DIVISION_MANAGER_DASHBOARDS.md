# PKM CORPORATIONS — Division Manager Dashboards Architecture

**Phase:** 10 (Five Division Manager Dashboards)  
**Brand:** PKM CORPORATIONS (`ONE BRAND. MULTIPLE SOLUTIONS.`)  
**Business Model:** Direct Enquiry & Quotation (Zero online payments, checkout, or gateways)

---

## 1. Five Dedicated Division Workspaces

Each official division has its own isolated App Router route rendered via `DivisionManagerPageShell` + `DivisionManagerWorkspace` with distinct accent badges, focus highlights, workflow labels, and compliance notices:

| Route | Division | Primary Catalogue | Division-Specific Rules |
| :--- | :--- | :--- | :--- |
| `/manager/technologies` | PKM Technologies | `service` | Client & technical enquiries, project leads, scoping tasks |
| `/manager/events` | PKM Events | `service` | Event enquiries, venue/brief requirements, planning checklist |
| `/manager/catering` | PKM Catering | `service` + `product` | Menu/package enquiries, dietary labels, illustrative flags |
| `/manager/realty` | PKM Realty | `property` + `service` | Karnataka RERA verification gate; managers cannot self-verify or publish unverified listings |
| `/manager/fashion-wholesale` | PKM Fashion & Wholesale | `product` | Men's/women's/unisex collections, SKU refs, wholesale & retail enquiries (no cart/checkout) |

Central administrators can open any division workspace directly from `/admin/divisions` ("Open Workspace").

---

## 2. Division-Scoped API Routes (`app/api/manager/[division]/*`)

| Endpoint | Methods | Purpose |
| :--- | :--- | :--- |
| `/api/manager/[division]/overview` | `GET` | Live KPIs (`null` when Phase 7 SQL pending), 6-month real enquiry trend, recent enquiries, recent division audit logs |
| `/api/manager/[division]/staff` | `GET` | Assigned division staff directory with live lead & activity workload (read-only role display) |
| `/api/manager/[division]/catalogue` | `GET`, `POST`, `PATCH` | Division-locked catalogue management enforcing supported kinds and Realty Karnataka RERA gates |
| `/api/manager/[division]/tasks` | `GET` | Honest live-derived operational queue (new/reviewing enquiries, follow-up leads, draft items, unverified properties) |
| `/api/manager/[division]/reports` | `GET` | Date-range filtered enquiry/lead/quotation breakdowns, conversion rate, catalogue activity, staff workload |
| `/api/manager/[division]/reports/export` | `GET` | RFC-4180 CSV downloads (`type=summary|enquiries`) with formula-injection neutralization & zero customer PII |

Reused Phase 7 modules inside each workspace sidebar:
- `StaffEnquiriesClient` (`/api/enquiries`)
- `StaffLeadsClient` (`/api/leads`)
- `StaffQuotationsClient` (`/api/quotations/manage`, `/api/quotations/[id]/pdf`)
- `NotificationsClient` (`/api/notifications`)

---

## 3. UI Architecture (`components/phase10/*`)

- `DivisionManagerPageShell.tsx` — Server Component enforcing `requireDivisionManagerPage(slug)`.
- `DivisionManagerWorkspace.tsx` — Sidebar navigation shell (desktop vertical column, mobile wrapped pills), PKM navy/gold identity + per-division accent pill, dark/light theme support.
- `ManagerOverviewTab.tsx`, `ManagerCatalogueTab.tsx`, `ManagerStaffTab.tsx`, `ManagerTasksTab.tsx`, `ManagerReportsTab.tsx`.
- Configuration: `lib/phase10/divisions.ts`.

---

## 4. Pending Database Migrations (Handled Honestly)

- `supabase/migrations/20261230000200_phase7_leads_quotations.sql` (`leads`, `lead_activities`, `quotations`, `quotation_line_items`, `notifications`)
- `supabase/migrations/20261230000300_phase8_saved_items.sql` (`customer_saved_items`)
- UI displays `—` and migration-pending banners until applied; zero fabricated data is rendered.
