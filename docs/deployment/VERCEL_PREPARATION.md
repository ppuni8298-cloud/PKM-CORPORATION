# PKM CORPORATIONS — Vercel Deployment Preparation

## 1. Phase 1 Deployment Status
**NOT DEPLOYED.** No Vercel project has been linked, no production domain has been connected, and no public URL has been published during Phase 1. Deployment will occur only after explicit user instruction.

## 2. Readiness Built Into Phase 1
- Standard Next.js 16 App Router structure with `next.config.ts` (`poweredByHeader: false`, AVIF/WebP image formats enabled).
- `resolveSiteUrl()` in `lib/config/env.ts` handles `NEXT_PUBLIC_SITE_URL`, `VERCEL_PROJECT_PRODUCTION_URL`, and `VERCEL_URL` with zero hardcoded `localhost` origins.
- All static brand, icon, and poster assets reside under `public/` using relative root paths (`/brand/...`, `/images/...`, `/icons/...`).
- Strict TypeScript compilation (`tsc --noEmit`), ESLint validation, and `next build` compatibility verified before Phase 1 closeout.
- `.gitignore` excludes `.env`, `.env.local`, `.env.*.local`, and `.vercel`.

## 3. Future Deployment Steps (When Approved)
1. Push repository to GitHub/GitLab/Bitbucket.
2. Import repository into Vercel (Framework Preset: **Next.js**).
3. Configure Environment Variables in Vercel (Production & Preview):
   - `NEXT_PUBLIC_SITE_URL`
   - `NEXT_PUBLIC_SUPABASE_URL` (when provisioned)
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (or legacy `NEXT_PUBLIC_SUPABASE_ANON_KEY`)
   - `SUPABASE_SERVICE_ROLE_KEY` (server-only, encrypted)
4. Run preview deployment verification (dark/light themes, mobile responsive checks, media fallbacks, console health).
5. Attach custom domain only after final review approval.
