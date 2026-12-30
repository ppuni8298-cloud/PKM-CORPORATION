import type { AppRole } from "@/lib/supabase/types";

/**
 * Mirrors `public.app_role` from Phase 5 database schema.
 * NEVER invent replacement role names or trust role values from user_metadata.
 */
export const ALL_APP_ROLES: readonly AppRole[] = [
  "super_admin",
  "operations_admin",
  "verification_admin",
  "security_auditor",
  "analytics_viewer",
  "division_manager",
  "customer",
] as const;

export const PRIVILEGED_ADMIN_ROLES: readonly AppRole[] = [
  "super_admin",
  "operations_admin",
  "verification_admin",
  "security_auditor",
  "analytics_viewer",
] as const;

export const STAFF_ROLES: readonly AppRole[] = [
  ...PRIVILEGED_ADMIN_ROLES,
  "division_manager",
] as const;

export const ROLE_LABELS: Record<AppRole, string> = {
  super_admin: "Super Administrator",
  operations_admin: "Operations Administrator",
  verification_admin: "Verification Administrator",
  security_auditor: "Security Auditor",
  analytics_viewer: "Analytics Viewer",
  division_manager: "Division Manager",
  customer: "Customer",
};

export function hasAnyAppRole(
  role: AppRole | null | undefined,
  allowed: readonly AppRole[]
): boolean {
  if (!role) return false;
  return allowed.includes(role);
}

export function isStaffRole(role: AppRole | null | undefined): boolean {
  return hasAnyAppRole(role, STAFF_ROLES);
}

export function canAccessDivisionScope(
  role: AppRole | null | undefined,
  assignedDivisionId: string | null | undefined,
  targetDivisionId: string
): boolean {
  if (hasAnyAppRole(role, ["super_admin", "operations_admin"])) return true;
  if (role === "division_manager" && assignedDivisionId) {
    return assignedDivisionId === targetDivisionId;
  }
  return false;
}
