import { apiError, apiOk } from "@/lib/api/response";
import { getVerifiedUser } from "@/lib/auth/session";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { buildSafeStoragePath, validateStorageUpload } from "@/lib/supabase/storage";

export const dynamic = "force-dynamic";

/**
 * Private customer documents backed by existing LIVE `customer-documents` bucket
 * and `public.media_metadata` table (strictly owner-scoped).
 */
export async function GET() {
  const user = await getVerifiedUser();
  if (!user) return apiError("UNAUTHORIZED", "Authentication required.", 401);

  const supabase = await createSupabaseServerClient();
  if (!supabase) return apiError("SUPABASE_UNCONFIGURED", "Supabase is not configured.", 503);

  const { data, error } = await supabase
    .from("media_metadata")
    .select("id,original_filename,mime_type,byte_size,object_path,caption,created_at")
    .eq("bucket_id", "customer-documents")
    .eq("uploaded_by", user.id)
    .is("deleted_at", null)
    .order("created_at", { ascending: false })
    .limit(100);

  if (error) {
    return apiError("FETCH_FAILED", "Unable to load your documents right now.", 500);
  }

  // Exclude profile avatar image from generic documents listing
  const docs = (data ?? []).filter(
    (d) =>
      d.object_path.startsWith(`${user.id}/`) &&
      !d.object_path.startsWith(`${user.id}/avatar-`)
  );

  return apiOk({ items: docs, total: docs.length }, 200);
}

export async function POST(request: Request) {
  const user = await getVerifiedUser();
  if (!user) return apiError("UNAUTHORIZED", "Authentication required.", 401);

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return apiError("INVALID_FORM", "Invalid upload payload.", 400);
  }

  const file = formData.get("file");
  const rawCaption = String(formData.get("caption") ?? "").trim().slice(0, 180);

  if (!(file instanceof File)) {
    return apiError("MISSING_FILE", "Please select a document to upload.", 400);
  }

  const check = validateStorageUpload("customer-documents", file.type, file.size);
  if (!check.valid) {
    return apiError("INVALID_FILE", check.reason ?? "Unsupported file.", 400);
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) return apiError("SUPABASE_UNCONFIGURED", "Supabase is not configured.", 503);

  const objectPath = buildSafeStoragePath(`${user.id}/docs`, file.name);
  const buffer = Buffer.from(await file.arrayBuffer());

  // Storage upload uses the user's own authenticated RLS-scoped session (`<uid>/docs/...`)
  const { error: uploadError } = await supabase.storage
    .from("customer-documents")
    .upload(objectPath, buffer, {
      contentType: file.type,
      upsert: false,
    });

  if (uploadError) {
    return apiError("UPLOAD_FAILED", "Unable to upload your document right now.", 500);
  }

  // Register metadata via server-only admin client AFTER strict auth & path ownership check
  // so `media_metadata` RLS remains closed to direct customer writes.
  const admin = createSupabaseAdminClient();
  const writer = admin ?? supabase;
  const { data: meta, error: metaError } = await writer
    .from("media_metadata")
    .insert({
      bucket_id: "customer-documents",
      object_path: objectPath,
      original_filename: file.name.slice(0, 180),
      mime_type: file.type,
      byte_size: file.size,
      caption: rawCaption || null,
      is_public: false,
      uploaded_by: user.id,
    })
    .select("id,original_filename,mime_type,byte_size,caption,created_at")
    .single();

  if (metaError || !meta) {
    await supabase.storage.from("customer-documents").remove([objectPath]);
    return apiError("METADATA_FAILED", "Unable to register uploaded document.", 500);
  }

  return apiOk({ document: meta }, 201);
}
