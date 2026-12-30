import { apiError, apiOk } from "@/lib/api/response";
import { profileUpdateSchema } from "@/lib/auth/validation";
import {
  getOrCreateCustomerProfile,
  getVerifiedUser,
} from "@/lib/auth/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getVerifiedUser();
  if (!user) {
    return apiError("UNAUTHORIZED", "Authentication required.", 401);
  }

  const profile = await getOrCreateCustomerProfile(user);
  if (!profile) {
    return apiError("PROFILE_NOT_FOUND", "Unable to load account profile.", 404);
  }

  return apiOk({ profile }, 200);
}

/**
 * Updates editable profile fields for the currently authenticated user ONLY.
 *
 * Security guarantees:
 * - Derives user id strictly from verified `auth.getUser()`.
 * - Explicitly allowlists editable columns; ANY client-supplied `role`,
 *   `assigned_division_id`, `is_active`, `deleted_at`, `id`, or `email` is
 *   completely ignored (and blocked at the DB layer by `trg_guard_profile_privileges`).
 */
export async function PATCH(request: Request) {
  const user = await getVerifiedUser();
  if (!user) {
    return apiError("UNAUTHORIZED", "Authentication required.", 401);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return apiError("INVALID_JSON", "Request body must be valid JSON.", 400);
  }

  const parsed = profileUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return apiError(
      "VALIDATION_FAILED",
      "Please correct the highlighted fields.",
      400,
      parsed.error.flatten().fieldErrors
    );
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return apiError("SUPABASE_UNCONFIGURED", "Supabase is not configured.", 503);
  }

  // Ensure profile row exists before updating
  const existing = await getOrCreateCustomerProfile(user);
  if (!existing) {
    return apiError("PROFILE_NOT_FOUND", "Unable to load account profile.", 404);
  }

  const basePayload = {
    full_name: parsed.data.fullName,
    customer_type: parsed.data.customerType,
    company_name: parsed.data.companyName || null,
    phone: parsed.data.phone || null,
  };

  const extendedPayload = existing.extendedFieldsAvailable
    ? {
        ...basePayload,
        address_line: parsed.data.addressLine || null,
        city: parsed.data.city || null,
        state: parsed.data.state || null,
        postal_code: parsed.data.postalCode || null,
      }
    : basePayload;

  const { error } = await supabase
    .from("customer_profiles")
    .update(extendedPayload)
    .eq("id", user.id);

  if (error) {
    return apiError(
      "PROFILE_UPDATE_FAILED",
      "Unable to save your profile changes right now.",
      500
    );
  }

  const updated = await getOrCreateCustomerProfile(user);
  return apiOk(
    {
      profile: updated,
      extendedFieldsSaved: existing.extendedFieldsAvailable,
    },
    200
  );
}
