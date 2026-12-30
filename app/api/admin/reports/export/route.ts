import { apiError } from "@/lib/api/response";
import { getVerifiedSession } from "@/lib/auth/session";
import { hasAnyAppRole } from "@/lib/auth/roles";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

/**
 * Neutralizes spreadsheet formula injection (=, +, -, @, tab, CR) and quotes RFC-4180 CSV cells.
 */
function csvCell(value: unknown): string {
  const raw = value === null || value === undefined ? "" : String(value);
  const safe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return `"${safe.replace(/"/g, '""')}"`;
}

/**
 * GET /api/admin/reports/export?type=divisions|enquiries|quotations
 * Zero raw customer PII included in analytics exports.
 */
export async function GET(request: Request) {
  const session = await getVerifiedSession();
  if (!session) return apiError("UNAUTHORIZED", "Authentication required.", 401);

  if (
    !hasAnyAppRole(session.profile.role, [
      "super_admin",
      "operations_admin",
      "analytics_viewer",
    ])
  ) {
    return apiError("FORBIDDEN", "Analytics export access required.", 403);
  }

  const admin = createSupabaseAdminClient();
  if (!admin) return apiError("SUPABASE_UNCONFIGURED", "Supabase is not configured.", 503);

  const type = new URL(request.url).searchParams.get("type") ?? "divisions";
  const rows: string[] = [];

  if (type === "divisions") {
    const [divRes, enqRes, leadRes, qtoRes] = await Promise.all([
      admin.from("divisions").select("id,slug,name,is_active").order("sort_order"),
      admin.from("enquiries").select("division_id").is("deleted_at", null),
      admin.from("leads").select("division_id").is("deleted_at", null),
      admin.from("quotations").select("division_id").is("deleted_at", null),
    ]);
    rows.push(["Division", "Slug", "Active", "Enquiries", "Leads", "Quotations"].map(csvCell).join(","));
    for (const d of divRes.data ?? []) {
      rows.push(
        [
          d.name,
          d.slug,
          d.is_active ? "Yes" : "No",
          enqRes.error ? "N/A" : (enqRes.data ?? []).filter((e) => e.division_id === d.id).length,
          leadRes.error ? "N/A (migration pending)" : (leadRes.data ?? []).filter((l) => l.division_id === d.id).length,
          qtoRes.error ? "N/A (migration pending)" : (qtoRes.data ?? []).filter((q) => q.division_id === d.id).length,
        ]
          .map(csvCell)
          .join(",")
      );
    }
  } else if (type === "enquiries") {
    const [enqRes, divRes] = await Promise.all([
      admin.from("enquiries").select("reference_code,division_id,status,customer_type,enquiry_intent,created_at").is("deleted_at", null).order("created_at", { ascending: false }).limit(500),
      admin.from("divisions").select("id,name"),
    ]);
    const divMap = new Map((divRes.data ?? []).map((d) => [d.id, d.name]));
    rows.push(["Reference", "Division", "Status", "Customer Type", "Intent", "Created At"].map(csvCell).join(","));
    for (const e of enqRes.data ?? []) {
      rows.push(
        [e.reference_code, e.division_id ? divMap.get(e.division_id) ?? "General" : "General", e.status, e.customer_type, e.enquiry_intent, e.created_at]
          .map(csvCell)
          .join(",")
      );
    }
  } else {
    return apiError("INVALID_TYPE", "Unsupported export type. Use divisions or enquiries.", 400);
  }

  const csv = rows.join("\r\n") + "\r\n";
  return new Response(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="pkm-${type}-report.csv"`,
      "Cache-Control": "private, no-store",
    },
  });
}
