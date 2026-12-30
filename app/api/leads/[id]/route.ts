import { apiError, apiOk } from "@/lib/api/response";
import { getVerifiedSession } from "@/lib/auth/session";
import { canAccessDivisionScope, hasAnyAppRole } from "@/lib/auth/roles";
import { updateLeadSchema } from "@/lib/phase7/validation";
import {
  emitInAppNotifications,
  isMissingPhase7TableError,
  writeActivityLog,
} from "@/lib/repositories/phase7.helpers";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import type { Database } from "@/lib/supabase/types";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getVerifiedSession();
  if (!session) return apiError("UNAUTHORIZED", "Authentication required.", 401);

  const role = session.profile.role;
  if (!hasAnyAppRole(role, ["super_admin", "operations_admin", "division_manager", "security_auditor"])) {
    return apiError("FORBIDDEN", "Staff access required.", 403);
  }

  const { id } = await context.params;
  const admin = createSupabaseAdminClient();
  if (!admin) return apiError("SUPABASE_UNCONFIGURED", "Supabase is not configured.", 503);

  const { data: lead, error } = await admin
    .from("leads")
    .select("*")
    .eq("id", id)
    .is("deleted_at", null)
    .maybeSingle();

  if (error) {
    if (isMissingPhase7TableError(error)) {
      return apiError("MIGRATION_PENDING", "Phase 7 migration pending.", 503);
    }
    return apiError("FETCH_FAILED", "Unable to load lead.", 500);
  }
  if (!lead) return apiError("NOT_FOUND", "Lead not found.", 404);

  if (
    !hasAnyAppRole(role, ["super_admin", "operations_admin", "security_auditor"]) &&
    (!lead.division_id ||
      !canAccessDivisionScope(role, session.profile.assignedDivisionId, lead.division_id))
  ) {
    return apiError("FORBIDDEN", "Access restricted to your assigned division.", 403);
  }

  const { data: activities } = await admin
    .from("lead_activities")
    .select("*")
    .eq("lead_id", lead.id)
    .order("created_at", { ascending: false });

  return apiOk({ lead, activities: activities ?? [] }, 200);
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getVerifiedSession();
  if (!session) return apiError("UNAUTHORIZED", "Authentication required.", 401);

  const role = session.profile.role;
  if (!hasAnyAppRole(role, ["super_admin", "operations_admin", "division_manager"])) {
    return apiError("FORBIDDEN", "Insufficient privileges to update leads.", 403);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return apiError("INVALID_JSON", "Invalid JSON.", 400);
  }

  const parsed = updateLeadSchema.safeParse(body);
  if (!parsed.success) {
    return apiError(
      "VALIDATION_FAILED",
      "Please check the provided fields.",
      400,
      parsed.error.flatten().fieldErrors
    );
  }

  const { id } = await context.params;
  const admin = createSupabaseAdminClient();
  if (!admin) return apiError("SUPABASE_UNCONFIGURED", "Supabase is not configured.", 503);

  const { data: existing } = await admin
    .from("leads")
    .select("*")
    .eq("id", id)
    .is("deleted_at", null)
    .maybeSingle();

  if (!existing) return apiError("NOT_FOUND", "Lead not found.", 404);

  if (
    !hasAnyAppRole(role, ["super_admin", "operations_admin"]) &&
    (!existing.division_id ||
      !canAccessDivisionScope(role, session.profile.assignedDivisionId, existing.division_id))
  ) {
    return apiError("FORBIDDEN", "Access restricted to your assigned division.", 403);
  }

  const patch: Database["public"]["Tables"]["leads"]["Update"] = {};
  const activityNotes: Array<{ type: "status_change" | "assignment" | "follow_up" | "note"; text: string }> = [];

  if (parsed.data.status !== undefined && parsed.data.status !== existing.status) {
    patch.status = parsed.data.status;
    activityNotes.push({
      type: "status_change",
      text: `Status changed from ${existing.status} to ${parsed.data.status}.`,
    });
  }
  if (parsed.data.priority !== undefined) patch.priority = parsed.data.priority;
  if (parsed.data.assignedTo !== undefined && parsed.data.assignedTo !== existing.assigned_to) {
    patch.assigned_to = parsed.data.assignedTo;
    activityNotes.push({
      type: "assignment",
      text: parsed.data.assignedTo ? "Lead reassigned to staff member." : "Lead unassigned.",
    });
  }
  if (parsed.data.estimatedValue !== undefined) patch.estimated_value = parsed.data.estimatedValue;
  if (parsed.data.followUpDate !== undefined && parsed.data.followUpDate !== existing.follow_up_date) {
    patch.follow_up_date = parsed.data.followUpDate;
    activityNotes.push({
      type: "follow_up",
      text: parsed.data.followUpDate
        ? `Follow-up scheduled for ${parsed.data.followUpDate}.`
        : "Follow-up date cleared.",
    });
  }
  if (parsed.data.internalSummary !== undefined) patch.internal_summary = parsed.data.internalSummary;

  if (Object.keys(patch).length === 0) {
    return apiOk({ lead: existing }, 200);
  }

  const { data: updated, error } = await admin
    .from("leads")
    .update(patch)
    .eq("id", id)
    .select("*")
    .single();

  if (error || !updated) return apiError("UPDATE_FAILED", "Unable to update lead.", 500);

  for (const note of activityNotes) {
    await admin.from("lead_activities").insert({
      lead_id: id,
      actor_id: session.user.id,
      activity_type: note.type,
      content: note.text,
    });
  }

  if (parsed.data.assignedTo && parsed.data.assignedTo !== existing.assigned_to) {
    await emitInAppNotifications({
      recipientUserIds: [parsed.data.assignedTo],
      divisionId: existing.division_id,
      eventType: "lead_assigned",
      title: `Lead Assigned: ${existing.reference_code}`,
      body: `${existing.customer_name} has been assigned to you.`,
      entityType: "lead",
      entityId: id,
      actionHref: `/admin/leads/${id}`,
    });
  }

  await writeActivityLog({
    actorId: session.user.id,
    actorRole: role,
    divisionId: existing.division_id,
    action: "lead_updated",
    entityType: "lead",
    entityId: id,
    metadata: { fields: Object.keys(patch) },
  });

  return apiOk({ lead: updated }, 200);
}
