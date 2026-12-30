# PKM CORPORATIONS — Admin Analytics & Reporting

**Phase:** 9  
**Endpoints:** `GET /api/admin/reports`, `GET /api/admin/reports/export`

---

## 1. Real Data Principle

All dashboard KPIs, charts, and CSV exports compute exclusively from live Supabase PostgreSQL rows:

- When a table exists and is empty, the metric displays `0`.
- When a table does not yet exist due to a pending migration (`leads`, `quotations`), the API returns `null` and the UI displays `—` alongside an honest migration-pending banner.
- No fabricated financial figures, growth rates, testimonials, or dummy charts are ever rendered.

## 2. Implemented Analytics

- **Date-Range Filtering:** Optional `from` and `to` ISO dates filter `enquiries`, `leads`, `quotations`, and `customer_profiles` by `created_at`.
- **Division-Wise Comparison:** Side-by-side enquiry, lead, and quotation counts for all five official divisions (`technologies`, `events`, `catering`, `realty`, `fashion-wholesale`).
- **Status Breakdowns:** Grouped counts for enquiry statuses, lead pipeline stages, and quotation lifecycle statuses.
- **Lead Conversion Rate:** Computed as `round((converted / total) * 1000) / 10` (percentage to 1 decimal place) when Phase 7 tables are live.
- **Customer Growth:** Count of active customer profiles registered within the selected date range.
- **Catalogue Activity:** Live counts for `services`, `products`, `properties`, and `verifiedProperties`.

## 3. Safe CSV Exports

- `GET /api/admin/reports/export?type=divisions` — Division summary (`Division`, `Slug`, `Active`, `Enquiries`, `Leads`, `Quotations`). Pending migration columns output `N/A (migration pending)`.
- `GET /api/admin/reports/export?type=enquiries` — Non-PII enquiry log (`Reference`, `Division`, `Status`, `Customer Type`, `Intent`, `Created At`). Excludes customer names, emails, phones, and messages.
- **Security Controls:** RFC-4180 quoting, spreadsheet formula-injection neutralization, `Content-Disposition: attachment`, and `Cache-Control: private, no-store`.
