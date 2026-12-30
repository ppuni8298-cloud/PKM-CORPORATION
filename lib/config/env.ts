import { z } from "zod";

/**
 * Centralized environment validation & boundary helpers.
 *
 * Keeps public and server-only environment reads strictly separated so
 * privileged credentials (like SUPABASE_SERVICE_ROLE_KEY) never leak into
 * browser bundles or diagnostic outputs.
 */

const publicEnvSchema = z.object({
  NEXT_PUBLIC_SITE_URL: z.string().url().optional(),
  NEXT_PUBLIC_SUPABASE_URL: z.string().url().optional(),
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: z.string().min(10).optional(),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(10).optional(),
});

export interface PublicEnvConfig {
  siteUrl: string | undefined;
  supabaseUrl: string | undefined;
  /** Prefers NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY; falls back to legacy ANON key. */
  supabasePublicKey: string | undefined;
  supabaseKeyMode: "publishable" | "anon" | "unconfigured";
}

function emptyToUndefined(value: string | undefined): string | undefined {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
}

export function getPublicEnv(): PublicEnvConfig {
  const parsed = publicEnvSchema.safeParse({
    NEXT_PUBLIC_SITE_URL: emptyToUndefined(process.env.NEXT_PUBLIC_SITE_URL),
    NEXT_PUBLIC_SUPABASE_URL: emptyToUndefined(
      process.env.NEXT_PUBLIC_SUPABASE_URL
    ),
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: emptyToUndefined(
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
    ),
    NEXT_PUBLIC_SUPABASE_ANON_KEY: emptyToUndefined(
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    ),
  });

  if (!parsed.success) {
    return {
      siteUrl: emptyToUndefined(process.env.NEXT_PUBLIC_SITE_URL),
      supabaseUrl: undefined,
      supabasePublicKey: undefined,
      supabaseKeyMode: "unconfigured",
    };
  }

  const publishableKey = parsed.data.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  const anonKey = parsed.data.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const supabasePublicKey = publishableKey || anonKey || undefined;

  return {
    siteUrl: parsed.data.NEXT_PUBLIC_SITE_URL,
    supabaseUrl: parsed.data.NEXT_PUBLIC_SUPABASE_URL,
    supabasePublicKey,
    supabaseKeyMode: publishableKey
      ? "publishable"
      : anonKey
        ? "anon"
        : "unconfigured",
  };
}

export function isSupabaseConfigured(): boolean {
  const { supabaseUrl, supabasePublicKey } = getPublicEnv();
  return Boolean(supabaseUrl && supabasePublicKey);
}

export function resolveSiteUrl(): string | undefined {
  const explicit = emptyToUndefined(process.env.NEXT_PUBLIC_SITE_URL);
  if (explicit) return explicit.replace(/\/+$/, "");

  const vercelUrl =
    emptyToUndefined(process.env.VERCEL_PROJECT_PRODUCTION_URL) ||
    emptyToUndefined(process.env.VERCEL_URL);
  if (vercelUrl) {
    return vercelUrl.startsWith("http") ? vercelUrl : `https://${vercelUrl}`;
  }

  return undefined;
}
