import { apiError, apiOk } from "@/lib/api/response";
import { getVerifiedSession } from "@/lib/auth/session";
import { hasAnyAppRole } from "@/lib/auth/roles";
import { calculateQuotationTotals } from "@/lib/phase7/calculations";
import { CUSTOMER_VISIBLE_QUOTATION_STATUSES } from "@/lib/phase7/constants";
import { createQuotationSchema } from "@/lib/phase7/validation";
import {
  emitInAppNotifications,
  findStaffRecipientsForDivision,
  isMissingPhase7TableError,
  resolveDivisionIdBySlug,
  writeActivityLog,
} from "@/lib/repositories/phase7.helpers";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import type { QuotationStatusEnum } from "@/lib/supabase/types";

export const dynamic = "force-dynamic";

/**
 * GET /api/quotations/manage
 * - Customers: ONLY their own sent/viewed/responded quotations (internal_notes stripped).
 * - Division Managers: ONLY their assigned division's quotations.
 * - Central Admin / Auditor: All quotations.
 */
export async function GET(request: Request) {
  const session = await getVerifiedSession();
  if (!session) return apiError("UNAUTHORIZED", "Authentication required.", 401);

  const admin = createSupabaseAdminClient();
  if (!admin) return apiError("SUPABASE_UNCONFIGURED", "Supabase is not configured.", 503);

  const url = new URL(request.url);
  const status = url.searchParams.get("status")?.trim();
  const divisionSlug = url.searchParams.get("division")?.trim();
  const search = url.searchParams.get("search")?.trim().toLowerCase();

  const role = session.profile.role;
  const isStaff = hasAnyAppRole(role, [
    "super_admin",
    "operations_admin",
    "division_manager",
    "security_auditor",
  ]);
  const isCentral = hasAnyAppRole(role, [
    "super_admin",
    "operations_admin",
    "security_auditor",
  ]);

  let query = admin
    .from("quotations")
    .select(
      isStaff
        ? "*"
        : "id,reference_code,division_id,customer_profile_id,customer_name,customer_email,customer_phone,customer_company,title,status,currency_code,discount_type,discount_value,tax_rate_percent,subtotal,discount_amount,taxable_amount,tax_amount,grand_total,valid_until,terms_and_conditions,customer_notes,customer_response_note,responded_at,sent_at,viewed_at,created_at,updated_at"
    )
    .is("deleted_at", null)
    .order("created_at", { ascending: false })
    .limit(100);

  if (!isCentral) {
    if (role === "division_manager" && session.profile.assignedDivisionId) {
      query = query.eq("division_id", session.profile.assignedDivisionId);
    } else {
      query = query
        .eq("customer_profile_id", session.user.id)
        .in("status", [...CUSTOMER_VISIBLE_QUOTATION_STATUSES]);
    }
  } else if (divisionSlug && divisionSlug !== "all") {
    const divId = await resolveDivisionIdBySlug(divisionSlug);
    if (divId) query = query.eq("division_id", divId);
  }

  if (status && status !== "all") query = query.eq("status", status as QuotationStatusEnum);

  const { data, error } = await query;
  if (error) {
    if (isMissingPhase7TableError(error)) {
      return apiError(
        "MIGRATION_PENDING",
        "Phase 7 migration (20261230000200_phase7_leads_quotations.sql) has not been applied yet.",
        503
      );
    }
    return apiError("FETCH_FAILED", "Unable to load quotations.", 500);
  }

  const items = ((data ?? []) as unknown as Array<Record<string, unknown>>).filter(
    (row) => {
      if (!search) return true;
      return (
        String(row.reference_code ?? "").toLowerCase().includes(search) ||
        String(row.title ?? "").toLowerCase().includes(search) ||
        String(row.customer_name ?? "").toLowerCase().includes(search) ||
        String(row.customer_email ?? "").toLowerCase().includes(search)
      );
    }
  );

  return apiOk({ items, total: items.length }, 200);
}

/**
 * POST /api/quotations/manage
 * Authorized staff only. Recomputes ALL totals server-side — never trusts client totals.
 */
