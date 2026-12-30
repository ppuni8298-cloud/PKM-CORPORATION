import { apiError, apiOk } from "@/lib/api/response";
import { authorizeDivisionManager } from "@/lib/phase10/auth";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

/**
 * GET /api/manager/[division]/staff
 * Lists only staff assigned to this division plus live lead/activity workload.
 * Only central administrators may reassign global roles or divisions.
 */
export async function GET(
  _request: Request,
  context: { params: Promise<{ division: string }> }
) {
  const { division } = await context.params;
  const auth = await authorizeDivisionManager(division);
  if (!auth.ok) return apiError(auth.code, auth.message, auth.status);

  const admin = createSupabaseAdminClient();
  if (!admin) return apiError("SUPABASE_UNCONFIGURED", "Supabase is not configured.", 503);

  const { divisionId } = auth.ctx;

  const [staffRes, leadsRes, logsRes] = await Promise.all([
    admin
      .from("customer_profiles")
      .select("id,full_name,role,phone,is_active,created_at,updated_at")
      .eq("assigned_division_id", divisionId)
      .neq("role", "customer")
      .is("deleted_at", null)
      .order("full_name"),
    admin
      .from("leads")
      .select("id,assigned_to,status")
      .eq("division_id", divisionId)
      .is("deleted_at", null),
    admin
      .from("system_activity_logs")
      .select("actor_id,action,created_at")
      .eq("division_id", divisionId)
      .order("created_at", { ascending: false })
      .limit(100),
  ]);

  if (staffRes.error) {
    return apiError("FETCH_FAILED", "Unable to load division staff.", 500);
  }

  const leadsAvailable = !leadsRes.error;
  const leads = leadsRes.error ? [] : (leadsRes.data ?? []);
  const logs = logsRes.error ? [] : (logsRes.data ?? []);

  const items = (staffRes.data ?? []).map((member) => {
    const memberLeads = leads.filter((l) => l.assigned_to === member.id);
    const recentActions = logs.filter((l) => l.actor_id === member.id);
    return {
      ...member,
      activeLeadsCount: leadsAvailable
        ? memberLeads.filter((l) => !["converted", "lost", "closed"].includes(l.status)).length
        : null,
      convertedLeadsCount: leadsAvailable
        ? memberLeads.filter((l) => l.status === "converted").length
        : null,
      recentActionsCount: recentActions.length,
      lastActionAt: recentActions[0]?.created_at ?? null,
    };
  });

  return apiOk(
    {
      items,
      pendingMigrations: { phase7Tables: !leadsAvailable },
    },
    200
  );
}
