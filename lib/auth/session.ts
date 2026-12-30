import "server-only";
import { redirect } from "next/navigation";
import type { User } from "@supabase/supabase-js";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import type { AppRole, CustomerType } from "@/lib/supabase/types";
import { hasAnyAppRole } from "./roles";

export interface AuthenticatedProfile {
  id: string;
  email: string;
  role: AppRole;
  assignedDivisionId: string | null;
  customerType: CustomerType;
  fullName: string;
  companyName: string | null;
  phone: string | null;
  avatarPath: string | null;
  avatarUrl: string | null;
  addressLine: string | null;
  city: string | null;
  state: string | null;
  postalCode: string | null;
  isActive: boolean;
  extendedFieldsAvailable: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface VerifiedSessionContext {
  user: User;
  profile: AuthenticatedProfile;
}

function deriveSafeDisplayName(user: User): string {
  const meta = user.user_metadata as Record<string, unknown> | undefined;
  const raw =
    (typeof meta?.full_name === "string" && meta.full_name.trim()) ||
    (typeof meta?.name === "string" && meta.name.trim()) ||
    (user.email ? user.email.split("@")[0]?.trim() : "") ||
    "PKM Customer";
  const clipped = raw.slice(0, 120).trim();
  return clipped.length >= 2 ? clipped : "PKM Customer";
}

/**
 * Safely creates a short-lived signed URL for a private avatar inside `customer-documents`.
 * Never exposes public unauthenticated access to customer files.
 */
async function resolveSignedAvatarUrl(
  avatarPath: string | null
): Promise<string | null> {
  if (!avatarPath) return null;
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;
  try {
    const { data, error } = await supabase.storage
      .from("customer-documents")
      .createSignedUrl(avatarPath, 3600);
    if (error || !data?.signedUrl) return null;
    return data.signedUrl;
  } catch {
    return null;
  }
}

/**
 * Idempotently reads or provisions a row in `public.customer_profiles`.
 *
 * Security guarantees:
 * - ALWAYS derives identity from verified `auth.getUser()`.
 * - NEVER reads or trusts role / division claims from `user_metadata`.
 * - Gracefully handles environments where optional Phase 6 columns
 *   (`avatar_path`, `address_line`, `city`, `state`, `postal_code`) have
 *   not yet been migrated.
 */
export async function getOrCreateCustomerProfile(
  user: User
): Promise<AuthenticatedProfile | null> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;

  const baseSelect =
    "id,role,assigned_division_id,customer_type,full_name,company_name,phone,is_active,created_at,updated_at,deleted_at";
  const extendedSelect = `${baseSelect},avatar_path,address_line,city,state,postal_code`;

  let extendedFieldsAvailable = true;
  let row: Record<string, unknown> | null = null;

  const extRes = await supabase
    .from("customer_profiles")
    .select(extendedSelect)
    .eq("id", user.id)
    .maybeSingle();

  if (extRes.error && extRes.error.code === "42703") {
    // Column does not exist yet (migration 20261230000100 pending)
    extendedFieldsAvailable = false;
    const baseRes = await supabase
      .from("customer_profiles")
      .select(baseSelect)
      .eq("id", user.id)
      .maybeSingle();
    if (!baseRes.error && baseRes.data) {
      row = baseRes.data as unknown as Record<string, unknown>;
    }
  } else if (!extRes.error && extRes.data) {
    row = extRes.data as unknown as Record<string, unknown>;
  }

  // Idempotent auto-provisioning (handles duplicate OAuth callbacks safely)
  if (!row) {
    const safeName = deriveSafeDisplayName(user);
    const admin = createSupabaseAdminClient();
    const writer = admin ?? supabase;

    await writer.from("customer_profiles").upsert(
      {
        id: user.id,
        role: "customer",
        assigned_division_id: null,
        customer_type: "individual",
        full_name: safeName,
        is_active: true,
      },
      { onConflict: "id", ignoreDuplicates: true }
    );

    const retry = await supabase
      .from("customer_profiles")
      .select(extendedFieldsAvailable ? extendedSelect : baseSelect)
      .eq("id", user.id)
      .maybeSingle();

    if (retry.data) {
      row = retry.data as unknown as Record<string, unknown>;
    }
  }

  if (!row || row.deleted_at) {
    return null;
  }

  const avatarPath =
    extendedFieldsAvailable && typeof row.avatar_path === "string"
      ? row.avatar_path
      : null;
  const avatarUrl = await resolveSignedAvatarUrl(avatarPath);

  return {
    id: String(row.id),
    email: user.email ?? "",
    role: row.role as AppRole,
    assignedDivisionId:
      typeof row.assigned_division_id === "string"
        ? row.assigned_division_id
        : null,
    customerType: (row.customer_type as CustomerType) ?? "individual",
    fullName: String(row.full_name ?? deriveSafeDisplayName(user)),
    companyName:
      typeof row.company_name === "string" ? row.company_name : null,
    phone: typeof row.phone === "string" ? row.phone : null,
    avatarPath,
    avatarUrl,
    addressLine:
      extendedFieldsAvailable && typeof row.address_line === "string"
        ? row.address_line
        : null,
    city:
      extendedFieldsAvailable && typeof row.city === "string"
        ? row.city
        : null,
    state:
      extendedFieldsAvailable && typeof row.state === "string"
        ? row.state
        : null,
    postalCode:
      extendedFieldsAvailable && typeof row.postal_code === "string"
        ? row.postal_code
        : null,
    isActive: Boolean(row.is_active),
    extendedFieldsAvailable,
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

/**
 * Returns the verified Supabase user (via `auth.getUser()`) or `null`.
 * Never uses unverified `getSession()` for server-side authorization.
 */
export async function getVerifiedUser(): Promise<User | null> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;
  try {
    const { data, error } = await supabase.auth.getUser();
    if (error || !data?.user) return null;
    return data.user;
  } catch {
    return null;
  }
}

export async function getVerifiedSession(): Promise<VerifiedSessionContext | null> {
  const user = await getVerifiedUser();
  if (!user) return null;
  const profile = await getOrCreateCustomerProfile(user);
  if (!profile || !profile.isActive) return null;
  return { user, profile };
}

/**
 * Server Component / Layout guard: redirects unauthenticated users to `/login`.
 */
export async function requireAuth(nextPath = "/account"): Promise<VerifiedSessionContext> {
  const session = await getVerifiedSession();
  if (!session) {
    redirect(`/login?next=${encodeURIComponent(nextPath)}`);
  }
  return session;
}

/**
 * Server-side RBAC guard using the authoritative `customer_profiles.role` column.
 */
export async function requireRole(
  allowedRoles: readonly AppRole[],
  redirectTo = "/account?notice=unauthorized"
): Promise<VerifiedSessionContext> {
  const session = await requireAuth();
  if (!hasAnyAppRole(session.profile.role, allowedRoles)) {
    redirect(redirectTo);
  }
  return session;
}
