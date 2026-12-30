import "server-only";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import type { AppRole } from "@/lib/supabase/types";
import { hasAnyAppRole } from "@/lib/auth/roles";

export type NotificationEventType =
  | "new_enquiry"
  | "lead_assigned"
  | "follow_up_due"
  | "quotation_created"
  | "quotation_approved"
  | "quotation_sent"
  | "quotation_responded";

/**
 * Best-effort in-app notification emitter.
 * Never throws or claims external emails were delivered (SMTP is not configured).
 * Gracefully no-ops if Phase 7 migration `20261230000200` is not yet applied.
 */
export async function emitInAppNotifications(params: {
  recipientUserIds: string[];
  divisionId?: string | null;
  eventType: NotificationEventType;
  title: string;
  body: string;
  entityType?: string;
  entityId?: string;
  actionHref?: string;
}): Promise<void> {
  const uniqueIds = [...new Set(params.recipientUserIds.filter(Boolean))];
  if (uniqueIds.length === 0) return;

  const admin = createSupabaseAdminClient();
  if (!admin) return;

  try {
    await admin.from("notifications").insert(
      uniqueIds.map((recipient_user_id) => ({
        recipient_user_id,
        division_id: params.divisionId ?? null,
        event_type: params.eventType,
        title: params.title.slice(0, 160),
        body: params.body.slice(0, 500),
        entity_type: params.entityType ?? null,
        entity_id: params.entityId ?? null,
        action_href: params.actionHref ?? null,
        is_read: false,
      }))
    );
  } catch {
    // Migration pending or transient error — keep primary operation healthy.
  }
}

export async function findStaffRecipientsForDivision(
  divisionId: string | null
): Promise<string[]> {
  const admin = createSupabaseAdminClient();
  if (!admin) return [];
  try {
    const { data } = await admin
      .from("customer_profiles")
      .select("id,role,assigned_division_id")
      .eq("is_active", true)
      .is("deleted_at", null)
      .in("role", ["super_admin", "operations_admin", "division_manager"]);

    if (!data) return [];
    return data
      .filter(
        (row) =>
          hasAnyAppRole(row.role as AppRole, ["super_admin", "operations_admin"]) ||
          (row.role === "division_manager" &&
            divisionId !== null &&
            row.assigned_division_id === divisionId)
      )
      .map((row) => row.id);
  } catch {
    return [];
  }
}

export async function resolveDivisionIdBySlug(
  slug: string | null | undefined
): Promise<string | null> {
  if (!slug || slug === "general") return null;
  const admin = createSupabaseAdminClient();
  if (!admin) return null;
  const { data } = await admin
    .from("divisions")
    .select("id")
    .eq("slug", slug)
    .eq("is_active", true)
    .maybeSingle();
  return data?.id ?? null;
}

export async function writeActivityLog(params: {
  actorId: string | null;
  actorRole: AppRole | null;
  divisionId?: string | null;
  action: string;
  entityType: string;
  entityId?: string | null;
  metadata?: Record<string, unknown>;
}): Promise<void> {
  const admin = createSupabaseAdminClient();
  if (!admin) return;
  try {
    await admin.from("system_activity_logs").insert({
      actor_id: params.actorId,
      actor_role: params.actorRole,
      division_id: params.divisionId ?? null,
      action: params.action,
      entity_type: params.entityType,
      entity_id: params.entityId ?? null,
      metadata: (params.metadata ?? {}) as Record<string, never>,
    });
  } catch {
    // Audit logging must not crash caller after primary commit
  }
}

export function isMissingPhase7TableError(error: { code?: string } | null): boolean {
  return Boolean(
    error &&
      (error.code === "PGRST205" ||
        error.code === "PGRST204" ||
        error.code === "42P01" ||
        error.code === "42703")
  );
}
