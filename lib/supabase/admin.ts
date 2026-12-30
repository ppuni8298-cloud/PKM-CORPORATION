import "server-only";
import { createClient } from "@supabase/supabase-js";
import { getPublicEnv } from "@/lib/config/env";
import type { Database } from "./types";

/**
 * Server-only privileged Supabase client.
 * Supports both modern Supabase secret keys (`SUPABASE_SECRET_KEY`, `sb_secret_...`)
 * and legacy service-role keys (`SUPABASE_SERVICE_ROLE_KEY`).
 *
 * SECURITY RULES:
 * - Never import this module from Client Components.
 * - Never return, log, or serialize secret keys.
 * - Use ONLY inside validated server-side handlers after strict auth/RBAC checks.
 * - Returns `null` safely when credentials are not configured yet.
 */
function resolveServerSecretKey(): { key: string | undefined; mode: "secret" | "service_role" | "unconfigured" } {
  const modern = process.env.SUPABASE_SECRET_KEY?.trim();
  if (modern) return { key: modern, mode: "secret" };
  const legacy = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (legacy) return { key: legacy, mode: "service_role" };
  return { key: undefined, mode: "unconfigured" };
}

export function createSupabaseAdminClient() {
  const { supabaseUrl } = getPublicEnv();
  const { key } = resolveServerSecretKey();

  if (!supabaseUrl || !key) {
    return null;
  }

  return createClient<Database>(supabaseUrl, key, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

export function isSupabaseAdminConfigured(): boolean {
  const { supabaseUrl } = getPublicEnv();
  const { key } = resolveServerSecretKey();
  return Boolean(supabaseUrl && key);
}

export function getSupabaseAdminKeyMode(): "secret" | "service_role" | "unconfigured" {
  return resolveServerSecretKey().mode;
}
