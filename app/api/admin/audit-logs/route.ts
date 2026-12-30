import { apiError, apiOk } from "@/lib/api/response";
import { getVerifiedSession } from "@/lib/auth/session";
import { hasAnyAppRole } from "@/lib/auth/roles";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

/**
 * GET /api/admin/audit-logs (READ-ONLY — NO edit or delete endpoints exist).
 */
export async function GET(request: Request) {
  const session = await getVerifiedSession();
  if (!session) return apiError("UNAUTHORIZED", "Authentication required.", 401);

  if (!hasAnyAppRole(session.profile.role, ["super_admin", "security_auditor"])) {
    return apiError("FORBIDDEN", "Super admin or security auditor access required.", 403);
  }

  const admin = createSupabaseAdminClient();
  if (!admin) return apiError("SUPABASE_UNCONFIGURED", "Supabase is not configured.", 503);

  const url = new URL(request.url);
  const action = url.searchParams.get("action")?.trim();
  const from = url.searchParams.get("from")?.trim();
  const to = url.searchParams.get("to")?.trim();
  const actorId = url.searchParams.get("actorId")?.trim();

  let query = admin
    .from("system_activity_logs")
    .select("id,actor_id,actor_role,division_id,action,entity_type,entity_id,metadata,created_at")
    .order("created_at", { ascending: false })
    .limit(200);

  if (action && action !== "all") query = query.eq("action", action);
  if (actorId) query = query.eq("actor_id", actorId);
  if (from) query = query.gte("created_at", `${from}T00:00:00Z`);
  if (to) query = query.lte("created_at", `${to}T23:59:59Z`);

  const { data, error } = await query;
  if (error) return apiError("FETCH_FAILED", "Unable to load audit logs.", 500);

  return apiOk({ items: data ?? [], immutable: true }, 200);
}
