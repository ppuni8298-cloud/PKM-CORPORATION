import { NextResponse, type NextRequest } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getSafeRedirectPath } from "@/lib/auth/redirects";
import { getOrCreateCustomerProfile } from "@/lib/auth/session";

/**
 * SSR PKCE Auth Callback Handler.
 * Handles:
 *   - Google OAuth sign-in callback (`?code=...&next=/account`)
 *   - Email verification confirmation (`?code=...` or `?token_hash=...&type=email|signup`)
 *   - Password recovery callback (`?code=...&next=/reset-password` or `?token_hash=...&type=recovery`)
 *
 * Security:
 *   - Never logs codes, tokens, or emails.
 *   - Strictly validates `next` redirect against local relative paths.
 *   - Idempotently provisions `customer_profiles` (customer role only).
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type");
  const oauthError = searchParams.get("error");
  const defaultNext = type === "recovery" ? "/reset-password" : "/account";
  const next = getSafeRedirectPath(searchParams.get("next"), defaultNext);

  if (oauthError) {
    const errUrl = new URL("/auth/auth-code-error", origin);
    errUrl.searchParams.set("reason", oauthError === "access_denied" ? "cancelled" : "oauth_error");
    return NextResponse.redirect(errUrl);
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    const errUrl = new URL("/auth/auth-code-error", origin);
    errUrl.searchParams.set("reason", "unconfigured");
    return NextResponse.redirect(errUrl);
  }

  if (code) {
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);
    if (error || !data?.user) {
      const errUrl = new URL("/auth/auth-code-error", origin);
      errUrl.searchParams.set("reason", "invalid_or_expired");
      return NextResponse.redirect(errUrl);
    }

    await getOrCreateCustomerProfile(data.user);
    return NextResponse.redirect(new URL(next, origin));
  }

  if (tokenHash && type) {
    const allowedTypes = ["signup", "email", "recovery", "email_change"] as const;
    if (!allowedTypes.includes(type as (typeof allowedTypes)[number])) {
      const errUrl = new URL("/auth/auth-code-error", origin);
      errUrl.searchParams.set("reason", "invalid_link");
      return NextResponse.redirect(errUrl);
    }

    const { data, error } = await supabase.auth.verifyOtp({
      token_hash: tokenHash,
      type: type as (typeof allowedTypes)[number],
    });

    if (error || !data?.user) {
      const errUrl = new URL("/auth/auth-code-error", origin);
      errUrl.searchParams.set("reason", "invalid_or_expired");
      return NextResponse.redirect(errUrl);
    }

    await getOrCreateCustomerProfile(data.user);
    return NextResponse.redirect(new URL(next, origin));
  }

  const errUrl = new URL("/auth/auth-code-error", origin);
  errUrl.searchParams.set("reason", "missing_code");
  return NextResponse.redirect(errUrl);
}
