import { apiError, apiOk } from "@/lib/api/response";
import { getVerifiedSession } from "@/lib/auth/session";
import { hasAnyAppRole } from "@/lib/auth/roles";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

/**
 * GET /api/admin/overview
 * Real live database metrics ONLY — returns `null` for migration-pending tables.
 */
export async function GET() {
  const session = await getVerifiedSession();
  if (!session) return apiError("UNAUTHORIZED", "Authentication required.", 401);

  const role = session.profile.role;
  const isCentral = hasAnyAppRole(role, [
    "super_admin",
    "operations_admin",
    "verification_admin",
    "security_auditor",
    "analytics_viewer",
  ]);
  const isManager = role === "division_manager";

  if (!isCentral && !isManager) {
    return apiError("FORBIDDEN", "Staff access required.", 403);
  }

  const admin = createSupabaseAdminClient();
  if (!admin) return apiError("SUPABASE_UNCONFIGURED", "Supabase is not configured.", 503);

  const divScope = !isCentral && isManager ? session.profile.assignedDivisionId : null;

  const [
    divisionsRes,
    customersRes,
    staffRes,
    enquiriesRes,
    leadsRes,
    quotationsRes,
    pendingPropsRes,
    logsRes,
  ] = await Promise.all([
    admin.from("divisions").select("id,slug,name,is_active").order("sort_order"),
    admin
      .from("customer_profiles")
      .select("id")
      .eq("role", "customer")
      .is("deleted_at", null),
    admin
      .from("customer_profiles")
      .select("id")
      .neq("role", "customer")
      .is("deleted_at", null),
    (() => {
      let q = admin
        .from("enquiries")
        .select("id,division_id,status,created_at")
        .is("deleted_at", null)
        .limit(500);
      if (divScope) q = q.eq("division_id", divScope);
      return q;
    })(),
    (() => {
      let q = admin
        .from("leads")
        .select("id,division_id,status")
        .is("deleted_at", null)
        .limit(500);
      if (divScope) q = q.eq("division_id", divScope);
      return q;
    })(),
    (() => {
      let q = admin
        .from("quotations")
        .select("id,division_id,status")
        .is("deleted_at", null)
        .limit(500);
      if (divScope) q = q.eq("division_id", divScope);
      return q;
    })(),
    admin
      .from("properties")
      .select("id,verification_status")
      .in("verification_status", ["unverified", "pending_verification"])
      .is("deleted_at", null),
    admin
      .from("system_activity_logs")
      .select("id,action,entity_type,actor_role,created_at")
      .order("created_at", { ascending: false })
      .limit(8),
  ]);

  const divisions = divisionsRes.data ?? [];
  const enquiries = enquiriesRes.error ? null : (enquiriesRes.data ?? []);
  const leads = leadsRes.error ? null : (leadsRes.data ?? []);
  const quotations = quotationsRes.error ? null : (quotationsRes.data ?? []);

  const divisionActivity = divisions.map((d) => ({
    id: d.id,
    slug: d.slug,
    name: d.name,
    isActive: d.is_active,
    enquiries: enquiries
      ? enquiries.filter((e) => e.division_id === d.id).length
      : null,
    leads: leads ? leads.filter((l) => l.division_id === d.id).length : null,
    quotations: quotations
      ? quotations.filter((q) => q.division_id === d.id).length
      : null,
  }));

  const pendingApprovals = quotations
    ? quotations.filter((q) => q.status === "pending_approval").length
    : null;

  const activeLeads = leads
    ? leads.filter((l) => !["converted", "lost", "closed"].includes(l.status)).length
    : null;

  return apiOk(
    {
      scope: isCentral ? "all-divisions" : "assigned-division",
      stats: {
        totalCustomers: isCentral && !customersRes.error ? (customersRes.data?.length ?? 0) : null,
        totalStaff: isCentral && !staffRes.error ? (staffRes.data?.length ?? 0) : null,
        totalEnquiries: enquiries ? enquiries.length : null,
        activeLeads,
        totalQuotations: quotations ? quotations.length : null,
        pendingApprovals,
        pendingPropertyVerifications: pendingPropsRes.error
          ? null
          : (pendingPropsRes.data?.length ?? 0),
      },
      pendingMigrations: {
        phase7Tables: Boolean(leadsRes.error || quotationsRes.error),
      },
      divisionActivity,
      recentActivity: isCentral && !logsRes.error ? (logsRes.data ?? []) : [],
    },
    200
  );
}
