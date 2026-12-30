import { apiError, apiOk } from "@/lib/api/response";
import { getVerifiedUser } from "@/lib/auth/session";
import { isMissingPhase7TableError } from "@/lib/repositories/phase7.helpers";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getVerifiedUser();
  if (!user) return apiError("UNAUTHORIZED", "Authentication required.", 401);

  const { id } = await context.params;
  const supabase = await createSupabaseServerClient();
  if (!supabase) return apiError("SUPABASE_UNCONFIGURED", "Supabase is not configured.", 503);

  const { error } = await supabase
    .from("customer_saved_items")
    .delete()
    .eq("id", id)
    .eq("customer_profile_id", user.id);

  if (error) {
    if (isMissingPhase7TableError(error)) {
      return apiError("MIGRATION_PENDING", "Saved items migration pending.", 503);
    }
    return apiError("DELETE_FAILED", "Unable to remove saved item.", 500);
  }

  return apiOk({ removed: true }, 200);
}
