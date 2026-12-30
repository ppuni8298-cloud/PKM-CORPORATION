import { createBrowserClient } from "@supabase/ssr";
import { getPublicEnv } from "@/lib/config/env";
import type { Database } from "./types";

/**
 * Creates a typed browser Supabase client when public environment variables
 * are configured. Returns `null` during Phase 1 (before Supabase provisioning)
 * so UI components never trigger fake connections or runtime crashes.
 */
export function createSupabaseBrowserClient() {
  const { supabaseUrl, supabasePublicKey } = getPublicEnv();

  if (!supabaseUrl || !supabasePublicKey) {
    return null;
  }

  return createBrowserClient<Database>(supabaseUrl, supabasePublicKey);
}
