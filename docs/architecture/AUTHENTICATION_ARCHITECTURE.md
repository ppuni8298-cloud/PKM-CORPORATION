# PKM CORPORATIONS — Authentication Architecture (Phase 6)

## Overview
Phase 6 implements a cookie-based, SSR-compatible authentication layer using **Supabase Auth** (`@supabase/ssr` v0.12.7 + `@supabase/supabase-js` v2.121.0) on **Next.js 16.5.3 App Router** with **PKCE** flow.

## Core Components
| File | Responsibility |
|---|---|
| `proxy.ts` | Next.js 16 Proxy convention (replaces deprecated `middleware.ts`). Refreshes encrypted session cookies via `supabase.auth.getUser()`, redirects unauthenticated users away from `/account`, `/admin`, `/dashboard`, and redirects authenticated users away from `/login` and `/register`. |
| `lib/auth/session.ts` | `server-only` verified identity helpers (`getVerifiedUser()`, `getVerifiedSession()`, `getOrCreateCustomerProfile()`, `requireAuth()`, `requireRole()`). Never uses unverified `getSession()` for authorization. |
| `lib/auth/roles.ts` | Mirrors `public.app_role` enum (`super_admin`, `operations_admin`, `verification_admin`, `security_auditor`, `analytics_viewer`, `division_manager`, `customer`). Zero replacement role systems. |
| `lib/auth/redirects.ts` | Strict local relative redirect sanitizer (`getSafeRedirectPath()`), blocking protocol-relative URLs, external schemes, backslashes, control characters, and redirect loops. |
| `lib/auth/validation.ts` | Zod schemas for login, registration, forgot password, password reset, profile updates, and live password strength evaluation. |
| `app/auth/callback/route.ts` | SSR PKCE code & OTP token-hash exchange handler for Google OAuth, email verification, and password recovery. |
| `app/api/auth/me/route.ts` | Minimal session readout for header account menu (never returns tokens/secrets). |
| `app/api/auth/logout/route.ts` | Server-side sign-out clearing SSR cookies. |

## Authentication Routes
- `/login` — Email/password + Google PKCE sign-in, forgot password link, notice states (`password-updated`, `logged-out`).
- `/register` — Full name, email, password strength meter, confirm password, terms/privacy checkbox, duplicate-account handling.
- `/verify-email` — Verification instructions + resend confirmation link.
- `/forgot-password` — Account-enumeration-safe recovery request.
- `/reset-password` — Validates active recovery session; handles invalid/expired links gracefully; signs out after updating password.
- `/auth/callback` — Exchanges PKCE authorization code (`exchangeCodeForSession`) or OTP `token_hash` (`verifyOtp`), idempotently provisions `customer_profiles`, redirects safely.
- `/auth/auth-code-error` — Honest user-facing error handling (`cancelled`, `invalid_or_expired`, `missing_code`, `oauth_error`, `unconfigured`).

## Security Guarantees
- Per-request Supabase clients only (never shared globally across server requests).
- No service-role or secret keys ever enter client bundles or `NEXT_PUBLIC_` variables.
- Passwords, tokens, authorization codes, and recovery hashes are never logged.
- `user_metadata` is NEVER trusted for roles, division assignment, or authorization decisions.
- All business flows remain strictly enquiry/quotation-based (zero payment systems).
