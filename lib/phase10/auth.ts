import "server-only";
import { redirect } from "next/navigation";
import { getVerifiedSession, requireAuth, type VerifiedSessionContext } from "@/lib/auth/session";
import { hasAnyAppRole } from "@/lib/auth/roles";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import {
  getDivisionWorkspaceConfig,
  type DivisionWorkspaceConfig,
  type OfficialDivisionSlug,
} from "./divisions";

export interface AuthorizedDivisionContext {
  session: VerifiedSessionContext;
  divisionId: string;
  divisionName: string;
  divisionSlug: OfficialDivisionSlug;
  divisionIsActive: boolean;
  config: DivisionWorkspaceConfig;
  isCentralAdmin: boolean;
  canMutateDivisionData: boolean;
  canVerifyProperties: boolean;
}

export type DivisionAuthResult =
  | { ok: true; ctx: AuthorizedDivisionContext }
  | { ok: false; status: 401 | 403 | 404 | 503; code: string; message: string };

/**
 * Server-side authorization guard for `/api/manager/[division]/*`.
 *
 * Security invariants:
 * - Resolves `division_id` strictly from the URL slug in `public.divisions` — NEVER trusts client-supplied `division_id`.
 * - Verifies identity via `auth.getUser()` and authoritative `customer_profiles.role`.
 * - Customers are ALWAYS denied (403).
 * - `division_manager` MUST have non-null `assignedDivisionId === division.id` (strict cross-division isolation).
 * - Central oversight roles retain authorized cross-division access.
 */
export async function authorizeDivisionManager(
  slug: string
): Promise<DivisionAuthResult> {
  const config = getDivisionWorkspaceConfig(slug);
  if (!config) {
    return { ok: false, status: 404, code: "UNKNOWN_DIVISION", message: "Division workspace not found." };
  }

  const session = await getVerifiedSession();
  if (!session) {
    return { ok: false, status: 401, code: "UNAUTHORIZED", message: "Authentication required." };
  }

  const role = session.profile.role;
  const isCentralAdmin = hasAnyAppRole(role, [
    "super_admin",
    "operations_admin",
    "verification_admin",
    "security_auditor",
    "analytics_viewer",
  ]);
  const isManager = role === "division_manager";

  if (!isCentralAdmin && !isManager) {
    return {
      ok: false,
      status: 403,
      code: "FORBIDDEN",
      message: "Division manager or central administrator access required.",
    };
  }

  const admin = createSupabaseAdminClient();
  if (!admin) {
    return { ok: false, status: 503, code: "SUPABASE_UNCONFIGURED", message: "Supabase is not configured." };
  }

  const { data: divRow, error } = await admin
    .from("divisions")
    .select("id,slug,name,is_active")
    .eq("slug", config.slug)
    .maybeSingle();

  if (error || !divRow) {
    return { ok: false, status: 404, code: "DIVISION_NOT_FOUND", message: "Division record not found in database." };
  }

  if (!isCentralAdmin) {
    if (!session.profile.assignedDivisionId || session.profile.assignedDivisionId !== divRow.id) {
      return {
        ok: false,
        status: 403,
        code: "CROSS_DIVISION_DENIED",
        message: `Access denied. You are not assigned to ${divRow.name}.`,
      };
    }
  }

  const canMutateDivisionData =
    hasAnyAppRole(role, ["super_admin", "operations_admin"]) ||
    (isManager && session.profile.assignedDivisionId === divRow.id);

  const canVerifyProperties =
    config.slug === "realty" &&
    hasAnyAppRole(role, ["super_admin", "verification_admin"]);

  return {
    ok: true,
    ctx: {
      session,
      divisionId: divRow.id,
      divisionName: divRow.name,
      divisionSlug: config.slug,
      divisionIsActive: divRow.is_active,
      config,
      isCentralAdmin,
      canMutateDivisionData,
      canVerifyProperties,
    },
  };
}

/**
 * Server Component page guard for `/manager/[division]`.
 */
export async function requireDivisionManagerPage(
  slug: string
): Promise<AuthorizedDivisionContext> {
  const session = await requireAuth(`/manager/${slug}`);
  const result = await authorizeDivisionManager(slug);

  if (!result.ok) {
    if (result.status === 401) {
      redirect(`/login?next=${encodeURIComponent(`/manager/${slug}`)}`);
    }
    if (session.profile.role === "customer") {
      redirect("/account?notice=unauthorized");
    }
    if (session.profile.role === "division_manager" && session.profile.assignedDivisionId) {
      const admin = createSupabaseAdminClient();
      const { data: ownDiv } = admin
        ? await admin
            .from("divisions")
            .select("slug")
            .eq("id", session.profile.assignedDivisionId)
            .maybeSingle()
        : { data: null };
      if (ownDiv?.slug && ownDiv.slug !== slug) {
        redirect(`/manager/${ownDiv.slug}?notice=division-restricted`);
      }
    }
    redirect("/account?notice=unauthorized");
  }

  return result.ctx;
}
