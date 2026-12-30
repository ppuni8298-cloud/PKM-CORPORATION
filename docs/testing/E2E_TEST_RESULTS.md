# PKM CORPORATIONS — Phase 11 E2E Test Results

**Live Suite Executed:** `node scratch/phase11-e2e.js`  
**Total:** `23/23 PASSED, 0 FAILED`  
**Cleanup Verified:** `users=0 profiles=0 enquiries=0 properties=0`

| Workflow Step | Status | Evidence |
| :--- | :---: | :--- |
| Health endpoint (`/api/health`) | **PASS** | `status=healthy`, `schemaReady=true` |
| HTTP security headers (`GET /`) | **PASS** | `nosniff`, `DENY`, `strict-origin-when-cross-origin`, `camera=()`, `X-Powered-By` removed |
| Public corporate, 5 divisions, catalogues & auth routes (18 URLs) | **PASS** | `18/18` returned HTTP `200` |
| Five live catalogue APIs (`/api/catalogue/[division]`) | **PASS** | All 5 returned HTTP `200` |
| Open redirect & OAuth error handling (`/auth/callback`) | **PASS** | Redirected cleanly to `/auth/auth-code-error?reason=cancelled` (zero `evil.com`) |
| Role spoofing via `user_metadata.role` | **PASS** | `actualRole=customer` |
| Profile privilege escalation via `PATCH /api/account/profile` | **PASS** | `role=customer div=null` |
| 7-role RBAC matrix (8 endpoints × 7 roles = 56 cells) | **PASS** | All 56 status codes matched expected |
| Write-boundary denials (`ops_admin`, `auditor`, `analytics_viewer`) | **PASS** | All returned `403` |
| Realty RERA workflow (`mgr` self-verify, `verification_admin`, material edit reset) | **PASS** | `403`, `200`, `effective=pending_verification` |
| Authenticated enquiry submission (`POST /api/enquiries`) | **PASS** | `HTTP 201` (`PKM-ENQ-20261230-057BA1`) |
| Enquiry IDOR protection (`GET /api/enquiries/[id]`) | **PASS** | Realty mgr `200`, `verification_admin` `403` |
| Public POST rate limiting (`POST /api/enquiries`) | **PASS** | Throttled at `429` after 15 requests |
| Google OAuth interactive login | **BLOCKED** | `EXTERNAL_GOOGLE=false` — requires Google Cloud credentials & Supabase config |
| SMTP email verification / password recovery delivery | **BLOCKED** | `HAS_SMTP=false` — external SMTP not configured |
| Lead management, quotation creation/approval/PDF, notifications, saved items | **BLOCKED** | Pending SQL migrations `20261230000200` and `20261230000300` (not applied; no DB CLI/URL on host) |
| Interactive browser / Playwright / responsive screenshot tests | **NOT RUN** | Playwright & Chrome DevTools unavailable on this host |
| Lighthouse Core Web Vitals | **NOT RUN** | Lighthouse CLI unavailable on this host |
