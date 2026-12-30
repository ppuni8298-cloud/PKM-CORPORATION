import { apiError } from "@/lib/api/response";
import { getVerifiedSession } from "@/lib/auth/session";
import { canAccessDivisionScope, hasAnyAppRole } from "@/lib/auth/roles";
import {
  CUSTOMER_VISIBLE_QUOTATION_STATUSES,
  QUOTATION_STATUS_LABELS,
} from "@/lib/phase7/constants";
import { buildQuotationPdf } from "@/lib/phase7/pdf";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

/**
 * GET /api/quotations/[id]/pdf
 * Securely generates & streams a downloadable PDF for an authorized viewer.
 * Never includes internal staff notes. Never marks a quotation as a payment invoice.
 */
export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getVerifiedSession();
  if (!session) return apiError("UNAUTHORIZED", "Authentication required.", 401);

  const { id } = await context.params;
  const admin = createSupabaseAdminClient();
  if (!admin) return apiError("SUPABASE_UNCONFIGURED", "Supabase is not configured.", 503);

  const { data: quotation } = await admin
    .from("quotations")
    .select("*")
    .eq("id", id)
    .is("deleted_at", null)
    .maybeSingle();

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

  let divisionName = "PKM CORPORATIONS";
  if (quotation.division_id) {
    const { data: divRow } = await admin
      .from("divisions")
      .select("name")
      .eq("id", quotation.division_id)
      .maybeSingle();
    if (divRow?.name) divisionName = divRow.name;
  }

  const { data: lines } = await admin
    .from("quotation_line_items")
    .select("description,quantity,unit,unit_price,line_total")
    .eq("quotation_id", quotation.id)
    .order("sort_order", { ascending: true });

  const pdfBuffer = buildQuotationPdf({
    referenceCode: quotation.reference_code,
    title: quotation.title,
    divisionName,
    statusLabel: QUOTATION_STATUS_LABELS[quotation.status],
    issuedDate: quotation.created_at.slice(0, 10),
    validUntil: quotation.valid_until,
    customerName: quotation.customer_name,
    customerEmail: quotation.customer_email,
    customerPhone: quotation.customer_phone,
    customerCompany: quotation.customer_company,
    currencyCode: quotation.currency_code,
    lines: (lines ?? []).map((l) => ({
      description: l.description,
      quantity: Number(l.quantity),
      unit: l.unit,
      unitPrice: Number(l.unit_price),
      lineTotal: Number(l.line_total),
    })),
    subtotal: Number(quotation.subtotal),
    discountAmount: Number(quotation.discount_amount),
    taxRatePercent: Number(quotation.tax_rate_percent),
    taxAmount: Number(quotation.tax_amount),
    grandTotal: Number(quotation.grand_total),
    customerNotes: quotation.customer_notes,
    termsAndConditions: quotation.terms_and_conditions,
  });

  const safeFile = quotation.reference_code.replace(/[^A-Za-z0-9-_]/g, "");

  return new Response(new Uint8Array(pdfBuffer), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${safeFile}.pdf"`,
      "Cache-Control": "private, no-store",
    },
  });
}
