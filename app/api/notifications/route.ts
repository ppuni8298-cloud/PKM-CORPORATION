import { z } from "zod";
import { apiError, apiOk } from "@/lib/api/response";
import { getVerifiedSession } from "@/lib/auth/session";
import { isMissingPhase7TableError } from "@/lib/repositories/phase7.helpers";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

const markReadSchema = z.object({
  ids: z.array(z.string().uuid()).min(1).max(50).optional(),
  markAll: z.boolean().optional(),
});

export async function GET() {
  const session = await getVerifiedSession();
  if (!session) return apiError("UNAUTHORIZED", "Authentication required.", 401);

  const admin = createSupabaseAdminClient();
  if (!admin) return apiError("SUPABASE_UNCONFIGURED", "Supabase is not configured.", 503);

  const { data, error } = await admin
    .from("notifications")
    .select("*")
    .eq("recipient_user_id", session.user.id)
    .order("created_at", { ascending: false })
    .limit(50);

  if (error) {
    if (isMissingPhase7TableError(error)) {
      return apiOk({ items: [], unreadCount: 0, migrationPending: true }, 200);
    }
    return apiError("FETCH_FAILED", "Unable to load notifications.", 500);
  }

  const items = data ?? [];
  const unreadCount = items.filter((n) => !n.is_read).length;
  return apiOk({ items, unreadCount, migrationPending: false }, 200);
}

export async function PATCH(request: Request) {
  const session = await getVerifiedSession();
  if (!session) return apiError("UNAUTHORIZED", "Authentication required.", 401);

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return apiError("INVALID_JSON", "Invalid JSON.", 400);
  }

  const parsed = markReadSchema.safeParse(body);
  if (!parsed.success) return apiError("VALIDATION_FAILED", "Invalid request.", 400);

  const admin = createSupabaseAdminClient();
  if (!admin) return apiError("SUPABASE_UNCONFIGURED", "Supabase is not configured.", 503);

  let query = admin
    .from("notifications")
    .update({ is_read: true, read_at: new Date().toISOString() })
    .eq("recipient_user_id", session.user.id)
    .eq("is_read", false);

  if (parsed.data.ids && !parsed.data.markAll) {
    query = query.in("id", parsed.data.ids);
  }

  const { error } = await query;
  if (error && !isMissingPhase7TableError(error)) {
    return apiError("UPDATE_FAILED", "Unable to mark notifications read.", 500);
  }

  return apiOk({ updated: true }, 200);
}
