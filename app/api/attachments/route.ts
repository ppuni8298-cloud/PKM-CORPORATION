import { apiError, apiOk } from "@/lib/api/response";
import { getVerifiedUser } from "@/lib/auth/session";
import { resolveDivisionIdBySlug } from "@/lib/repositories/phase7.helpers";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { buildSafeStoragePath, validateStorageUpload } from "@/lib/supabase/storage";
import { checkRateLimit, getClientRateKey } from "@/lib/security/rate-limit";

const ALLOWED_DIVISIONS = [
  "general",
  "technologies",
  "events",
  "catering",
  "realty",
  "fashion-wholesale",
];

/**
 * POST /api/attachments
 * Uploads a supporting enquiry document safely to the PRIVATE `enquiry-attachments`
 * bucket (`<division-slug>/<safe-key>`), records `media_metadata`, and returns
 * the `mediaId` to link during `POST /api/enquiries`.
 */
export async function POST(request: Request) {
  const rl = checkRateLimit(getClientRateKey(request, "attachments:post"), 20, 10 * 60 * 1000);
  if (!rl.allowed) {
    return new Response(
      JSON.stringify({
        ok: false,
        error: { code: "RATE_LIMITED", message: "Too many upload attempts. Please wait before trying again." },
      }),
      {
        status: 429,
        headers: {
          "Content-Type": "application/json",
          "Retry-After": String(rl.retryAfterSeconds),
        },
      }
    );
  }

  const admin = createSupabaseAdminClient();
  if (!admin) {
    return apiError("SUPABASE_UNCONFIGURED", "Supabase is not configured.", 503);
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return apiError("INVALID_FORM", "Invalid upload payload.", 400);
  }

  const file = formData.get("file");
  const rawDivision = String(formData.get("division") ?? "general").trim();
  const divisionSlug = ALLOWED_DIVISIONS.includes(rawDivision) ? rawDivision : "general";

  if (!(file instanceof File)) {
    return apiError("MISSING_FILE", "Please select a file to attach.", 400);
  }

  const validation = validateStorageUpload(
    "enquiry-attachments",
    file.type,
    file.size
  );
  if (!validation.valid) {
    return apiError("INVALID_FILE", validation.reason ?? "Unsupported attachment.", 400);
  }

  const objectPath = buildSafeStoragePath(divisionSlug, file.name);
  const buffer = Buffer.from(await file.arrayBuffer());

  const { error: uploadError } = await admin.storage
    .from("enquiry-attachments")
    .upload(objectPath, buffer, {
      contentType: file.type,
      upsert: false,
    });

  if (uploadError) {
    return apiError("UPLOAD_FAILED", "Unable to store attachment right now.", 500);
  }

  const user = await getVerifiedUser();
  const divisionId = await resolveDivisionIdBySlug(divisionSlug);

  const { data: metaRow, error: metaError } = await admin
    .from("media_metadata")
    .insert({
      bucket_id: "enquiry-attachments",
      object_path: objectPath,
      original_filename: file.name.slice(0, 180),
      mime_type: file.type,
      byte_size: file.size,
      division_id: divisionId,
      is_public: false,
      uploaded_by: user?.id ?? null,
    })
    .select("id,original_filename,byte_size")
    .single();

  if (metaError || !metaRow) {
    await admin.storage.from("enquiry-attachments").remove([objectPath]);
    return apiError("METADATA_FAILED", "Unable to register attachment.", 500);
  }

  return apiOk(
    {
      attachmentMediaId: metaRow.id,
      filename: metaRow.original_filename,
      byteSize: metaRow.byte_size,
    },
    201
  );
}
