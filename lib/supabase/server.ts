import "server-only";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { getPublicEnv } from "@/lib/config/env";
import type { Database } from "./types";

/**
 * Creates a typed server-side Supabase client bound to Next.js request cookies.
 * Returns `null` when Supabase environment variables are not configured yet.
 *
 * Never import this module from Client Components.
 */
export async function createSupabaseServerClient() {
  const { supabaseUrl, supabasePublicKey } = getPublicEnv();

  if (!supabaseUrl || !supabasePublicKey) {
    return null;
  }

  const cookieStore = await cookies();

  return createServerClient<Database>(supabaseUrl, supabasePublicKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        } catch {
          // Called inside a Server Component where cookie mutation is ignored.
          // Future proxy/middleware session refresh will persist updated cookies.
        }
      },
    },
  });
}

/**
 * Guarded server-only placeholder verifying service-role key boundary.
 * Never expose or return the key value to callers outside trusted server modules.
 */
export function hasServerServiceRoleKey(): boolean {
  return Boolean(
    process.env.SUPABASE_SECRET_KEY?.trim() ||
      process.env.SUPABASE_SERVICE_ROLE_KEY?.trim()
  );
}
