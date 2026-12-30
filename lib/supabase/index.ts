import { getPublicEnv } from "@/lib/config/env";
import type { SupabaseConfigurationStatus } from "./types";

export type { Database, SupabaseConfigurationStatus } from "./types";
export { createSupabaseBrowserClient } from "./client";

/**
 * Safe read-only diagnostic describing whether Supabase environment variables
 * are present without exposing any credential value.
 */
export function getSupabaseConfigurationStatus(): SupabaseConfigurationStatus {
  const { supabaseUrl, supabasePublicKey, supabaseKeyMode } = getPublicEnv();
  const configured = Boolean(supabaseUrl && supabasePublicKey);

  return {
    configured,
    keyMode: supabaseKeyMode,
    phase: "backend-foundation",
    message: configured
      ? "Environment variables detected. Ready for migration push and live repository reads."
      : "Unconfigured (running in static/demo-safe mode). Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY in .env.local to enable live persistence.",
  };
}
