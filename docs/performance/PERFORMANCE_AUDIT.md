# PKM CORPORATIONS — Phase 11 Performance Audit

**Measurement Method:** Next.js 16.5.3 production build metrics + static JS/TSX bundle analysis.  
**Note:** Lighthouse CLI (`HAS_LIGHTHOUSE=false`) and Chrome DevTools are unavailable on this host, so **Core Web Vitals (LCP/INP/CLS) are NOT measured** and are not estimated as facts.

---

## 1. Measured Build & Bundle Metrics

| Metric | Measured Value |
| :--- | :--- |
| Static Pages Pre-rendered (`SSG`/Static) | **75 / 75** (`build` exit `0`) |
| Production Build Compile Time | `12.0s` (TypeScript check `11.3s`, static gen `4.1s`) |
| Client JS Chunks (`.next/static/chunks/`) | `45` files |
| Total Client JS Payload (uncompressed) | `2,133.9 KB` |
| Largest Single Client Chunk | `408.2 KB` (`17yxn1mn3_5l_.js` — shared framework/Supabase runtime) |
| Server vs Client TSX Files | `94` Server TSX / `72` Client TSX |

## 2. Implemented Optimizations

- **Next.js Image Formats:** `next.config.ts` enables `["image/avif", "image/webp"]` with optimization active (`unoptimized: false`).
- **Font Loading:** `next/font/google` loads `Plus Jakarta Sans`, `Inter`, and `JetBrains Mono` with `display: "swap"` and CSS variables in `app/layout.tsx`.
- **Static & Dynamic Separation:** All public corporate, division, legal, and catalogue detail routes statically pre-render (`75` pages); only auth-protected `/account/*`, `/admin/*`, `/manager/*`, and API routes run dynamically (`force-dynamic`).
- **Query Hygiene:** Server routes use `Promise.all(...)` parallel Supabase queries, explicit column projections, and `.limit(...)` bounds to avoid unbounded reads.

## 3. Recommended Post-Phase-11 Improvements

1. Run **Lighthouse** (desktop & mobile) against a deployed staging URL once hosted to capture real LCP, INP, and CLS metrics.
2. Code-split `framer-motion` / large interactive tables dynamically if mobile LCP profiling flags main-thread parse cost.
3. Configure `NEXT_PUBLIC_SITE_URL` in production so Next.js resolves Open Graph image URLs cleanly without the localhost `metadataBase` warning.
