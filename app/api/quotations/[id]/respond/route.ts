import { apiError, apiOk } from "@/lib/api/response";
import { getVerifiedSession } from "@/lib/auth/session";
import { customerQuotationResponseSchema } from "@/lib/phase7/validation";
import {
  emitInAppNotifications,
  findStaffRecipientsForDivision,
  writeActivityLog,
} from "@/lib/repositories/phase7.helpers";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

/**
 * POST /api/quotations/[id]/respond
 * Allows the OWNING customer to accept or reject a sent/viewed quotation.
 */
export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getVerifiedSession();
  if (!session) return apiError("UNAUTHORIZED", "Authentication required.", 401);

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return apiError("INVALID_JSON", "Invalid JSON.", 400);
  }

  const parsed = customerQuotationResponseSchema.safeParse(body);
  if (!parsed.success) {
    return apiError("VALIDATION_FAILED", "Please choose Accept or Reject.", 400);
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

  if (existing.customer_profile_id !== session.user.id) {
    return apiError("FORBIDDEN", "You can only respond to your own quotations.", 403);
  }

  if (!["sent", "viewed"].includes(existing.status)) {
    return apiError(
      "INVALID_STATUS",
      "This quotation is not awaiting a customer response.",
      400
    );
  }

  const { data: updated, error } = await admin
    .from("quotations")
    .update({
      status: parsed.data.decision,
      customer_response_note: parsed.data.note || null,
      responded_at: new Date().toISOString(),
    })
    .eq("id", id)
    .select("id,reference_code,status,customer_response_note,responded_at")
    .single();

  if (error || !updated) {
    return apiError("UPDATE_FAILED", "Unable to record your response.", 500);
  }

  const staffIds = await findStaffRecipientsForDivision(existing.division_id);
  await emitInAppNotifications({
    recipientUserIds: staffIds,
    divisionId: existing.division_id,
    eventType: "quotation_responded",
    title: `Quotation ${parsed.data.decision.toUpperCase()}: ${existing.reference_code}`,
    body: `${session.profile.fullName} marked quotation ${existing.reference_code} as ${parsed.data.decision}.`,
    entityType: "quotation",
    entityId: existing.id,
    actionHref: `/admin/quotations/${existing.id}`,
  });

  await writeActivityLog({
    actorId: session.user.id,
    actorRole: session.profile.role,
    divisionId: existing.division_id,
    action: "quotation_customer_responded",
    entityType: "quotation",
    entityId: id,
    metadata: { decision: parsed.data.decision },
  });

  return apiOk({ quotation: updated }, 200);
}
