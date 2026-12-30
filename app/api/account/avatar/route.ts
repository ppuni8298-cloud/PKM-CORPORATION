import { apiError, apiOk } from "@/lib/api/response";
import {
  getOrCreateCustomerProfile,
  getVerifiedUser,
} from "@/lib/auth/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const ALLOWED_AVATAR_TYPES = ["image/png", "image/jpeg", "image/webp"] as const;
const MAX_AVATAR_BYTES = 2 * 1024 * 1024; // 2 MB

const EXT_BY_MIME: Record<(typeof ALLOWED_AVATAR_TYPES)[number], string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
};

/**
 * Private profile photo upload into `customer-documents/<auth.uid()>/avatar-...`.
 * Served via short-lived signed URLs — never exposed in a public bucket.
 */
export async function POST(request: Request) {
  const user = await getVerifiedUser();
  if (!user) {
    return apiError("UNAUTHORIZED", "Authentication required.", 401);
  }

  const profile = await getOrCreateCustomerProfile(user);
  if (!profile) {
    return apiError("PROFILE_NOT_FOUND", "Unable to load account profile.", 404);
  }
  if (!profile.extendedFieldsAvailable) {
    return apiError(
      "MIGRATION_PENDING",
      "Profile photo storage activates once Phase 6 migration 20261230000100_phase6_auth_profiles.sql is applied.",
      503
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return apiError("INVALID_FORM", "Invalid file upload payload.", 400);
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return apiError("MISSING_FILE", "Please select an image file to upload.", 400);
  }

  if (
    !ALLOWED_AVATAR_TYPES.includes(
      file.type as (typeof ALLOWED_AVATAR_TYPES)[number]
    )
  ) {
    return apiError(
      "INVALID_FILE_TYPE",
      "Only PNG, JPEG, and WebP images are supported for profile photos.",
      400
    );
  }

  if (file.size <= 0 || file.size > MAX_AVATAR_BYTES) {
    return apiError(
      "INVALID_FILE_SIZE",
      "Profile photo must be smaller than 2 MB.",
      400
    );
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return apiError("SUPABASE_UNCONFIGURED", "Supabase is not configured.", 503);
  }

  const ext = EXT_BY_MIME[file.type as (typeof ALLOWED_AVATAR_TYPES)[number]];
  const objectPath = `${user.id}/avatar-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const buffer = Buffer.from(await file.arrayBuffer());

  const { error: uploadError } = await supabase.storage
    .from("customer-documents")
    .upload(objectPath, buffer, {
      contentType: file.type,
      upsert: false,
    });

  if (uploadError) {
    return apiError(
      "UPLOAD_FAILED",
      "Unable to upload profile photo right now.",
      500
    );
  }

  const previousPath = profile.avatarPath;

  const { error: dbError } = await supabase
    .from("customer_profiles")
    .update({ avatar_path: objectPath })
    .eq("id", user.id);

  if (dbError) {
    await supabase.storage.from("customer-documents").remove([objectPath]);
    return apiError(
      "PROFILE_UPDATE_FAILED",
      "Unable to link uploaded photo to your profile.",
      500
    );
  }

  if (previousPath && previousPath.startsWith(`${user.id}/`)) {
    await supabase.storage.from("customer-documents").remove([previousPath]);
  }

  const { data: signed } = await supabase.storage
    .from("customer-documents")
    .createSignedUrl(objectPath, 3600);

  return apiOk(
    {
      avatarPath: objectPath,
      avatarUrl: signed?.signedUrl ?? null,
    },
    200
  );
}

export async function DELETE() {
  const user = await getVerifiedUser();
  if (!user) {
    return apiError("UNAUTHORIZED", "Authentication required.", 401);
  }

  const profile = await getOrCreateCustomerProfile(user);
  if (!profile) {
    return apiError("PROFILE_NOT_FOUND", "Unable to load account profile.", 404);
  }
  if (!profile.extendedFieldsAvailable) {
    return apiError(
      "MIGRATION_PENDING",
      "Profile photo storage activates once Phase 6 migration is applied.",
      503
    );
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return apiError("SUPABASE_UNCONFIGURED", "Supabase is not configured.", 503);
  }

  const previousPath = profile.avatarPath;
  const { error: dbError } = await supabase
    .from("customer_profiles")
    .update({ avatar_path: null })
    .eq("id", user.id);

  if (dbError) {
    return apiError("PROFILE_UPDATE_FAILED", "Unable to remove profile photo.", 500);
  }

  if (previousPath && previousPath.startsWith(`${user.id}/`)) {
    await supabase.storage.from("customer-documents").remove([previousPath]);
  }

  return apiOk({ removed: true }, 200);
}
