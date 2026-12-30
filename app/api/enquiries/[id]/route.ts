import { apiError, apiOk } from "@/lib/api/response";
import { getVerifiedSession } from "@/lib/auth/session";
import { canAccessDivisionScope, hasAnyAppRole } from "@/lib/auth/roles";
import { updateEnquiryStatusSchema } from "@/lib/phase7/validation";
import { writeActivityLog } from "@/lib/repositories/phase7.helpers";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getVerifiedSession();
  if (!session) return apiError("UNAUTHORIZED", "Authentication required.", 401);

  const { id } = await context.params;
  const admin = createSupabaseAdminClient();
  if (!admin) return apiError("SUPABASE_UNCONFIGURED", "Supabase is not configured.", 503);

  const { data: enquiry, error } = await admin
    .from("enquiries")
    .select("*")
    .eq("id", id)
    .is("deleted_at", null)
    .maybeSingle();

  if (error || !enquiry) return apiError("NOT_FOUND", "Enquiry not found.", 404);

  const role = session.profile.role;
  const allowed =
    enquiry.customer_profile_id === session.user.id ||
    hasAnyAppRole(role, ["super_admin", "operations_admin", "security_auditor"]) ||
    (role === "division_manager" &&
      Boolean(enquiry.division_id) &&
      canAccessDivisionScope(role, session.profile.assignedDivisionId, enquiry.division_id!));

  if (!allowed) return apiError("FORBIDDEN", "Access denied.", 403);

  const { data: items } = await admin
    .from("enquiry_items")
    .select("id,item_title_snapshot,item_slug_snapshot,quantity_note")
    .eq("enquiry_id", enquiry.id);

  return apiOk({ enquiry, items: items ?? [] }, 200);
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getVerifiedSession();
  if (!session) return apiError("UNAUTHORIZED", "Authentication required.", 401);

  const role = session.profile.role;
  if (!hasAnyAppRole(role, ["super_admin", "operations_admin", "division_manager"])) {
    return apiError("FORBIDDEN", "Insufficient privileges to update enquiry status.", 403);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return apiError("INVALID_JSON", "Request body must be valid JSON.", 400);
  }

  const parsed = updateEnquiryStatusSchema.safeParse(body);
  if (!parsed.success) {
    return apiError("VALIDATION_FAILED", "Invalid enquiry status.", 400);
  }

  const { id } = await context.params;
  const admin = createSupabaseAdminClient();
  if (!admin) return apiError("SUPABASE_UNCONFIGURED", "Supabase is not configured.", 503);

  const { data: existing } = await admin
    .from("enquiries")
    .select("id,division_id,status")
    .eq("id", id)
    .is("deleted_at", null)
    .maybeSingle();

  if (!existing) return apiError("NOT_FOUND", "Enquiry not found.", 404);

  if (
    !hasAnyAppRole(role, ["super_admin", "operations_admin"]) &&
    (!existing.division_id ||
      !canAccessDivisionScope(role, session.profile.assignedDivisionId, existing.division_id))
  ) {
    return apiError("FORBIDDEN", "You can only manage enquiries for your assigned division.", 403);
  }

  const { data: updated, error } = await admin
    .from("enquiries")
    .update({ status: parsed.data.status })
    .eq("id", id)
    .select("id,reference_code,status,updated_at")
    .single();

  if (error || !updated) {
    return apiError("UPDATE_FAILED", "Unable to update enquiry status.", 500);
  }

  await writeActivityLog({
    actorId: session.user.id,
    actorRole: role,
    divisionId: existing.division_id,
    action: "enquiry_status_updated",
    entityType: "enquiry",
    entityId: id,
    metadata: { from: existing.status, to: parsed.data.status },
  });

  return apiOk({ enquiry: updated }, 200);
}
