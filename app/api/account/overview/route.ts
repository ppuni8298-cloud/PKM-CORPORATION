import { apiError, apiOk } from "@/lib/api/response";
import { getVerifiedSession } from "@/lib/auth/session";
import { CUSTOMER_VISIBLE_QUOTATION_STATUSES } from "@/lib/phase7/constants";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

/**
 * Live Customer Dashboard Overview API.
 * Strictly returns verified live counts & records for the authenticated user ONLY.
 * Uses `null` (never fake `0` or invented stats) when a migration-dependent table
 * is not yet applied.
 */
export async function GET() {
  const session = await getVerifiedSession();
  if (!session) return apiError("UNAUTHORIZED", "Authentication required.", 401);

  const supabase = await createSupabaseServerClient();
  if (!supabase) return apiError("SUPABASE_UNCONFIGURED", "Supabase is not configured.", 503);

  const userId = session.user.id;

  // Live enquiries (Phase 5 table — LIVE)
  const enqRes = await supabase
    .from("enquiries")
    .select("id,reference_code,status,created_at")
    .eq("customer_profile_id", userId)
    .is("deleted_at", null)
    .order("created_at", { ascending: false })
    .limit(5);

  const enqCountRes = await supabase
    .from("enquiries")
    .select("id")
    .eq("customer_profile_id", userId)
    .is("deleted_at", null);

  // Live documents (Phase 5 media_metadata — LIVE)
  const docRes = await supabase
    .from("media_metadata")
    .select("id,object_path,original_filename,created_at")
    .eq("bucket_id", "customer-documents")
    .eq("uploaded_by", userId)
    .is("deleted_at", null)
    .order("created_at", { ascending: false })
    .limit(50);

  const ownDocs = (docRes.data ?? []).filter(
    (d) => d.object_path.startsWith(`${userId}/`) && !d.object_path.startsWith(`${userId}/avatar-`)
  );

  // Migration-dependent Phase 7 quotations
  const qRes = await supabase
    .from("quotations")
    .select("id,reference_code,title,status,created_at")
    .eq("customer_profile_id", userId)
    .in("status", [...CUSTOMER_VISIBLE_QUOTATION_STATUSES])
    .is("deleted_at", null)
    .order("created_at", { ascending: false })
    .limit(20);

  // Migration-dependent Phase 7 notifications
  const nRes = await supabase
    .from("notifications")
    .select("id,title,is_read,created_at,action_href")
    .eq("recipient_user_id", userId)
    .order("created_at", { ascending: false })
    .limit(10);

  // Migration-dependent Phase 8 saved items
  const sRes = await supabase
    .from("customer_saved_items")
    .select("id")
    .eq("customer_profile_id", userId);

  const pendingQuotations = qRes.error
    ? null
    : (qRes.data ?? []).filter((q) => ["sent", "viewed"].includes(q.status)).length;

  const recentActivity: Array<{
    id: string;
    kind: "enquiry" | "quotation" | "document" | "notification";
    title: string;
    subtitle: string;
    href: string;
    createdAt: string;
  }> = [];

  for (const e of enqRes.data ?? []) {
    recentActivity.push({
      id: `enq-${e.id}`,
      kind: "enquiry",
      title: `Enquiry ${e.reference_code}`,
      subtitle: `Status: ${e.status}`,
      href: "/account/enquiries",
      createdAt: e.created_at,
    });
  }
  for (const d of ownDocs.slice(0, 3)) {
    recentActivity.push({
      id: `doc-${d.id}`,
      kind: "document",
      title: d.original_filename,
      subtitle: "Private document uploaded",
      href: "/account/documents",
      createdAt: d.created_at,
    });
  }
  if (!qRes.error) {
    for (const q of (qRes.data ?? []).slice(0, 3)) {
      recentActivity.push({
        id: `qto-${q.id}`,
        kind: "quotation",
        title: `${q.reference_code} — ${q.title}`,
        subtitle: `Status: ${q.status}`,
        href: `/account/quotations/${q.id}`,
        createdAt: q.created_at,
      });
    }
  }

  recentActivity.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  return apiOk(
    {
      stats: {
        enquiriesTotal: enqCountRes.error ? null : (enqCountRes.data?.length ?? 0),
        quotationsTotal: qRes.error ? null : (qRes.data?.length ?? 0),
        quotationsAwaitingResponse: pendingQuotations,
        unreadNotifications: nRes.error
          ? null
          : (nRes.data ?? []).filter((n) => !n.is_read).length,
        documentsTotal: docRes.error ? null : ownDocs.length,
        savedItemsTotal: sRes.error ? null : (sRes.data?.length ?? 0),
      },
      pendingMigrations: {
        phase7QuotationsAndNotifications: Boolean(qRes.error || nRes.error),
        phase8SavedItems: Boolean(sRes.error),
      },
      recentActivity: recentActivity.slice(0, 6),
    },
    200
  );
}
