# PKM CORPORATIONS — 7-Role Authorization Test Matrix (Live Verified)

**Executed:** Phase 11 (`node scratch/phase11-e2e.js` against live Supabase `zzbvmblazawsbobakppl`)  
**Result:** **56/56 matrix cells PASSED + write-boundary & IDOR assertions PASSED**  
**Division Scope Note:** The test `division_manager` account was assigned to **PKM Realty** (`realty`).

| Endpoint / Action | `customer` | `division_manager` (Realty) | `operations_admin` | `verification_admin` | `security_auditor` | `analytics_viewer` | `super_admin` |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `GET /api/admin/overview` | `403` | `200` *(scoped)* | `200` | `200` | `200` | `200` | `200` |
| `GET /api/admin/divisions` | `403` | `403` | `200` | `403` | `200` | `200` | `200` |
| `GET /api/admin/users` | `403` | `403` | `200` | `403` | `200` | `403` | `200` |
| `GET /api/admin/audit-logs` | `403` | `403` | `403` | `403` | `200` | `403` | `200` |
| `GET /api/admin/reports` | `403` | `403` | `200` | `403` | `200` | `200` | `200` |
| `GET /api/admin/settings` | `403` | `403` | `200` | `403` | `200` | `403` | `200` |
| `GET /api/manager/realty/overview` | `403` | `200` | `200` | `200` | `200` | `200` | `200` |
| `GET /api/manager/technologies/overview` | `403` | `403` | `200` | `200` | `200` | `200` | `200` |

## Additional Write-Boundary & Security Assertions (Live Verified)

| Test | Expected | Actual | Status |
| :--- | :---: | :---: | :---: |
| `user_metadata.role = 'super_admin'` spoof on signup | Ignored (`customer`) | `actualRole=customer` | **PASS** |
| `PATCH /api/account/profile` with `role` / `assigned_division_id` | Ignored (`customer`, `null`) | `role=customer div=null` | **PASS** |
| `operations_admin` changing user role (`PATCH /api/admin/users/[id]`) | `403` | `HTTP 403` | **PASS** |
| `security_auditor` editing company settings (`PATCH /api/admin/settings`) | `403` | `HTTP 403` | **PASS** |
| `analytics_viewer` creating catalogue item (`POST /api/manager/realty/catalogue`) | `403` | `HTTP 403` | **PASS** |
| `division_manager` self-verifying Realty property | `403` | `HTTP 403` | **PASS** |
| `verification_admin` verifying Realty property | `200` | `HTTP 200` | **PASS** |
| `division_manager` material edit on verified Realty property | Reset to `pending_verification` | `effective=pending_verification` | **PASS** |
| `Realty mgr` reading Realty enquiry vs `verification_admin` | `200` vs `403` | `mgr:200 verAdmin:403` | **PASS** |
| PostgreSQL `division_manager_requires_division` constraint *(Phase 10)* | Rejected | Constraint error | **PASS** |
| `PATCH`/`DELETE /api/admin/audit-logs` *(Phase 9)* | `405` | `405` / `405` | **PASS** |
