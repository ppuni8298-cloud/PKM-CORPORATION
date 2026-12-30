# PKM CORPORATIONS — Project Architecture

## 1. Technology Stack
- **Framework:** Next.js 16 (App Router) with React 19 & strict TypeScript 5
- **Styling:** Tailwind CSS v4 (`@tailwindcss/postcss`) + centralized CSS design tokens
- **UI Primitives:** shadcn/ui-compatible component architecture backed by Radix UI + CVA + `tailwind-merge`
- **Icons:** Lucide React
- **Motion:** Framer Motion (`MotionConfig reducedMotion="user"`)
- **Theme Engine:** `next-themes`
- **Backend Architecture (Prepared):** `@supabase/supabase-js` & `@supabase/ssr` (not connected in Phase 1)
- **Deployment Target:** Vercel (not deployed in Phase 1)

## 2. Directory Structure
```text
app/
  globals.css            # Tailwind v4 bridge + token imports + base styles
  icon.svg               # Next.js App Router favicon
  layout.tsx             # Fonts, metadata, viewport colorScheme, ThemeProvider
  page.tsx               # Phase 1 Design System Showcase (NOT Phase 2 homepage)
components/
  brand/                 # PKMLogo, PKMWordmark, BrandIcon, BrandBadge, DivisionBrand
  divisions/             # DivisionCard
  layout/                # Container, Section, ResponsiveGrid, HeaderFoundation, FooterFoundation
  media/                 # BackgroundVideo, VideoHero, BackgroundImage, ImageWithOverlay, MediaFallback
  navigation/            # NavigationFoundation (desktop + mobile drawer)
  showcase/              # Phase 1 interactive DesignSystemShowcase
  theme/                 # ThemeProvider, ThemeToggle, ThemeAwareSurface
  ui/                    # Button, IconButton, Card, Badge, Input, Textarea, Select, Checkbox, Radio, Dropdown, Modal, Tooltip, Divider, Skeleton, States
lib/
  config/                # brand.ts (single source of truth), env.ts
  supabase/              # client.ts, server.ts (server-only), types.ts, index.ts
  utils/                 # cn.ts
  utils.ts               # shadcn alias re-export
styles/
  tokens/                # colors.css, typography.css, spacing.css
public/
  brand/                 # Original uploaded reference + dark/light SVG recreations
  icons/                 # favicon.svg
  images/                # Hero & five division poster placeholders
  videos/                # README describing approved MP4/WebM slots
docs/
  brand/
  design-system/
  architecture/
  deployment/
```

## 3. Scope Boundaries & Payment Exclusion
- **Phase 1 Only:** Public multi-page corporate website, division pages, customer accounts, admin portals, enquiries, quotations, and catalogues are deferred to Phase 2+.
- **Zero Payment Processing:** No payment gateway SDKs, checkout routes, card/UPI handlers, or transaction tables are permitted in Phase 1 or any subsequent phase.
