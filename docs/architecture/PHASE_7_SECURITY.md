# PKM CORPORATIONS — Phase 7 Security & RLS Architecture

## Zero Trust & Role Enforcement
- Every protected route handler calls `getVerifiedSession()` (`supabase.auth.getUser()` + authoritative `customer_profiles.role`).
- Client-supplied `role`, `assigned_division_id`, and calculated quotation totals are never trusted.
- Existing Phase 5 & Phase 6 migrations and RLS policies remain untouched.

## Additive Migration (`20261230000200_phase7_leads_quotations.sql`)
- RLS enabled on all 5 new tables (`leads`, `lead_activities`, `quotations`, `quotation_line_items`, `notifications`).
- Explicit `REVOKE ALL ... FROM anon` on all 5 new tables.
- Initplan-friendly `(select auth.uid())` expressions used across policies.
- `leads` & `lead_activities`: zero customer access.
- `quotations` & `quotation_line_items`: customers see only their own non-draft/non-pending-approval quotations; `internal_notes` stripped in both API JSON and generated PDFs.
- `division_manager`: strictly isolated to `public.current_division_id()` across both RLS and server-side API checks.
- `notifications`: recipient-only read & mark-read; no fabricated email delivery claims (SMTP is not configured).
- Sensitive state changes write append-only entries to `public.system_activity_logs`.
- Zero payment tables, gateways, checkout routes, or bank/UPI collection logic.
