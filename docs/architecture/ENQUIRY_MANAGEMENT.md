# PKM CORPORATIONS — Enquiry Management Architecture (Phase 7)

## Overview
Public and authenticated customers can submit enquiries for any of the five PKM divisions (or general corporate enquiries) via the live `ContactSection` form (`POST /api/enquiries`), generating unique `PKM-ENQ-*` reference codes directly in Supabase PostgreSQL.

## Capabilities
- **Categories:** `general`, `service`, `product`, `event`, `catering`, `property`, `wholesale`, `technical_support`, `other`.
- **Preferred contact method:** `email`, `phone`, `whatsapp`.
- **Supporting attachments:** Uploaded privately via `POST /api/attachments` into `enquiry-attachments/<division-slug>/...` (PDF/JPG/PNG/WebP/DOC/DOCX ≤ 10 MB) and registered in `media_metadata`.
- **Spam & abuse protection:** Server-side Zod validation + invisible honeypot (`website`) sink returning benign `PKM-IGNORED`.
- **Authenticated history:** Customers view ONLY their own enquiries at `/account/enquiries` (`GET /api/enquiries` filters strictly by `customer_profile_id = auth.uid()`).
- **Staff triage:** Authorized staff manage status (`new`, `reviewing`, `responded`, `quoted`, `closed`, `spam`, `archived`) at `/admin/enquiries` (`PATCH /api/enquiries/[id]`) and convert enquiries into internal leads.
- **Backwards compatibility:** Until additive migration `20261230000200_phase7_leads_quotations.sql` is applied, `persistEnquiry()` gracefully omits `enquiry_category` and `preferred_contact_method` on `42703` so live enquiry submissions remain operational.
