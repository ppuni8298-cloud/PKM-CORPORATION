import { apiError, apiOk } from "@/lib/api/response";
import { getVerifiedSession } from "@/lib/auth/session";
import { hasAnyAppRole } from "@/lib/auth/roles";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

/**
 * Staff-only directory for lead assignment dropdowns.
 */
export async function GET() {
  const session = await getVerifiedSession();
  if (!session) return apiError("UNAUTHORIZED", "Authentication required.", 401);

  const role = session.profile.role;
  if (!hasAnyAppRole(role, ["super_admin", "operations_admin", "division_manager"])) {
    return apiError("FORBIDDEN", "Staff access required.", 403);
  }

  const admin = createSupabaseAdminClient();
  if (!admin) return apiError("SUPABASE_UNCONFIGURED", "Supabase is not configured.", 503);

  let query = admin
    .from("customer_profiles")
    .select("id,full_name,role,assigned_division_id")
    .eq("is_active", true)
    .is("deleted_at", null)
    .in("role", ["super_admin", "operations_admin", "division_manager"])
    .order("full_name");

  if (role === "division_manager") {
    if (!session.profile.assignedDivisionId) {
      return apiError("FORBIDDEN", "No division assigned to this manager account.", 403);
    }
    query = query.eq("assigned_division_id", session.profile.assignedDivisionId);
  }

  const { data, error } = await query;
  if (error) return apiError("FETCH_FAILED", "Unable to load staff list.", 500);

  return apiOk({ items: data ?? [] }, 200);
}
