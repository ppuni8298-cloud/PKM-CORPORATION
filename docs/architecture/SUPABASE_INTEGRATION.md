# PKM CORPORATIONS — Supabase Application Integration

## 1. Module Boundaries (`lib/supabase/`)
| Module | Runtime Scope | Purpose |
|---|---|---|
| `lib/supabase/client.ts` | Browser-safe | Cookie-aware `@supabase/ssr` browser client (`createSupabaseBrowserClient()`). Returns `null` when unconfigured. |
| `lib/supabase/server.ts` | `server-only` | Cookie-bound SSR client (`createSupabaseServerClient()`). Returns `null` when unconfigured. |
| `lib/supabase/admin.ts` | `server-only` | Privileged `SUPABASE_SERVICE_ROLE_KEY` client (`createSupabaseAdminClient()`). Used strictly inside validated server routes for public enquiry/quotation persistence. |
| `lib/supabase/types.ts` | Shared types | Full typed `Database` interface mirroring all 17 tables & enums. |
| `lib/supabase/storage.ts` | Shared helpers | Bucket limits, MIME validator, and path-traversal-safe filename builder. |
| `lib/supabase/health.ts` | `server-only` | Safe connectivity check (`checkSupabaseHealth()`) reporting `unconfigured | healthy | degraded` with zero leaked secrets. |

## 2. Repository Layer (`lib/repositories/`)
- `catalogue.repository.ts` — Queries Supabase when configured & populated, and **gracefully falls back** to Phase 4 static/illustrative data with explicit `source: "static-fallback"` and `isDemoFallback: true`. Existing routes and SEO never break when Supabase is unconfigured.
- `enquiry.repository.ts` — Server-only persistence for `enquiries` + `enquiry_items` and `quotation_requests` + `quotation_request_items`. Resolves division slugs server-side (never trusting user-supplied UUIDs), applies silent honeypot spam filtering, and returns explicit `unconfigured | persisted | error | spam-ignored` states.

## 3. Keeping Secrets Safe
- Both `server.ts`, `admin.ts`, `health.ts`, and `lib/repositories/*` import `"server-only"` so Next.js refuses to bundle them into any Client Component.
- Never prefix `SUPABASE_SERVICE_ROLE_KEY` with `NEXT_PUBLIC_`.
- Never log raw database errors, keys, or connection strings to API responses.
