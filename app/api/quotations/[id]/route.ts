import { apiError, apiOk } from "@/lib/api/response";
import { getVerifiedSession } from "@/lib/auth/session";
import { canAccessDivisionScope, hasAnyAppRole } from "@/lib/auth/roles";
import {
  ALLOWED_QUOTATION_TRANSITIONS,
  CUSTOMER_VISIBLE_QUOTATION_STATUSES,
} from "@/lib/phase7/constants";
import { updateQuotationActionSchema } from "@/lib/phase7/validation";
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

  const { id } = await context.params;
  const admin = createSupabaseAdminClient();
  if (!admin) return apiError("SUPABASE_UNCONFIGURED", "Supabase is not configured.", 503);

  const { data: quotation, error } = await admin
    .from("quotations")
    .select("*")
    .eq("id", id)
    .is("deleted_at", null)
    .maybeSingle();

  if (error) {
    if (isMissingPhase7TableError(error)) {
      return apiError("MIGRATION_PENDING", "Phase 7 migration pending.", 503);
    }
    return apiError("FETCH_FAILED", "Unable to load quotation.", 500);
  }
  if (!quotation) return apiError("NOT_FOUND", "Quotation not found.", 404);

  const role = session.profile.role;
  const isStaff =
    hasAnyAppRole(role, ["super_admin", "operations_admin", "security_auditor"]) ||
    (role === "division_manager" &&
      Boolean(quotation.division_id) &&
      canAccessDivisionScope(role, session.profile.assignedDivisionId, quotation.division_id!));

  const isOwningCustomer =
    quotation.customer_profile_id === session.user.id &&
    CUSTOMER_VISIBLE_QUOTATION_STATUSES.includes(quotation.status);

  if (!isStaff && !isOwningCustomer) {
    return apiError("FORBIDDEN", "Access denied.", 403);
  }

  // Mark viewed timestamp automatically when owning customer opens a sent quotation
  if (isOwningCustomer && !isStaff && quotation.status === "sent") {
    await admin
      .from("quotations")
      .update({ status: "viewed", viewed_at: new Date().toISOString() })
      .eq("id", quotation.id);
    quotation.status = "viewed";
  }

  const { data: lineItems } = await admin
    .from("quotation_line_items")
    .select("*")
    .eq("quotation_id", quotation.id)
    .order("sort_order", { ascending: true });

  // NEVER leak internal staff notes to customers
  const safeQuotation = isStaff
    ? quotation
    : { ...quotation, internal_notes: null };

  return apiOk({ quotation: safeQuotation, lineItems: lineItems ?? [] }, 200);
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getVerifiedSession();
  if (!session) return apiError("UNAUTHORIZED", "Authentication required.", 401);

  const role = session.profile.role;
  if (!hasAnyAppRole(role, ["super_admin", "operations_admin", "division_manager"])) {
    return apiError("FORBIDDEN", "Staff privileges required.", 403);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return apiError("INVALID_JSON", "Invalid JSON.", 400);
  }

  const parsed = updateQuotationActionSchema.safeParse(body);
  if (!parsed.success) {
    return apiError("VALIDATION_FAILED", "Invalid quotation update payload.", 400);
  }

  const { id } = await context.params;
  const admin = createSupabaseAdminClient();
  if (!admin) return apiError("SUPABASE_UNCONFIGURED", "Supabase is not configured.", 503);

  const { data: existing } = await admin
    .from("quotations")
    .select("*")
    .eq("id", id)
    .is("deleted_at", null)
    .maybeSingle();

  if (!existing) return apiError("NOT_FOUND", "Quotation not found.", 404);

  if (
    !hasAnyAppRole(role, ["super_admin", "operations_admin"]) &&
    (!existing.division_id ||
      !canAccessDivisionScope(role, session.profile.assignedDivisionId, existing.division_id))
  ) {
    return apiError("FORBIDDEN", "Access restricted to your assigned division.", 403);
  }

  const targetStatus = parsed.data.status;
  if (
    targetStatus !== existing.status &&
    !ALLOWED_QUOTATION_TRANSITIONS[existing.status].includes(targetStatus)
  ) {
    return apiError(
      "INVALID_TRANSITION",
      `Cannot transition quotation from ${existing.status} to ${targetStatus}.`,
      400
    );
  }

  const patch: Database["public"]["Tables"]["quotations"]["Update"] = { status: targetStatus };
  if (parsed.data.internalNotes !== undefined) {
    patch.internal_notes = parsed.data.internalNotes;
  }
  if (targetStatus === "approved") {
    patch.approved_by = session.user.id;
    patch.approved_at = new Date().toISOString();
  }
  if (targetStatus === "sent") {
    patch.sent_at = new Date().toISOString();
  }

  const { data: updated, error } = await admin
    .from("quotations")
    .update(patch)
    .eq("id", id)
    .select("*")
    .single();

  if (error || !updated) {
    return apiError("UPDATE_FAILED", "Unable to update quotation.", 500);
  }

  if (targetStatus === "approved" && existing.created_by) {
    await emitInAppNotifications({
      recipientUserIds: [existing.created_by],
      divisionId: existing.division_id,
      eventType: "quotation_approved",
      title: `Quotation Approved: ${existing.reference_code}`,
      body: `${existing.title} is approved and ready to send.`,
      entityType: "quotation",
      entityId: existing.id,
      actionHref: `/admin/quotations/${existing.id}`,
    });
  }

  if (targetStatus === "sent" && existing.customer_profile_id) {
    await emitInAppNotifications({
      recipientUserIds: [existing.customer_profile_id],
      divisionId: existing.division_id,
      eventType: "quotation_sent",
      title: `New Quotation Available: ${existing.reference_code}`,
      body: `${existing.title} has been shared for your review.`,
      entityType: "quotation",
      entityId: existing.id,
      actionHref: `/account/quotations/${existing.id}`,
    });
  }

  await writeActivityLog({
    actorId: session.user.id,
    actorRole: role,
    divisionId: existing.division_id,
    action: "quotation_status_updated",
    entityType: "quotation",
    entityId: id,
    metadata: { from: existing.status, to: targetStatus },
  });

  return apiOk({ quotation: updated }, 200);
}
