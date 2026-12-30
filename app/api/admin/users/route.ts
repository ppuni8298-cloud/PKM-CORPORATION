import { apiError, apiOk } from "@/lib/api/response";
import { getVerifiedSession } from "@/lib/auth/session";
import { hasAnyAppRole } from "@/lib/auth/roles";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import type { AppRole } from "@/lib/supabase/types";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const session = await getVerifiedSession();
  if (!session) return apiError("UNAUTHORIZED", "Authentication required.", 401);

  if (
    !hasAnyAppRole(session.profile.role, [
      "super_admin",
      "operations_admin",
      "security_auditor",
    ])
  ) {
    return apiError("FORBIDDEN", "Central administrator access required.", 403);
  }

  const admin = createSupabaseAdminClient();
  if (!admin) return apiError("SUPABASE_UNCONFIGURED", "Supabase is not configured.", 503);

  const url = new URL(request.url);
  const roleFilter = url.searchParams.get("role")?.trim();
  const search = url.searchParams.get("search")?.trim().toLowerCase();

  let query = admin
    .from("customer_profiles")
    .select("id,full_name,company_name,phone,role,assigned_division_id,customer_type,is_active,created_at,updated_at")
    .is("deleted_at", null)
    .order("created_at", { ascending: false })
    .limit(200);

  if (roleFilter && roleFilter !== "all") {
    query = query.eq("role", roleFilter as AppRole);
  }

  const [profilesRes, divisionsRes, usersRes] = await Promise.all([
    query,
    admin.from("divisions").select("id,slug,name"),
    admin.auth.admin.listUsers({ page: 1, perPage: 200 }),
  ]);

  if (profilesRes.error) {
    return apiError("FETCH_FAILED", "Unable to load users.", 500);
  }

  const emailMap = new Map<string, string>();
  for (const u of usersRes.data?.users ?? []) {
    if (u.email) emailMap.set(u.id, u.email);
  }

  const divMap = new Map<string, string>();
  for (const d of divisionsRes.data ?? []) {
    divMap.set(d.id, d.name);
  }

  const items = (profilesRes.data ?? [])
    .map((p) => ({
      ...p,
      email: emailMap.get(p.id) ?? "",
      division_name: p.assigned_division_id ? divMap.get(p.assigned_division_id) ?? null : null,
    }))
    .filter((p) => {
      if (!search) return true;
      return (
        p.full_name.toLowerCase().includes(search) ||
        p.email.toLowerCase().includes(search) ||
        (p.company_name ?? "").toLowerCase().includes(search)
      );
    });

  return apiOk({ items, divisions: divisionsRes.data ?? [] }, 200);
}
