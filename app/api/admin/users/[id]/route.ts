import { z } from "zod";
import { apiError, apiOk } from "@/lib/api/response";
import { getVerifiedSession } from "@/lib/auth/session";
import { hasAnyAppRole } from "@/lib/auth/roles";
import { writeActivityLog } from "@/lib/repositories/phase7.helpers";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import type { Database } from "@/lib/supabase/types";

export const dynamic = "force-dynamic";

const adminUserUpdateSchema = z
  .object({
    role: z
      .enum([
        "super_admin",
        "operations_admin",
        "verification_admin",
        "security_auditor",
        "analytics_viewer",
        "division_manager",
        "customer",
      ])
      .optional(),
    assignedDivisionId: z.string().uuid().nullable().optional(),
    isActive: z.boolean().optional(),
  })
  .refine(
    (d) => d.role !== "division_manager" || Boolean(d.assignedDivisionId),
    {
      message: "A division must be assigned when setting role to division_manager.",
      path: ["assignedDivisionId"],
    }
  );

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getVerifiedSession();
  if (!session) return apiError("UNAUTHORIZED", "Authentication required.", 401);

  if (!hasAnyAppRole(session.profile.role, ["super_admin", "operations_admin", "security_auditor"])) {
    return apiError("FORBIDDEN", "Central administrator access required.", 403);
  }

  const { id } = await context.params;
  const admin = createSupabaseAdminClient();
  if (!admin) return apiError("SUPABASE_UNCONFIGURED", "Supabase is not configured.", 503);

  const [profileRes, authUserRes, divisionsRes, enquiriesRes] = await Promise.all([
    admin.from("customer_profiles").select("*").eq("id", id).is("deleted_at", null).maybeSingle(),
    admin.auth.admin.getUserById(id),
    admin.from("divisions").select("id,slug,name").order("sort_order"),
    admin.from("enquiries").select("id,reference_code,status,created_at").eq("customer_profile_id", id).is("deleted_at", null).order("created_at", { ascending: false }).limit(10),
  ]);

  if (profileRes.error || !profileRes.data) {
    return apiError("NOT_FOUND", "User profile not found.", 404);
  }

  return apiOk(
    {
      user: {
        ...profileRes.data,
        email: authUserRes.data?.user?.email ?? "",
      },
      divisions: divisionsRes.data ?? [],
      enquiries: enquiriesRes.data ?? [],
    },
    200
  );
}

/**
 * PATCH /api/admin/users/[id]
 * Strictly `super_admin` ONLY for role, division assignment, and account activation.
 * Prevents self-demotion or self-deactivation lockouts.
 */
export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getVerifiedSession();
  if (!session) return apiError("UNAUTHORIZED", "Authentication required.", 401);

  if (session.profile.role !== "super_admin") {
    return apiError("FORBIDDEN", "Only super_admin may modify user roles, divisions, or account status.", 403);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return apiError("INVALID_JSON", "Invalid JSON.", 400);
  }

  const parsed = adminUserUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return apiError("VALIDATION_FAILED", parsed.error.issues[0]?.message ?? "Invalid payload.", 400);
  }

  const { id } = await context.params;

  if (id === session.user.id) {
    if (parsed.data.role && parsed.data.role !== "super_admin") {
      return apiError("SELF_LOCKOUT_BLOCKED", "You cannot demote your own super_admin account.", 400);
    }
    if (parsed.data.isActive === false) {
      return apiError("SELF_LOCKOUT_BLOCKED", "You cannot deactivate your own account.", 400);
    }
  }

  const admin = createSupabaseAdminClient();
  if (!admin) return apiError("SUPABASE_UNCONFIGURED", "Supabase is not configured.", 503);

  const { data: existing } = await admin
    .from("customer_profiles")
    .select("id,role,assigned_division_id,is_active")
    .eq("id", id)
    .is("deleted_at", null)
    .maybeSingle();

  if (!existing) return apiError("NOT_FOUND", "User not found.", 404);

  const patch: Database["public"]["Tables"]["customer_profiles"]["Update"] = {};
  if (parsed.data.role !== undefined) {
    patch.role = parsed.data.role;
    if (parsed.data.role !== "division_manager") {
      patch.assigned_division_id = null;
    }
  }
  if (parsed.data.assignedDivisionId !== undefined && (parsed.data.role ?? existing.role) === "division_manager") {
    patch.assigned_division_id = parsed.data.assignedDivisionId;
  }
  if (parsed.data.isActive !== undefined) patch.is_active = parsed.data.isActive;

  const { data: updated, error } = await admin
    .from("customer_profiles")
    .update(patch)
    .eq("id", id)
    .select("id,role,assigned_division_id,is_active,updated_at")
    .single();

  if (error || !updated) {
    return apiError("UPDATE_FAILED", "Unable to update user permissions.", 500);
  }

  await writeActivityLog({
    actorId: session.user.id,
    actorRole: session.profile.role,
    divisionId: updated.assigned_division_id,
    action: "user_permissions_updated",
    entityType: "customer_profile",
    entityId: id,
    metadata: {
      previousRole: existing.role,
      newRole: updated.role,
      previousActive: existing.is_active,
      newActive: updated.is_active,
    },
  });

  return apiOk({ user: updated }, 200);
}
