# PKM CORPORATIONS — Customer Account Security (Phase 8)

## Ownership & Session Verification
- Every `/account/*` page calls `requireAuth()` (Next.js 16 `proxy.ts` + verified `supabase.auth.getUser()`).
- Every `/api/account/*` handler verifies identity strictly from `auth.getUser()` — never trusting client-supplied `userId` or `customer_profile_id`.
- Unauthenticated API requests always fail closed with `HTTP 401`.
- Unauthenticated page requests redirect `HTTP 307` to `/login?next=<safeRelativePath>`.

## Private Storage Security (`customer-documents`)
- Bucket confirmed live with `public = false` and `10 MB` limit.
- All uploads stored strictly under `<auth.uid()>/docs/...` (or `<auth.uid()>/avatar-...`).
- Downloads require ownership verification (`uploaded_by = auth.uid()` AND `object_path LIKE '<auth.uid()>/%'`) and return short-lived signed URLs (`60s` for documents, `3600s` for avatars).
- Allowed document types enforced server-side (`application/pdf`, `image/png`, `image/jpeg`, `image/webp`).

## Role & Data Isolation
- Customers cannot modify `role`, `assigned_division_id`, `is_active`, or `deleted_at` (enforced in both `/api/account/profile` allowlist and DB trigger `trg_guard_profile_privileges`).
- Customers never see internal staff notes (`leads`, `lead_activities`, `quotations.internal_notes`).
- Additive migration `supabase/migrations/20261230000300_phase8_saved_items.sql` enables RLS (`(select auth.uid())`), revokes all privileges from `anon`, and grants strictly owner-scoped CRUD to `authenticated`.
- Zero service-role keys exposed to client components; zero payment/checkout routes.
