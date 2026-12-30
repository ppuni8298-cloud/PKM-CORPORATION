import { apiError, apiOk } from "@/lib/api/response";
import { getVerifiedSession } from "@/lib/auth/session";
import { canAccessDivisionScope, hasAnyAppRole } from "@/lib/auth/roles";
import { addLeadNoteSchema } from "@/lib/phase7/validation";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getVerifiedSession();
  if (!session) return apiError("UNAUTHORIZED", "Authentication required.", 401);

  const role = session.profile.role;
  if (!hasAnyAppRole(role, ["super_admin", "operations_admin", "division_manager"])) {
    return apiError("FORBIDDEN", "Staff access required to add internal notes.", 403);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return apiError("INVALID_JSON", "Invalid JSON.", 400);
  }

  const parsed = addLeadNoteSchema.safeParse(body);
  if (!parsed.success) {
    return apiError("VALIDATION_FAILED", "Note content is required.", 400);
  }

  const { id } = await context.params;
  const admin = createSupabaseAdminClient();
  if (!admin) return apiError("SUPABASE_UNCONFIGURED", "Supabase is not configured.", 503);

  const { data: lead } = await admin
    .from("leads")
    .select("id,division_id")
    .eq("id", id)
    .is("deleted_at", null)
    .maybeSingle();

  if (!lead) return apiError("NOT_FOUND", "Lead not found.", 404);

  if (
    !hasAnyAppRole(role, ["super_admin", "operations_admin"]) &&
    (!lead.division_id ||
      !canAccessDivisionScope(role, session.profile.assignedDivisionId, lead.division_id))
  ) {
    return apiError("FORBIDDEN", "Access restricted to your assigned division.", 403);
  }

  const { data: activity, error } = await admin
    .from("lead_activities")
    .insert({
      lead_id: id,
      actor_id: session.user.id,
      activity_type: "note",
      content: parsed.data.content,
    })
    .select("*")
    .single();

  if (error || !activity) {
    return apiError("CREATE_FAILED", "Unable to save note.", 500);
  }

  return apiOk({ activity }, 201);
}
