# PKM CORPORATIONS — Lead Management Architecture (Phase 7)

## Internal-Only Workspace
Leads (`public.leads`) and activity history (`public.lead_activities`) are **strictly internal staff records**. Customers have **zero** database grants or API access to leads or internal staff notes.

## Status Pipeline
`new` → `contacted` → `qualified` → `follow_up_required` → `proposal_sent` → `negotiation` → `converted` | `lost` | `closed`.

## Priorities
`low`, `medium`, `high`, `urgent`.

## Features (`/admin/leads` & `/admin/leads/[id]`)
- Create leads manually or convert directly from enquiries (`/admin/enquiries`).
- Search and filter by division, status, and priority.
- Assign leads to active authorized staff (`GET /api/staff/members`).
- Track estimated value (INR), follow-up dates, and lead source.
- Log internal notes and automatic audit trail entries (`created`, `note`, `status_change`, `assignment`, `follow_up`, `quotation_linked`).
- Emits in-app notifications (`notifications`) on assignment.
- One-click **Create Quotation from Lead** shortcut passing lead context into `/admin/quotations`.
