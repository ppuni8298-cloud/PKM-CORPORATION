import { apiError } from "@/lib/api/response";
import { authorizeDivisionManager } from "@/lib/phase10/auth";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

function csvCell(value: unknown): string {
  const raw = value === null || value === undefined ? "" : String(value);
  const safe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return `"${safe.replace(/"/g, '""')}"`;
}

/**
 * GET /api/manager/[division]/reports/export?type=summary|enquiries
 * Strictly scoped to this division; formula-injection neutralized; zero raw customer PII.
 */
export async function GET(
  request: Request,
  context: { params: Promise<{ division: string }> }
) {
  const { division } = await context.params;
  const auth = await authorizeDivisionManager(division);
  if (!auth.ok) return apiError(auth.code, auth.message, auth.status);

  const admin = createSupabaseAdminClient();
  if (!admin) return apiError("SUPABASE_UNCONFIGURED", "Supabase is not configured.", 503);

  const { divisionId, divisionName, divisionSlug } = auth.ctx;
  const type = new URL(request.url).searchParams.get("type") ?? "summary";
  const rows: string[] = [];

  if (type === "summary") {
    const [enqRes, leadRes, qtoRes, svcRes, prodRes, propRes] = await Promise.all([
      admin.from("enquiries").select("id").eq("division_id", divisionId).is("deleted_at", null),
      admin.from("leads").select("id,status").eq("division_id", divisionId).is("deleted_at", null),
      admin.from("quotations").select("id").eq("division_id", divisionId).is("deleted_at", null),
      admin.from("services").select("id").eq("division_id", divisionId).is("deleted_at", null),
      admin.from("products").select("id").eq("division_id", divisionId).is("deleted_at", null),
      admin.from("properties").select("id,verification_status").eq("division_id", divisionId).is("deleted_at", null),
    ]);

    rows.push(["Division", "Enquiries", "Leads", "Quotations", "Services", "Products", "Properties", "Verified Properties"].map(csvCell).join(","));
    rows.push(
      [
        divisionName,
        enqRes.error ? "N/A" : (enqRes.data?.length ?? 0),
        leadRes.error ? "N/A (migration pending)" : (leadRes.data?.length ?? 0),
        qtoRes.error ? "N/A (migration pending)" : (qtoRes.data?.length ?? 0),
        svcRes.error ? "N/A" : (svcRes.data?.length ?? 0),
        prodRes.error ? "N/A" : (prodRes.data?.length ?? 0),
        propRes.error ? "N/A" : (propRes.data?.length ?? 0),
        propRes.error ? "N/A" : (propRes.data ?? []).filter((p) => p.verification_status === "verified").length,
      ]
        .map(csvCell)
        .join(",")
    );
  } else if (type === "enquiries") {
    const { data, error } = await admin
      .from("enquiries")
      .select("reference_code,status,customer_type,enquiry_intent,created_at")
      .eq("division_id", divisionId)
      .is("deleted_at", null)
      .order("created_at", { ascending: false })
      .limit(500);

    if (error) return apiError("FETCH_FAILED", "Unable to export division enquiries.", 500);

    rows.push(["Reference", "Division", "Status", "Customer Type", "Intent", "Created At"].map(csvCell).join(","));
    for (const e of data ?? []) {
      rows.push([e.reference_code, divisionName, e.status, e.customer_type, e.enquiry_intent, e.created_at].map(csvCell).join(","));
    }
  } else {
    return apiError("INVALID_TYPE", "Unsupported export type. Use summary or enquiries.", 400);
  }

  return new Response(rows.join("\r\n") + "\r\n", {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="pkm-${divisionSlug}-${type}.csv"`,
      "Cache-Control": "private, no-store",
    },
  });
}
