# PKM CORPORATIONS — Division Access & Isolation Security

**Phase:** 10  
**Guard Module:** [lib/phase10/auth.ts](file:///c:/Users/ADMIN/OneDrive/Pictures/Desktop/PKM/lib/phase10/auth.ts)

---

## 1. Defense-in-Depth Isolation Model

1. **Edge Proxy (`proxy.ts`):** `"/manager"` added to `PROTECTED_PREFIXES`; unauthenticated requests redirect immediately to `/login?next=/manager/...`.
2. **Server Component Guard (`requireDivisionManagerPage`):**
   - Calls verified `auth.getUser()` via `requireAuth()`.
   - Customers are redirected to `/account?notice=unauthorized`.
   - Division managers requesting another division are redirected to their own assigned `/manager/<own-slug>?notice=division-restricted`.
3. **API Guard (`authorizeDivisionManager`):**
   - Validates URL slug against the 5 official slugs (`404` on unknown slugs).
   - Resolves `division_id` strictly from `public.divisions` — **never trusts client-supplied `division_id`**.
   - Returns `401` if unauthenticated, `403` for customers, and `403 CROSS_DIVISION_DENIED` when a `division_manager` accesses another division.
   - Central oversight roles (`super_admin`, `operations_admin`, `verification_admin`, `security_auditor`, `analytics_viewer`) retain authorized visibility across all 5 divisions.
4. **Database Check Constraint:** Live PostgreSQL enforces `division_manager_requires_division`, blocking creation of an unassigned `division_manager` row.
5. **Fail-Closed Hardening in Existing APIs:** Updated [app/api/leads/route.ts](file:///c:/Users/ADMIN/OneDrive/Pictures/Desktop/PKM/app/api/leads/route.ts) and [app/api/staff/members/route.ts](file:///c:/Users/ADMIN/OneDrive/Pictures/Desktop/PKM/app/api/staff/members/route.ts) so any `division_manager` lacking `assignedDivisionId` receives `403 FORBIDDEN` instead of falling through.

---

## 2. Karnataka RERA & Catalogue Write Restrictions

- `POST /api/manager/[division]/catalogue`:
  - Rejects unsupported record types per division (`400 INVALID_KIND`, e.g., creating a `property` inside `technologies`).
  - Forces `division_id = auth.ctx.divisionId`.
  - Realty properties always initialize as `listing_status: "draft"` and `verification_status: "unverified"`.
- `PATCH /api/manager/[division]/catalogue`:
  - Queries strictly with `.eq("id", id).eq("division_id", divisionId)` so managers cannot touch another division's records.
  - Blocks `division_manager` from setting `verificationStatus` (`403 FORBIDDEN`).
  - Blocks publishing unverified properties as `active` (`400 VERIFICATION_REQUIRED`).
  - Automatically resets verified properties to `pending_verification` / `draft` on material field changes (`locationLabel`, `reraRegistrationNumber`) by non-verifiers, matching the DB trigger.

---

## 3. Audit Logging & Non-PII Exports

- All division catalogue mutations append entries to `public.system_activity_logs` with `actor_id`, `actor_role`, and `division_id`.
- `/api/manager/[division]/reports/export` enforces division isolation, RFC-4180 quoting, formula-injection neutralization, `Cache-Control: private, no-store`, and excludes all customer PII (`email`, `phone`, `full_name`).
- Client-side secret leak scan confirmed `0` hits.
