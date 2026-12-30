import { z } from "zod";
import { apiError, apiOk } from "@/lib/api/response";
import { getVerifiedSession } from "@/lib/auth/session";
import { hasAnyAppRole } from "@/lib/auth/roles";
import { writeActivityLog } from "@/lib/repositories/phase7.helpers";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

const settingsUpdateSchema = z.object({
  companyName: z.string().trim().min(2).max(120),
  tagline: z.string().trim().min(2).max(160),
  headquartersLocation: z.string().trim().min(2).max(180),
  publicPhone: z.string().trim().max(30).nullable().optional(),
  publicEmail: z.email().max(160).nullable().optional().or(z.literal("")),
  publicWhatsapp: z.string().trim().max(40).nullable().optional(),
});

export async function GET() {
  const session = await getVerifiedSession();
  if (!session) return apiError("UNAUTHORIZED", "Authentication required.", 401);

  if (!hasAnyAppRole(session.profile.role, ["super_admin", "operations_admin", "security_auditor"])) {
    return apiError("FORBIDDEN", "Central administrator access required.", 403);
  }

  const admin = createSupabaseAdminClient();
  if (!admin) return apiError("SUPABASE_UNCONFIGURED", "Supabase is not configured.", 503);

  const { data, error } = await admin
    .from("company_settings")
    .select("*")
    .eq("singleton_key", "pkm_primary")
    .maybeSingle();

  if (error || !data) return apiError("FETCH_FAILED", "Unable to load company settings.", 500);
  return apiOk({ settings: data }, 200);
}

/**
 * PATCH /api/admin/settings
 * Strictly `super_admin` ONLY. Preserves `enquiry_mode = 'direct_quotation'` (zero payments).
 */
export async function PATCH(request: Request) {
  const session = await getVerifiedSession();
  if (!session) return apiError("UNAUTHORIZED", "Authentication required.", 401);

  if (session.profile.role !== "super_admin") {
    return apiError("FORBIDDEN", "Only super_admin may update company settings.", 403);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return apiError("INVALID_JSON", "Invalid JSON.", 400);
  }

  const parsed = settingsUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return apiError("VALIDATION_FAILED", "Please check company settings fields.", 400, parsed.error.flatten().fieldErrors);
  }

  const admin = createSupabaseAdminClient();
  if (!admin) return apiError("SUPABASE_UNCONFIGURED", "Supabase is not configured.", 503);

  const { data, error } = await admin
    .from("company_settings")
    .update({
      company_name: parsed.data.companyName,
      tagline: parsed.data.tagline,
      headquarters_location: parsed.data.headquartersLocation,
      public_phone: parsed.data.publicPhone || null,
      public_email: parsed.data.publicEmail || null,
      public_whatsapp: parsed.data.publicWhatsapp || null,
    })
    .eq("singleton_key", "pkm_primary")
    .select("*")
    .single();

  if (error || !data) return apiError("UPDATE_FAILED", "Unable to update company settings.", 500);

  await writeActivityLog({
    actorId: session.user.id,
    actorRole: session.profile.role,
    action: "company_settings_updated",
    entityType: "company_settings",
    entityId: data.id,
  });

  return apiOk({ settings: data }, 200);
}
