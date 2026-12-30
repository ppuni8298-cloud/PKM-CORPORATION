# PKM CORPORATIONS — Theme Management Guide

## 1. Engine & Zero-Flash Strategy
- Managed by `next-themes` wrapped inside `components/theme/ThemeProvider.tsx`.
- Configuration: `attribute="class"`, `defaultTheme="system"`, `enableSystem`, `enableColorScheme`, `storageKey="pkm-theme"`.
- `app/layout.tsx` sets `suppressHydrationWarning` on `<html>` and exports `viewport.colorScheme = "light dark"` so browsers adapt initial canvas and native UI before hydration.
- `ColorSchemeMetaSync` updates `<meta name="color-scheme">` whenever the user selects an explicit `light`, `dark`, or `system` override.
- `ThemeToggle` reads mount state via `useSyncExternalStore` to avoid React hydration mismatches while preserving instant theme switching across header menus, mobile drawers, and segmented controls.

## 2. Three Supported States
1. **System (default):** Follows `prefers-color-scheme` live and removes explicit override from `localStorage`.
2. **Dark:** Midnight Navy canvas (`#071426`), Deep Navy secondary (`#101C32`), Deep Slate cards (`#18243A`), Royal Blue primary (`#246BFD`), Metallic Gold (`#D7AD63`), crisp white & silver text.
3. **Light:** White canvas (`#FFFFFF`), soft slate secondary (`#F5F7FB`), white cards with subtle `#E2E8F0` borders, Midnight Navy text (`#101C32`), accessible antique gold accents (`#9A6D20` / `#7A5416`).

## 3. Native UI Adaptation
- `html` declares `scrollbar-color` and `accent-color` tied to CSS custom properties.
- Older WebKit/Blink engines fall back inside `@supports not (scrollbar-color: auto)`.
- Tailwind v4 uses `@custom-variant dark (&:where(.dark, .dark *));` so `dark:` utilities follow the selected theme class accurately.
- Locked dark corporate surfaces (such as the footer or hero) use `<ThemeAwareSurface tone="navy">` / `.dark [color-scheme:dark]`.
