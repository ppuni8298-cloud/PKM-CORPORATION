import "server-only";
import { getPublicEnv } from "@/lib/config/env";
import { createSupabaseServerClient } from "./server";
import { isSupabaseAdminConfigured } from "./admin";

export interface BackendHealthReport {
  status: "unconfigured" | "healthy" | "degraded";
  supabaseConfigured: boolean;
  adminConfigured: boolean;
  schemaReady: boolean;
  keyMode: "publishable" | "anon" | "unconfigured";
  checkedAt: string;
  latencyMs?: number;
  message: string;
}

/**
 * Safe server-side connectivity check. Never exposes URLs, keys, or raw
 * PostgreSQL error details.
 */
export async function checkSupabaseHealth(): Promise<BackendHealthReport> {
  const env = getPublicEnv();
  const checkedAt = new Date().toISOString();
  const adminConfigured = isSupabaseAdminConfigured();

  if (!env.supabaseUrl || !env.supabasePublicKey) {
    return {
      status: "unconfigured",
      supabaseConfigured: false,
      adminConfigured,
      schemaReady: false,
      keyMode: env.supabaseKeyMode,
      checkedAt,
      message:
        "Supabase environment variables are not configured yet. Application runs cleanly in static/demo-safe mode.",
    };
  }

  const start = Date.now();
  try {
    const client = await createSupabaseServerClient();
    if (!client) {
      return {
        status: "unconfigured",
        supabaseConfigured: false,
        adminConfigured,
        schemaReady: false,
        keyMode: env.supabaseKeyMode,
        checkedAt,
        message: "Supabase client could not be initialized.",
      };
    }

    // Use GET (not HEAD) so PostgREST returns a structured error body on 404/PGRST205.
    const { data, error, status } = await client
      .from("divisions")
      .select("slug")
      .limit(1);

    const latencyMs = Date.now() - start;
    if (error || status >= 400) {
      const missingTable =
        status === 404 || error?.code === "PGRST205" || error?.code === "42P01";
      return {
        status: "degraded",
        supabaseConfigured: true,
        adminConfigured,
        schemaReady: false,
        keyMode: env.supabaseKeyMode,
        checkedAt,
        latencyMs,
        message: missingTable
          ? "Supabase API is reachable, but required database tables (migrations and seed) have not been applied yet."
          : "Supabase responded with an error. Confirm migrations and RLS policies have been applied.",
      };
    }

    if (!data || data.length === 0) {
      return {
        status: "degraded",
        supabaseConfigured: true,
        adminConfigured,
        schemaReady: false,
        keyMode: env.supabaseKeyMode,
        checkedAt,
        latencyMs,
        message:
          "Supabase tables are reachable, but baseline seed data (public.divisions) has not been applied yet.",
      };
    }

    return {
      status: "healthy",
      supabaseConfigured: true,
      adminConfigured,
      schemaReady: true,
      keyMode: env.supabaseKeyMode,
      checkedAt,
      latencyMs,
      message: "Supabase PostgreSQL connectivity and baseline schema verified.",
    };
  } catch {
    return {
      status: "degraded",
      supabaseConfigured: true,
      adminConfigured,
      schemaReady: false,
      keyMode: env.supabaseKeyMode,
      checkedAt,
      latencyMs: Date.now() - start,
      message: "Unable to reach Supabase right now.",
    };
  }
}
