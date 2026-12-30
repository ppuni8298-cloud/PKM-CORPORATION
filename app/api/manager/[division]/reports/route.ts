import { apiError, apiOk } from "@/lib/api/response";
import { authorizeDivisionManager } from "@/lib/phase10/auth";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

/**
 * GET /api/manager/[division]/reports
 * Division-scoped live analytics & staff workload only.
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
  const url = new URL(request.url);
  const from = url.searchParams.get("from")?.trim();
  const to = url.searchParams.get("to")?.trim();

  const applyRange = <T extends { gte: (c: string, v: string) => T; lte: (c: string, v: string) => T }>(q: T) => {
    let next = q;
    if (from) next = next.gte("created_at", `${from}T00:00:00Z`);
    if (to) next = next.lte("created_at", `${to}T23:59:59Z`);
    return next;
  };

  const [enqRes, leadRes, qtoRes, svcRes, prodRes, propRes, staffRes] = await Promise.all([
    applyRange(
      admin.from("enquiries").select("status,created_at").eq("division_id", divisionId).is("deleted_at", null)
    ),
    applyRange(
      admin.from("leads").select("status,assigned_to,created_at").eq("division_id", divisionId).is("deleted_at", null)
    ),
    applyRange(
      admin.from("quotations").select("status,created_at").eq("division_id", divisionId).is("deleted_at", null)
    ),
    admin.from("services").select("id,listing_status").eq("division_id", divisionId).is("deleted_at", null),
    admin.from("products").select("id,listing_status").eq("division_id", divisionId).is("deleted_at", null),
    admin.from("properties").select("id,listing_status,verification_status").eq("division_id", divisionId).is("deleted_at", null),
    admin.from("customer_profiles").select("id,full_name,role").eq("assigned_division_id", divisionId).neq("role", "customer").is("deleted_at", null),
  ]);

  const enquiries = enqRes.error ? null : (enqRes.data ?? []);
  const leads = leadRes.error ? null : (leadRes.data ?? []);
  const quotations = qtoRes.error ? null : (qtoRes.data ?? []);

  const countBy = <T extends Record<string, unknown>>(rows: T[] | null, key: keyof T) => {
    if (!rows) return null;
    const out: Record<string, number> = {};
    for (const r of rows) {
      const val = String(r[key] ?? "unknown");
      out[val] = (out[val] ?? 0) + 1;
    }
    return out;
  };

  const leadTotal = leads ? leads.length : null;
  const converted = leads ? leads.filter((l) => l.status === "converted").length : null;

  const staffWorkload = (staffRes.data ?? []).map((member) => ({
    id: member.id,
    name: member.full_name,
    role: member.role,
    assignedLeads: leads ? leads.filter((l) => l.assigned_to === member.id).length : null,
  }));

  return apiOk(
    {
      division: { slug: divisionSlug, name: divisionName },
      range: { from: from || null, to: to || null },
      enquiryStatuses: countBy(enquiries, "status"),
      leadStatuses: countBy(leads, "status"),
      quotationStatuses: countBy(quotations, "status"),
      leadConversion:
        leadTotal !== null && converted !== null
          ? {
              total: leadTotal,
              converted,
              ratePercent: leadTotal > 0 ? Math.round((converted / leadTotal) * 1000) / 10 : 0,
            }
          : null,
      catalogueActivity: {
        services: svcRes.error ? null : (svcRes.data?.length ?? 0),
        products: prodRes.error ? null : (prodRes.data?.length ?? 0),
        properties: propRes.error ? null : (propRes.data?.length ?? 0),
        verifiedProperties: propRes.error
          ? null
          : (propRes.data ?? []).filter((p) => p.verification_status === "verified").length,
      },
      staffWorkload,
      pendingMigrations: { phase7Tables: Boolean(leadRes.error || qtoRes.error) },
    },
    200
  );
}
