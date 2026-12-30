import { apiError, apiOk } from "@/lib/api/response";
import { getVerifiedUser } from "@/lib/auth/session";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

/**
 * GET /api/account/documents/[id]
 * Returns a short-lived (60s) private signed download URL after verifying
 * strict ownership (`uploaded_by = auth.uid()` AND path prefix `<auth.uid()>/`).
 */
export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getVerifiedUser();
  if (!user) return apiError("UNAUTHORIZED", "Authentication required.", 401);

  const { id } = await context.params;
  const supabase = await createSupabaseServerClient();
  if (!supabase) return apiError("SUPABASE_UNCONFIGURED", "Supabase is not configured.", 503);

  const { data: doc } = await supabase
    .from("media_metadata")
    .select("id,bucket_id,object_path,original_filename,uploaded_by")
    .eq("id", id)
    .eq("bucket_id", "customer-documents")
    .is("deleted_at", null)
    .maybeSingle();

  if (!doc) return apiError("NOT_FOUND", "Document not found.", 404);
  if (doc.uploaded_by !== user.id || !doc.object_path.startsWith(`${user.id}/`)) {
    return apiError("FORBIDDEN", "Access denied.", 403);
  }

  const { data: signed, error } = await supabase.storage
    .from("customer-documents")
    .createSignedUrl(doc.object_path, 60, { download: doc.original_filename });

  if (error || !signed?.signedUrl) {
    return apiError("SIGN_FAILED", "Unable to generate secure download link.", 500);
  }

  return apiOk(
    {
      downloadUrl: signed.signedUrl,
      filename: doc.original_filename,
      expiresInSeconds: 60,
    },
    200
  );
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getVerifiedUser();
  if (!user) return apiError("UNAUTHORIZED", "Authentication required.", 401);

  const { id } = await context.params;
  const supabase = await createSupabaseServerClient();
  if (!supabase) return apiError("SUPABASE_UNCONFIGURED", "Supabase is not configured.", 503);

  const { data: doc } = await supabase
    .from("media_metadata")
    .select("id,object_path,uploaded_by")
    .eq("id", id)
    .eq("bucket_id", "customer-documents")
    .is("deleted_at", null)
    .maybeSingle();

  if (!doc) return apiError("NOT_FOUND", "Document not found.", 404);
  if (doc.uploaded_by !== user.id || !doc.object_path.startsWith(`${user.id}/`)) {
    return apiError("FORBIDDEN", "Access denied.", 403);
  }

  await supabase.storage.from("customer-documents").remove([doc.object_path]);

  // Soft-delete metadata via server-only admin client AFTER strict ownership verification
  const admin = createSupabaseAdminClient();
  const writer = admin ?? supabase;
  const { error } = await writer
    .from("media_metadata")
    .update({ deleted_at: new Date().toISOString() })
    .eq("id", id)
    .eq("uploaded_by", user.id);

  if (error) {
    return apiError("DELETE_FAILED", "Unable to remove document record.", 500);
  }

  return apiOk({ removed: true }, 200);
}
