import { z } from "zod";
import { apiError, apiOk } from "@/lib/api/response";
import { getVerifiedSession } from "@/lib/auth/session";
import { hasAnyAppRole } from "@/lib/auth/roles";
import { writeActivityLog } from "@/lib/repositories/phase7.helpers";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import type { Database } from "@/lib/supabase/types";

export const dynamic = "force-dynamic";

const updateDivisionSchema = z.object({
  id: z.string().uuid(),
  isActive: z.boolean().optional(),
  description: z.string().trim().min(10).max(500).optional(),
  categoryLabel: z.string().trim().min(2).max(120).optional(),
  acceptsPublicEnquiries: z.boolean().optional(),
  complianceNotice: z.string().trim().max(500).optional().nullable(),
  seoTitle: z.string().trim().max(120).optional().nullable(),
  seoDescription: z.string().trim().max(240).optional().nullable(),
});

export async function GET() {
  const session = await getVerifiedSession();
  if (!session) return apiError("UNAUTHORIZED", "Authentication required.", 401);

  if (
    !hasAnyAppRole(session.profile.role, [
      "super_admin",
      "operations_admin",
      "security_auditor",
      "analytics_viewer",
    ])
  ) {
    return apiError("FORBIDDEN", "Central administrator access required.", 403);
  }

  const admin = createSupabaseAdminClient();
  if (!admin) return apiError("SUPABASE_UNCONFIGURED", "Supabase is not configured.", 503);

  const [divRes, settingsRes, managersRes, enquiriesRes] = await Promise.all([
    admin.from("divisions").select("*").order("sort_order"),
    admin.from("division_settings").select("*"),
    admin
      .from("customer_profiles")
      .select("id,full_name,assigned_division_id,is_active")
      .eq("role", "division_manager")
      .is("deleted_at", null),
    admin.from("enquiries").select("division_id").is("deleted_at", null),
  ]);

  if (divRes.error) return apiError("FETCH_FAILED", "Unable to load divisions.", 500);

  const items = (divRes.data ?? []).map((d) => ({
    ...d,
    settings: (settingsRes.data ?? []).find((s) => s.division_id === d.id) ?? null,
    managers: (managersRes.data ?? []).filter((m) => m.assigned_division_id === d.id),
    enquiriesCount: (enquiriesRes.data ?? []).filter((e) => e.division_id === d.id).length,
  }));

  return apiOk({ items }, 200);
}

/**
 * PATCH /api/admin/divisions
 * Never deletes divisions containing business records; allows safe updates & activation toggles.
 */
export async function PATCH(request: Request) {
  const session = await getVerifiedSession();
  if (!session) return apiError("UNAUTHORIZED", "Authentication required.", 401);

  if (!hasAnyAppRole(session.profile.role, ["super_admin", "operations_admin"])) {
    return apiError("FORBIDDEN", "Central administrator access required.", 403);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return apiError("INVALID_JSON", "Invalid JSON.", 400);
  }

  const parsed = updateDivisionSchema.safeParse(body);
  if (!parsed.success) {
    return apiError("VALIDATION_FAILED", "Invalid division fields.", 400, parsed.error.flatten().fieldErrors);
  }

  const admin = createSupabaseAdminClient();
  if (!admin) return apiError("SUPABASE_UNCONFIGURED", "Supabase is not configured.", 503);

  const divPatch: Database["public"]["Tables"]["divisions"]["Update"] = {};
  if (parsed.data.isActive !== undefined) divPatch.is_active = parsed.data.isActive;
  if (parsed.data.description !== undefined) divPatch.description = parsed.data.description;
  if (parsed.data.categoryLabel !== undefined) divPatch.category_label = parsed.data.categoryLabel;

  if (Object.keys(divPatch).length > 0) {
    const { error } = await admin.from("divisions").update(divPatch).eq("id", parsed.data.id);
    if (error) return apiError("UPDATE_FAILED", "Unable to update division.", 500);
  }

  const setPatch: Database["public"]["Tables"]["division_settings"]["Update"] = {};
  if (parsed.data.acceptsPublicEnquiries !== undefined) {
    setPatch.accepts_public_enquiries = parsed.data.acceptsPublicEnquiries;
  }
  if (parsed.data.complianceNotice !== undefined) setPatch.compliance_notice = parsed.data.complianceNotice;
  if (parsed.data.seoTitle !== undefined) setPatch.seo_title = parsed.data.seoTitle;
  if (parsed.data.seoDescription !== undefined) setPatch.seo_description = parsed.data.seoDescription;

  if (Object.keys(setPatch).length > 0) {
    const { error } = await admin
      .from("division_settings")
      .update(setPatch)
      .eq("division_id", parsed.data.id);
    if (error) return apiError("UPDATE_FAILED", "Unable to update division settings.", 500);
  }

  await writeActivityLog({
    actorId: session.user.id,
    actorRole: session.profile.role,
    divisionId: parsed.data.id,
    action: "division_updated",
    entityType: "division",
    entityId: parsed.data.id,
    metadata: { updatedFields: [...Object.keys(divPatch), ...Object.keys(setPatch)] },
  });

  return apiOk({ updated: true }, 200);
}
