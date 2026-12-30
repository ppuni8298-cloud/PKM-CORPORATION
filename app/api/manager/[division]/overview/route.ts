import { apiError, apiOk } from "@/lib/api/response";
import { authorizeDivisionManager } from "@/lib/phase10/auth";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

/**
 * GET /api/manager/[division]/overview
 * Strictly scoped live metrics for one official PKM division.
 */
export async function GET(
  _request: Request,
  context: { params: Promise<{ division: string }> }
) {
  const { division } = await context.params;
  const auth = await authorizeDivisionManager(division);
  if (!auth.ok) return apiError(auth.code, auth.message, auth.status);

  const admin = createSupabaseAdminClient();
  if (!admin) return apiError("SUPABASE_UNCONFIGURED", "Supabase is not configured.", 503);

  const { divisionId, divisionSlug, divisionName, divisionIsActive, config } = auth.ctx;

  const [
    enqRes,
    leadRes,
    qtoRes,
    staffRes,
    svcRes,
    prodRes,
    propRes,
    logsRes,
  ] = await Promise.all([
    admin
      .from("enquiries")
      .select("id,reference_code,status,full_name,enquiry_intent,created_at")
      .eq("division_id", divisionId)
      .is("deleted_at", null)
      .order("created_at", { ascending: false })
      .limit(200),
    admin
      .from("leads")
      .select("id,status,priority,follow_up_date")
      .eq("division_id", divisionId)
      .is("deleted_at", null)
      .limit(500),
    admin
      .from("quotations")
      .select("id,status,created_at")
      .eq("division_id", divisionId)
      .is("deleted_at", null)
      .limit(500),
    admin
      .from("customer_profiles")
      .select("id,full_name,role,is_active")
      .eq("assigned_division_id", divisionId)
      .eq("is_active", true)
      .is("deleted_at", null),
    admin
      .from("services")
      .select("id,listing_status")
      .eq("division_id", divisionId)
      .is("deleted_at", null),
    admin
      .from("products")
      .select("id,listing_status")
      .eq("division_id", divisionId)
      .is("deleted_at", null),
    admin
      .from("properties")
      .select("id,listing_status,verification_status")
      .eq("division_id", divisionId)
      .is("deleted_at", null),
    admin
      .from("system_activity_logs")
      .select("id,action,entity_type,actor_role,created_at")
      .eq("division_id", divisionId)
      .order("created_at", { ascending: false })
      .limit(10),
  ]);

  const enquiries = enqRes.error ? null : (enqRes.data ?? []);
  const leads = leadRes.error ? null : (leadRes.data ?? []);
  const quotations = qtoRes.error ? null : (qtoRes.data ?? []);
  const services = svcRes.error ? null : (svcRes.data ?? []);
  const products = prodRes.error ? null : (prodRes.data ?? []);
  const properties = propRes.error ? null : (propRes.data ?? []);

  const phase7Pending = Boolean(leadRes.error || qtoRes.error);

  const countBy = <T extends Record<string, unknown>>(rows: T[] | null, key: keyof T) => {
    if (!rows) return null;
    const out: Record<string, number> = {};
    for (const r of rows) {
      const k = String(r[key] ?? "unknown");
      out[k] = (out[k] ?? 0) + 1;
    }
    return out;
  };

  // Real monthly enquiry trend for last 6 months (zero fabricated points)
  const monthlyTrend: Array<{ month: string; enquiries: number }> = [];
  if (enquiries) {
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i, 1));
      const key = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
      const label = d.toLocaleString("en-IN", { month: "short", year: "2-digit", timeZone: "UTC" });
      const count = enquiries.filter((e) => e.created_at.startsWith(key)).length;
      monthlyTrend.push({ month: label, enquiries: count });
    }
  }

  const pendingTasksCount =
    (enquiries ? enquiries.filter((e) => e.status === "new" || e.status === "reviewing").length : 0) +
    (leads ? leads.filter((l) => l.status === "follow_up_required").length : 0) +
    (properties
      ? properties.filter((p) => p.verification_status === "unverified" || p.verification_status === "pending_verification").length
      : 0);

  return apiOk(
    {
      division: {
        id: divisionId,
        slug: divisionSlug,
        name: divisionName,
        isActive: divisionIsActive,
        primaryKind: config.primaryKind,
      },
      stats: {
        totalEnquiries: enquiries ? enquiries.length : null,
        newEnquiries: enquiries ? enquiries.filter((e) => e.status === "new").length : null,
        totalLeads: leads ? leads.length : null,
        activeLeads: leads ? leads.filter((l) => !["converted", "lost", "closed"].includes(l.status)).length : null,
        totalQuotations: quotations ? quotations.length : null,
        pendingQuotations: quotations ? quotations.filter((q) => q.status === "draft" || q.status === "pending_approval").length : null,
        staffCount: staffRes.error ? null : (staffRes.data?.length ?? 0),
        catalogueTotal:
          services === null && products === null && properties === null
            ? null
            : (services?.length ?? 0) + (products?.length ?? 0) + (properties?.length ?? 0),
        pendingPropertyVerifications:
          divisionSlug === "realty" && properties
            ? properties.filter((p) => p.verification_status === "unverified" || p.verification_status === "pending_verification").length
            : null,
        pendingTasksCount,
      },
      catalogueBreakdown: {
        services: services ? services.length : null,
        products: products ? products.length : null,
        properties: properties ? properties.length : null,
        verifiedProperties: properties ? properties.filter((p) => p.verification_status === "verified").length : null,
      },
      quotationStatuses: countBy(quotations, "status"),
      enquiryStatuses: countBy(enquiries, "status"),
      monthlyTrend,
      recentEnquiries: enquiries ? enquiries.slice(0, 5) : [],
      recentActivity: logsRes.error ? [] : (logsRes.data ?? []),
      pendingMigrations: { phase7Tables: phase7Pending },
    },
    200
  );
}
