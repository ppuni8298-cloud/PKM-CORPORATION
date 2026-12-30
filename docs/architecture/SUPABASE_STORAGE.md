# PKM CORPORATIONS — Supabase Storage Architecture

**Migration:** `supabase/migrations/20261229000300_storage_buckets.sql`  
**Helper Module:** `lib/supabase/storage.ts`

## 1. Bucket Inventory
| Bucket ID | Visibility | Max Size | Allowed MIME Types | Purpose |
|---|---|---|---|---|
| `company-assets` | Public read | 5 MB | PNG, JPEG, WebP, SVG | Parent PKM logos & public corporate assets |
| `division-assets` | Public read | 10 MB | PNG, JPEG, WebP, SVG, WebM, MP4 | Division banners, posters & ambient loops |
| `catalogue-images` | Public read | 5 MB | PNG, JPEG, WebP, AVIF | Services, catering concepts & fashion photography |
| `property-images` | Public read | 8 MB | PNG, JPEG, WebP, AVIF | Approved verified property photos |
| `customer-documents` | **PRIVATE** | 10 MB | PDF, PNG, JPEG, WebP | Sensitive customer verification docs |
| `enquiry-attachments` | **PRIVATE** | 10 MB | PDF, PNG, JPEG, WebP, DOC, DOCX | Files submitted with enquiries/quotations |

## 2. Access Rules
- Public read applies **only** to the four intentionally public asset buckets.
- `customer-documents` restricts reads and uploads strictly to the owning user folder (`<auth.uid()>/...`) or authorized `super_admin` / `verification_admin` / `security_auditor` staff.
- `enquiry-attachments` denies all anonymous and customer reads; authorized staff read via signed URLs. Public uploads must flow through validated server-side endpoints.
- Public bucket uploads require authenticated `super_admin`, `operations_admin`, or `division_manager`. Deletes require `super_admin` or `operations_admin`.

## 3. Safe Upload Helpers (`lib/supabase/storage.ts`)
- `validateStorageUpload(bucketId, mimeType, byteSize)` checks bucket existence, empty-file rejection, byte-size ceiling, and MIME allowlist.
- `buildSafeStoragePath(scopePrefix, originalFilename)` sanitizes directory traversal characters (`..`, spaces, unsafe symbols) and appends a unique timestamp + random suffix to avoid collisions.
- `media_metadata` enforces a database check constraint preventing private buckets from ever being flagged `is_public = true`.
