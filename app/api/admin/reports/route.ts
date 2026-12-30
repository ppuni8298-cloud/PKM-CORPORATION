import { apiError, apiOk } from "@/lib/api/response";
import { getVerifiedSession } from "@/lib/auth/session";
import { hasAnyAppRole } from "@/lib/auth/roles";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const session = await getVerifiedSession();
  if (!session) return apiError("UNAUTHORIZED", "Authentication required.", 401);

  if (
    !hasAnyAppRole(session.profile.role, [
      "super_admin",
      "operations_admin",
      "analytics_viewer",
      "security_auditor",
    ])
  ) {
    return apiError("FORBIDDEN", "Analytics access required.", 403);
  }

  const admin = createSupabaseAdminClient();
  if (!admin) return apiError("SUPABASE_UNCONFIGURED", "Supabase is not configured.", 503);

  const url = new URL(request.url);
  const from = url.searchParams.get("from")?.trim();
  const to = url.searchParams.get("to")?.trim();

  const applyRange = <T extends { gte: (c: string, v: string) => T; lte: (c: string, v: string) => T }>(q: T) => {
    let next = q;
    if (from) next = next.gte("created_at", `${from}T00:00:00Z`);
    if (to) next = next.lte("created_at", `${to}T23:59:59Z`);
    return next;
  };

  const [divRes, enqRes, leadRes, qtoRes, custRes, svcRes, prodRes, propRes] =
    await Promise.all([
      admin.from("divisions").select("id,slug,name").order("sort_order"),
      applyRange(admin.from("enquiries").select("division_id,status,created_at").is("deleted_at", null)),
      applyRange(admin.from("leads").select("division_id,status,created_at").is("deleted_at", null)),
      applyRange(admin.from("quotations").select("division_id,status,created_at").is("deleted_at", null)),
      applyRange(admin.from("customer_profiles").select("created_at").eq("role", "customer").is("deleted_at", null)),
      admin.from("services").select("id,listing_status").is("deleted_at", null),
      admin.from("products").select("id,listing_status").is("deleted_at", null),
      admin.from("properties").select("id,listing_status,verification_status").is("deleted_at", null),
    ]);

  const divisions = divRes.data ?? [];
  const enquiries = enqRes.error ? null : (enqRes.data ?? []);
  const leads = leadRes.error ? null : (leadRes.data ?? []);
  const quotations = qtoRes.error ? null : (qtoRes.data ?? []);

  const divisionBreakdown = divisions.map((d) => ({
    slug: d.slug,
    name: d.name,
    enquiries: enquiries ? enquiries.filter((e) => e.division_id === d.id).length : null,
    leads: leads ? leads.filter((l) => l.division_id === d.id).length : null,
    quotations: quotations ? quotations.filter((q) => q.division_id === d.id).length : null,
  }));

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
  const convertedLeads = leads ? leads.filter((l) => l.status === "converted").length : null;

  return apiOk(
    {
      range: { from: from || null, to: to || null },
      divisionBreakdown,
      enquiryStatuses: countBy(enquiries, "status"),
      leadStatuses: countBy(leads, "status"),
      quotationStatuses: countBy(quotations, "status"),
      leadConversion:
        leadTotal !== null && convertedLeads !== null
          ? {
              total: leadTotal,
              converted: convertedLeads,
              ratePercent: leadTotal > 0 ? Math.round((convertedLeads / leadTotal) * 1000) / 10 : 0,
            }
          : null,
      customerGrowthCount: custRes.error ? null : (custRes.data?.length ?? 0),
      catalogueActivity: {
        services: svcRes.error ? null : (svcRes.data?.length ?? 0),
        products: prodRes.error ? null : (prodRes.data?.length ?? 0),
        properties: propRes.error ? null : (propRes.data?.length ?? 0),
        verifiedProperties: propRes.error
          ? null
          : (propRes.data ?? []).filter((p) => p.verification_status === "verified").length,
      },
      pendingMigrations: {
        phase7Tables: Boolean(leadRes.error || qtoRes.error),
      },
    },
    200
  );
}
