# PKM CORPORATIONS — Phase 11 Regression Test Results

| Suite | Command / Check | Result | Notes |
| :--- | :--- | :---: | :--- |
| TypeScript Strict Check | `pnpm run typecheck` | **PASS** | Exit code `0` |
| ESLint Check | `pnpm run lint` | **PASS** | Exit code `0` (0 errors, 0 warnings) |
| Production Build | `pnpm run build` | **PASS** | Exit code `0`; `75/75` static pages + all dynamic routes/APIs |
| Unit & Static Security Suite | `node scratch/phase11-unit.js` | **PASS** | `12/12` passed (redirects, quotation math, CSV formula neutralization, headers, rate limit, pending SQL grant, a11y basics, zero payment/secret leaks) |
| Live 7-Role Matrix & E2E | `node scratch/phase11-e2e.js` | **PASS** | `23/23` passed, `0` failed, 100% DB cleanup |
| Phase 9 Admin APIs *(prior phase)* | `phase9-verify.js` | **PASS** | `25/25` passed (`PATCH`/`DELETE` audit logs `405`, CSV no PII, self-lockout blocked) |
| Phase 10 Manager Isolation *(prior phase)* | `phase10-verify.js` | **PASS** | `19/19` passed (cross-division isolation, DB constraint, RERA gates) |
| Source & Bundle Secret Scan | Custom Node scanners | **PASS** | `0` source leaks; `0` actual secrets in `.next/static/chunks/` (1 prefix check literal in `@supabase/supabase-js`) |
| Payment Feature Scan | Custom Node scanner | **PASS** | `0` payment gateways/checkout/tables (4 explicit `"NO payment"` comments) |
| Browser Visual QA / Playwright | Unavailable | **NOT RUN** | Requires browser tooling |

## Phase 8 Saved-Items Upsert Compatibility Fix

- **File Modified:** `app/api/account/saved/route.ts` (added `ignoreDuplicates: true` preserving `onConflict: "customer_profile_id,division_slug,item_type,item_slug"`, switched `.single()` to `.maybeSingle()`, and added owner-scoped fallback lookup returning `200` with `{ item: existing, alreadySaved: true }` when skipped as a duplicate).
- **SQL Migrations:** Unchanged — zero `UPDATE` grants or `UPDATE` RLS policies added; live Supabase confirmed `customer_saved_items=NOT_APPLIED(PGRST205)`.
- **Checks Executed:**
  - `pnpm run typecheck`: **PASS** (exit `0`)
  - `pnpm run lint`: **PASS** (exit `0`)
  - SQL least-privilege check (no `UPDATE` policy/grant on `customer_saved_items`): **PASS**
  - Code check (`ignoreDuplicates: true`, `onConflict`, `.maybeSingle()`, `.eq("customer_profile_id", user.id)`): **PASS**
  - Behavioral simulation (new save `201`, duplicate save `200 alreadySaved: true`, list, cross-customer delete blocked, owner delete works): **PASS**
  - Live database save/duplicate/list/delete/RLS isolation test: **NOT RUN** (`customer_saved_items` migration not yet applied)