export async function POST(request: Request) {
  const session = await getVerifiedSession();
  if (!session) return apiError("UNAUTHORIZED", "Authentication required.", 401);

  const role = session.profile.role;
  if (!hasAnyAppRole(role, ["super_admin", "operations_admin", "division_manager"])) {
    return apiError("FORBIDDEN", "Staff privileges required to create quotations.", 403);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return apiError("INVALID_JSON", "Invalid JSON.", 400);
  }

  const parsed = createQuotationSchema.safeParse(body);
  if (!parsed.success) {
    return apiError(
      "VALIDATION_FAILED",
      "Please check quotation fields and line items.",
      400,
      parsed.error.flatten().fieldErrors
    );
  }

  const admin = createSupabaseAdminClient();
  if (!admin) return apiError("SUPABASE_UNCONFIGURED", "Supabase is not configured.", 503);

  const divisionId = await resolveDivisionIdBySlug(parsed.data.division);
  if (!divisionId) return apiError("INVALID_DIVISION", "Division not found.", 400);

  if (
    role === "division_manager" &&
    session.profile.assignedDivisionId !== divisionId
  ) {
    return apiError(
      "FORBIDDEN",
      "You can only create quotations for your assigned division.",
      403
    );
  }

  // Deterministic server-side math
  const totals = calculateQuotationTotals(
    parsed.data.lineItems,
    parsed.data.discountType,
    parsed.data.discountValue,
    parsed.data.taxRatePercent
  );

  const { data: quotation, error } = await admin
    .from("quotations")
    .insert({
      enquiry_id: parsed.data.enquiryId ?? null,
      lead_id: parsed.data.leadId ?? null,
      quotation_request_id: parsed.data.quotationRequestId ?? null,
      division_id: divisionId,
      customer_profile_id: parsed.data.customerProfileId ?? null,
      customer_name: parsed.data.customerName,
      customer_email: parsed.data.customerEmail,
      customer_phone: parsed.data.customerPhone ?? null,
      customer_company: parsed.data.customerCompany ?? null,
      title: parsed.data.title,
      status: "draft",
      currency_code: parsed.data.currencyCode.toUpperCase(),
      discount_type: parsed.data.discountType,
      discount_value: parsed.data.discountValue,
      tax_rate_percent: parsed.data.taxRatePercent,
      subtotal: totals.subtotal,
      discount_amount: totals.discountAmount,
      taxable_amount: totals.taxableAmount,
      tax_amount: totals.taxAmount,
      grand_total: totals.grandTotal,
      valid_until: parsed.data.validUntil ?? null,
      terms_and_conditions:
        parsed.data.termsAndConditions ||
        "This is a formal business quotation — not a payment request or tax invoice. Contact PKM CORPORATIONS directly to confirm scope and next steps.",
      customer_notes: parsed.data.customerNotes ?? null,
      internal_notes: parsed.data.internalNotes ?? null,
      created_by: session.user.id,
    })
    .select("*")
    .single();

  if (error || !quotation) {
    if (isMissingPhase7TableError(error)) {
      return apiError(
        "MIGRATION_PENDING",
        "Phase 7 migration (20261230000200_phase7_leads_quotations.sql) has not been applied yet.",
        503
      );
    }
    return apiError("CREATE_FAILED", "Unable to create quotation.", 500);
  }

  const lineRows = totals.lines.map((line, index) => ({
    quotation_id: quotation.id,
    sort_order: index,
    description: line.description,
    quantity: line.quantity,
    unit: line.unit,
    unit_price: line.unitPrice,
    line_total: line.lineTotal,
  }));

  await admin.from("quotation_line_items").insert(lineRows);

  if (parsed.data.leadId) {
    await admin.from("lead_activities").insert({
      lead_id: parsed.data.leadId,
      actor_id: session.user.id,
      activity_type: "quotation_linked",
      content: `Draft quotation ${quotation.reference_code} created.`,
      metadata: { quotation_id: quotation.id },
    });
  }

  const staffRecipients = await findStaffRecipientsForDivision(divisionId);
  await emitInAppNotifications({
    recipientUserIds: staffRecipients,
    divisionId,
    eventType: "quotation_created",
    title: `Quotation Created: ${quotation.reference_code}`,
    body: `${quotation.title} for ${quotation.customer_name}.`,
    entityType: "quotation",
    entityId: quotation.id,
    actionHref: `/admin/quotations/${quotation.id}`,
  });

  await writeActivityLog({
    actorId: session.user.id,
    actorRole: role,
    divisionId,
    action: "quotation_created",
    entityType: "quotation",
    entityId: quotation.id,
    metadata: { referenceCode: quotation.reference_code, grandTotal: totals.grandTotal },
  });

  return apiOk({ quotation, lineItems: lineRows }, 201);
}
