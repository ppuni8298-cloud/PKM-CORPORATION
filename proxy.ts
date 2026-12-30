import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { getPublicEnv } from "@/lib/config/env";
import { getSafeRedirectPath } from "@/lib/auth/redirects";
import type { Database } from "@/lib/supabase/types";

const PROTECTED_PREFIXES = ["/account", "/admin", "/dashboard", "/manager"];
const GUEST_ONLY_PATHS = ["/login", "/register"];

/**
 * Next.js 16 Proxy (`proxy.ts`) for Supabase SSR cookie session refresh and
 * optimistic route protection.
 *
 * Security note:
 * Authoritative authorization checks ALWAYS run again on the server inside
 * Server Components / API Route Handlers via `requireAuth()` / `requireRole()`
 * using verified `supabase.auth.getUser()`.
 */
export async function proxy(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  const { supabaseUrl, supabasePublicKey } = getPublicEnv();
  if (!supabaseUrl || !supabasePublicKey) {
    return supabaseResponse;
  }

  const supabase = createServerClient<Database>(supabaseUrl, supabasePublicKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => {
          request.cookies.set(name, value);
        });
        supabaseResponse = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => {
          supabaseResponse.cookies.set(name, value, options);
        });
      },
    },
  });

  // Refresh session securely via Auth server verification (not getSession()).
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const pathname = request.nextUrl.pathname;
  const isProtected = PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
  const isGuestOnly = GUEST_ONLY_PATHS.includes(pathname);

  if (!user && isProtected) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";
    loginUrl.searchParams.set("next", getSafeRedirectPath(`${pathname}${request.nextUrl.search}`));
    const redirectResponse = NextResponse.redirect(loginUrl);
    supabaseResponse.cookies.getAll().forEach((cookie) => {
      redirectResponse.cookies.set(cookie);
    });
    return redirectResponse;
  }

  if (user && isGuestOnly) {
    const nextParam = getSafeRedirectPath(request.nextUrl.searchParams.get("next"), "/account");
    const targetUrl = request.nextUrl.clone();
    targetUrl.pathname = nextParam.split("?")[0] || "/account";
    targetUrl.search = nextParam.includes("?") ? nextParam.slice(nextParam.indexOf("?")) : "";
    const redirectResponse = NextResponse.redirect(targetUrl);
    supabaseResponse.cookies.getAll().forEach((cookie) => {
      redirectResponse.cookies.set(cookie);
    });
    return redirectResponse;
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    /*
     * Run on application routes while skipping static files, images, and API
     * handlers (API handlers perform their own strict server auth checks).
     */
    "/((?!_next/static|_next/image|favicon.ico|api/|.*\\.(?:svg|png|jpg|jpeg|gif|webp|avif|ico|mp4|webm)$).*)",
  ],
};
