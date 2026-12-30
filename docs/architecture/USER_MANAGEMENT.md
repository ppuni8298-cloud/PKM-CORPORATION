# PKM CORPORATIONS — User Management & Profiles (Phase 6)

## Existing Table Reused
Phase 6 reuses **`public.customer_profiles`** created in Phase 5 (`20261229000100_initial_schema.sql`). Zero duplicate profile tables were introduced.

## Additive Phase 6 Migration
`supabase/migrations/20261230000100_phase6_auth_profiles.sql` adds:
- Optional nullable columns: `avatar_path`, `address_line`, `city`, `state`, `postal_code`.
- Ownership constraint `customer_profiles_avatar_owner_prefix`: ensures `avatar_path` starts with `<id>/` (cannot reference another user's private file).
- Idempotent trigger `trg_on_auth_user_created` (`public.handle_new_auth_user()`) on `auth.users` `AFTER INSERT`:
  - Auto-provisions `role = 'customer'`, `assigned_division_id = NULL`, `is_active = true`.
  - Ignores any role/division metadata in `raw_user_meta_data`.
  - Uses `ON CONFLICT (id) DO NOTHING` for safe retries and duplicate callbacks.

## Profile Editing (`/account` & `PATCH /api/account/profile`)
- Editable fields: `full_name`, `customer_type` (`individual` / `business`), `company_name`, `phone`, `address_line`, `city`, `state`, `postal_code`.
- Read-only fields: `email` (sourced from verified `auth.getUser()`), `role` (sourced from authoritative `customer_profiles.role`).
- API explicitly allowlists editable columns; ANY client-submitted `role`, `assigned_division_id`, `is_active`, `deleted_at`, `id`, or `email` is ignored server-side AND blocked at the database layer by `trg_guard_profile_privileges`.
- Gracefully handles environments where `20261230000100_phase6_auth_profiles.sql` has not yet been pushed (core profile fields work immediately; photo & address fields unlock automatically once applied).

## Private Profile Photo Storage (`/api/account/avatar`)
- Stored in the existing **private** `customer-documents` bucket under `<auth.uid()>/avatar-<timestamp>-<rand>.<ext>`.
- Restricted to PNG, JPEG, and WebP images ≤ **2 MB**.
- Served exclusively through short-lived server-generated signed URLs (`createSignedUrl(..., 3600)`).
- Previous avatar objects owned by the same user are cleaned up automatically on replace/delete.
