import { apiError, apiOk } from "@/lib/api/response";
import { authorizeDivisionManager } from "@/lib/phase10/auth";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

interface DerivedTask {
  id: string;
  category: "enquiry" | "lead_followup" | "property_verification" | "catalogue_draft";
  title: string;
  detail: string;
  priority: "high" | "medium" | "low";
  href: string;
  createdAt: string;
}

/**
 * GET /api/manager/[division]/tasks
 * Honest, live-derived operational task queue (zero synthetic tasks or duplicate tables).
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

  const { divisionId, divisionSlug } = auth.ctx;

  const [enqRes, leadRes, propRes, svcRes, prodRes] = await Promise.all([
    admin
      .from("enquiries")
      .select("id,reference_code,full_name,status,created_at")
      .eq("division_id", divisionId)
      .in("status", ["new", "reviewing"])
      .is("deleted_at", null)
      .order("created_at", { ascending: false })
      .limit(20),
    admin
      .from("leads")
      .select("id,reference_code,customer_name,follow_up_date,priority,created_at")
      .eq("division_id", divisionId)
      .eq("status", "follow_up_required")
      .is("deleted_at", null)
      .order("follow_up_date", { ascending: true })
      .limit(20),
    divisionSlug === "realty"
      ? admin
          .from("properties")
          .select("id,title,verification_status,created_at")
          .eq("division_id", divisionId)
          .in("verification_status", ["unverified", "pending_verification"])
          .is("deleted_at", null)
          .limit(20)
      : Promise.resolve({ data: [], error: null }),
    admin
      .from("services")
      .select("id,title,created_at")
      .eq("division_id", divisionId)
      .eq("listing_status", "draft")
      .is("deleted_at", null)
      .limit(10),
    admin
      .from("products")
      .select("id,title,created_at")
      .eq("division_id", divisionId)
      .eq("listing_status", "draft")
      .is("deleted_at", null)
      .limit(10),
  ]);

  const tasks: DerivedTask[] = [];

  for (const e of enqRes.data ?? []) {
    tasks.push({
      id: `enq-${e.id}`,
      category: "enquiry",
      title: `Review ${e.status} enquiry ${e.reference_code}`,
      detail: `Submitted by ${e.full_name}`,
      priority: e.status === "new" ? "high" : "medium",
      href: "/admin/enquiries",
      createdAt: e.created_at,
    });
  }

  if (!leadRes.error) {
    for (const l of leadRes.data ?? []) {
      tasks.push({
        id: `lead-${l.id}`,
        category: "lead_followup",
        title: `Follow up lead ${l.reference_code}`,
        detail: `${l.customer_name}${l.follow_up_date ? ` • Due ${l.follow_up_date}` : ""}`,
        priority: l.priority === "urgent" || l.priority === "high" ? "high" : "medium",
        href: `/admin/leads/${l.id}`,
        createdAt: l.created_at,
      });
    }
  }

  for (const p of propRes.data ?? []) {
    tasks.push({
      id: `prop-${p.id}`,
      category: "property_verification",
      title: `Awaiting RERA verification: ${p.title}`,
      detail: `Status: ${p.verification_status.replace(/_/g, " ")}`,
      priority: "high",
      href: `/manager/${divisionSlug}?tab=catalogue`,
      createdAt: p.created_at,
    });
  }

  for (const s of svcRes.data ?? []) {
    tasks.push({
      id: `svc-${s.id}`,
      category: "catalogue_draft",
      title: `Publish or review draft service: ${s.title}`,
      detail: "Draft service record",
      priority: "low",
      href: `/manager/${divisionSlug}?tab=catalogue`,
      createdAt: s.created_at,
    });
  }

  for (const pr of prodRes.data ?? []) {
    tasks.push({
      id: `prod-${pr.id}`,
      category: "catalogue_draft",
      title: `Publish or review draft product: ${pr.title}`,
      detail: "Draft product record",
      priority: "low",
      href: `/manager/${divisionSlug}?tab=catalogue`,
      createdAt: pr.created_at,
    });
  }

  return apiOk(
    {
      items: tasks,
      pendingMigrations: { phase7Tables: Boolean(leadRes.error) },
    },
    200
  );
}
