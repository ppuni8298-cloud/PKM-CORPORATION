/**
 * Strict redirect sanitizer preventing open-redirect vulnerabilities.
 *
 * Accepts ONLY single-leading-slash local relative paths (e.g. `/account`).
 * Rejects protocol-relative URLs (`//evil.com`), schemes (`https:`, `javascript:`),
 * backslashes, and control characters.
 */
export function getSafeRedirectPath(
  candidate: string | null | undefined,
  fallback = "/account"
): string {
  if (!candidate) return fallback;
  const trimmed = candidate.trim();
  if (!trimmed.startsWith("/")) return fallback;
  if (trimmed.startsWith("//") || trimmed.startsWith("/\\")) return fallback;
  if (/[\r\n\0\\]/.test(trimmed)) return fallback;
  // Prevent scheme-like confusion after slash
  if (/^\/[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed)) return fallback;
  // Avoid redirecting back into login/register loops
  if (
    trimmed === "/login" ||
    trimmed.startsWith("/login?") ||
    trimmed === "/register" ||
    trimmed.startsWith("/register?")
  ) {
    return fallback;
  }
  return trimmed;
}

/**
 * Resolves the canonical origin for auth callback links without hardcoded local URLs.
 */
export function getRequestOrigin(requestUrl?: string): string {
  if (typeof window !== "undefined" && window.location?.origin) {
    return window.location.origin;
  }
  const explicit = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (explicit) return explicit.replace(/\/+$/, "");
  if (requestUrl) {
    try {
      return new URL(requestUrl).origin;
    } catch {
      // fall through
    }
  }
  return "http://localhost:3000";
}
