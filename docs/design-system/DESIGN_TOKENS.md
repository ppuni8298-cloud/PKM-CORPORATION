# PKM CORPORATIONS — Design Tokens Reference

## 1. Architecture
All visual tokens live in `styles/tokens/` and are bridged into Tailwind CSS v4 via `@theme inline` in `app/globals.css`:
- `styles/tokens/colors.css` — Brand primitives, light/dark semantic variables, status colours, division accents, elevation shadows, and scrollbar tokens.
- `styles/tokens/typography.css` — Font family stacks and responsive `clamp()` scale.
- `styles/tokens/spacing.css` — Container widths, section rhythm, border radii, header height, and motion easing/durations.

Components MUST consume semantic Tailwind classes (e.g., `bg-card`, `text-muted-foreground`, `border-border`, `text-gold-foreground`) or CSS custom properties rather than hardcoding hex values.

## 2. Official Parent Palette
| Token | Hex | Purpose |
|---|---|---|
| `--pkm-midnight-navy` | `#101C32` | Dominant corporate identity, light-mode primary ink |
| `--pkm-deep-navy` | `#071426` | Dark-mode main canvas, dark hero & footer surfaces |
| `--pkm-deep-slate` | `#18243A` | Dark-mode card surface |
| `--pkm-royal-blue` | `#246BFD` | Primary modern interactive accent |
| `--pkm-metallic-gold` | `#D7AD63` | Signature metallic gold accent |
| `--pkm-bright-gold` | `#F4C76B` | Highlights, dark-mode gold text/accents |
| `--pkm-antique-gold` | `#8C6218` | Accessible gold variation for light backgrounds |
| `--pkm-silver` | `#C6CED9` | Secondary typography on dark surfaces |
| `--pkm-white` | `#FFFFFF` | Light-mode canvas & dark-mode primary text |

## 3. Semantic Variables (Light vs Dark)
| Token | Light Mode | Dark Mode |
|---|---|---|
| `--background` | `#FFFFFF` | `#071426` |
| `--background-secondary` | `#F5F7FB` | `#101C32` |
| `--card` | `#FFFFFF` | `#18243A` |
| `--foreground` | `#101C32` | `#FFFFFF` |
| `--muted-foreground` | `#526078` | `#C6CED9` |
| `--primary` | `#246BFD` | `#246BFD` |
| `--gold` | `#9A6D20` | `#D7AD63` |
| `--border` | `#E2E8F0` | `rgba(198,206,217,0.14)` |
| `--ring` | `#246BFD` | `#246BFD` |

Status tokens (`--success`, `--warning`, `--error`, `--info`) include matching `*-soft` backgrounds and accessible `*-foreground` text colours in both themes.
