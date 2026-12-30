# PKM CORPORATIONS — Reusable Component Guide

All components support both light and dark modes, strict TypeScript props, keyboard accessibility, and reduced-motion preferences.

## Brand (`components/brand/`)
- `PKMLogo` — `variant: "horizontal" | "compact" | "mark"`, `surface: "auto" | "dark" | "light"`, optional entrance `animated`.
- `PKMWordmark` — Typography-only parent company wordmark with optional tagline.
- `BrandIcon` — Compact emblem icon helper.
- `DivisionBrand` — Standardized division icon + name + optional category lockup.
- `BrandBadge` — Executive pill badge (`gold | royal | silver | navy`).

## Theme (`components/theme/`)
- `ThemeProvider` — Wraps `next-themes`, `<meta name="color-scheme">` sync, Framer Motion `MotionConfig reducedMotion="user"`, and Radix `TooltipProvider`.
- `ThemeToggle` — Accessible `menu`, `segmented`, and `button` variants.
- `ThemeAwareSurface` — Structural tone wrapper (`default | secondary | card | navy`).

## Layout & Navigation (`components/layout/`, `components/navigation/`)
- `Container`, `Section`, `ResponsiveGrid`
- `HeaderFoundation`, `NavigationFoundation` (desktop nav + Radix Dialog mobile drawer with focus trap and Escape close)
- `FooterFoundation` (navy corporate footer showcasing all five official divisions)

## UI Primitives (`components/ui/` + `components/divisions/`)
- Actions: `Button` (`primary | gold | navy | secondary | outline | ghost | destructive | link`), `IconButton`
- Surfaces & Status: `Card` family, `DivisionCard`, `Badge`, `Divider`
- Forms: `Input`, `Textarea`, `Select` (Radix), `Checkbox` (Radix), `RadioGroup` / `RadioGroupItem` (Radix)
- Overlays: `Dropdown` (Radix), `Modal` (Radix Dialog), `Tooltip` (Radix)
- States: `Skeleton`, `LoadingState`, `EmptyState`, `ErrorState`

## Media (`components/media/`)
- `BackgroundVideo`, `VideoHero`, `BackgroundImage`, `ImageWithOverlay`, `MediaFallback`
