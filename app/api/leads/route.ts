import { apiError, apiOk } from "@/lib/api/response";
import { getVerifiedSession } from "@/lib/auth/session";
import { hasAnyAppRole } from "@/lib/auth/roles";
import { createLeadSchema } from "@/lib/phase7/validation";
import {
  emitInAppNotifications,
  isMissingPhase7TableError,
  resolveDivisionIdBySlug,
  writeActivityLog,
} from "@/lib/repositories/phase7.helpers";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import type { LeadPriorityEnum, LeadStatusEnum } from "@/lib/supabase/types";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const session = await getVerifiedSession();
  if (!session) return apiError("UNAUTHORIZED", "Authentication required.", 401);

  const role = session.profile.role;
  if (!hasAnyAppRole(role, ["super_admin", "operations_admin", "division_manager", "security_auditor"])) {
    return apiError("FORBIDDEN", "Staff access required for lead management.", 403);
  }

  const admin = createSupabaseAdminClient();
  if (!admin) return apiError("SUPABASE_UNCONFIGURED", "Supabase is not configured.", 503);

  const url = new URL(request.url);
  const status = url.searchParams.get("status")?.trim();
  const priority = url.searchParams.get("priority")?.trim();
  const divisionSlug = url.searchParams.get("division")?.trim();
  const search = url.searchParams.get("search")?.trim().toLowerCase();

  let query = admin
    .from("leads")
    .select("*")
    .is("deleted_at", null)
    .order("created_at", { ascending: false })
    .limit(100);

  if (role === "division_manager") {
    if (!session.profile.assignedDivisionId) {
      return apiError("FORBIDDEN", "No division assigned to this manager account.", 403);
    }
    query = query.eq("division_id", session.profile.assignedDivisionId);
  } else if (divisionSlug && divisionSlug !== "all") {
    const divId = await resolveDivisionIdBySlug(divisionSlug);
    if (divId) query = query.eq("division_id", divId);
  }

  if (status && status !== "all") query = query.eq("status", status as LeadStatusEnum);
  if (priority && priority !== "all") query = query.eq("priority", priority as LeadPriorityEnum);

  const { data, error } = await query;
  if (error) {
    if (isMissingPhase7TableError(error)) {
      return apiError(
        "MIGRATION_PENDING",
        "Phase 7 migration (20261230000200_phase7_leads_quotations.sql) has not been applied yet.",
        503
      );
    }
    return apiError("FETCH_FAILED", "Unable to load leads.", 500);
  }

  const items = (data ?? []).filter((row) => {
    if (!search) return true;
    return (
      row.reference_code.toLowerCase().includes(search) ||
      row.customer_name.toLowerCase().includes(search) ||
      row.customer_email.toLowerCase().includes(search) ||
      (row.requested_item ?? "").toLowerCase().includes(search)
    );
  });

  return apiOk({ items, total: items.length }, 200);
}

export async function POST(request: Request) {
  const session = await getVerifiedSession();
  if (!session) return apiError("UNAUTHORIZED", "Authentication required.", 401);

  const role = session.profile.role;
  if (!hasAnyAppRole(role, ["super_admin", "operations_admin", "division_manager"])) {
    return apiError("FORBIDDEN", "Insufficient privileges to create leads.", 403);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return apiError("INVALID_JSON", "Request body must be valid JSON.", 400);
  }

  const parsed = createLeadSchema.safeParse(body);
  if (!parsed.success) {
    return apiError(
      "VALIDATION_FAILED",
      "Please correct the highlighted fields.",
      400,
      parsed.error.flatten().fieldErrors
    );
  }

  const admin = createSupabaseAdminClient();
  if (!admin) return apiError("SUPABASE_UNCONFIGURED", "Supabase is not configured.", 503);

  const targetDivisionId = await resolveDivisionIdBySlug(parsed.data.division);
  if (!targetDivisionId) {
    return apiError("INVALID_DIVISION", "Division could not be resolved.", 400);
  }

  // Enforce division manager scope server-side
  if (
    role === "division_manager" &&
    session.profile.assignedDivisionId !== targetDivisionId
  ) {
    return apiError("FORBIDDEN", "You can only create leads for your assigned division.", 403);
  }

  const { data: lead, error } = await admin
    .from("leads")
    .insert({
      enquiry_id: parsed.data.enquiryId ?? null,
      division_id: targetDivisionId,
      customer_name: parsed.data.customerName,
      customer_email: parsed.data.customerEmail,
      customer_phone: parsed.data.customerPhone ?? null,
      requested_item: parsed.data.requestedItem ?? null,
      lead_source: parsed.data.leadSource,
      priority: parsed.data.priority,
      status: "new",
      assigned_to: parsed.data.assignedTo ?? null,
      estimated_value: parsed.data.estimatedValue ?? null,
      follow_up_date: parsed.data.followUpDate ?? null,
      internal_summary: parsed.data.internalSummary ?? null,
      created_by: session.user.id,
    })
    .select("*")
    .single();

  if (error || !lead) {
    if (isMissingPhase7TableError(error)) {
      return apiError(
        "MIGRATION_PENDING",
        "Phase 7 migration (20261230000200_phase7_leads_quotations.sql) has not been applied yet.",
        503
      );
    }
    return apiError("CREATE_FAILED", "Unable to create lead.", 500);
  }

  await admin.from("lead_activities").insert({
    lead_id: lead.id,
    actor_id: session.user.id,
    activity_type: "created",
    content: `Lead ${lead.reference_code} created for ${parsed.data.customerName}.`,
  });

  if (parsed.data.assignedTo) {
    await emitInAppNotifications({
      recipientUserIds: [parsed.data.assignedTo],
      divisionId: targetDivisionId,
      eventType: "lead_assigned",
      title: `Lead Assigned: ${lead.reference_code}`,
      body: `${parsed.data.customerName} (${parsed.data.division}) has been assigned to you.`,
      entityType: "lead",
      entityId: lead.id,
      actionHref: `/admin/leads/${lead.id}`,
    });
  }

  await writeActivityLog({
    actorId: session.user.id,
    actorRole: role,
    divisionId: targetDivisionId,
    action: "lead_created",
    entityType: "lead",
    entityId: lead.id,
  });

  return apiOk({ lead }, 201);
}
