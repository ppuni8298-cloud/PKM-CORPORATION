# PKM CORPORATIONS — Logo Asset & Usage Guide

## 1. Provenance Disclosure
- `public/brand/pkm-reference-original.jpg` is the **original uploaded raster reference image** provided by the project owner.
- Because the source image is a flattened JPEG over a luminous skyline background, the scalable SVG logos listed below are **faithful vector-inspired recreations** derived directly from that reference — they are **not** claimed to be raw extracted vector originals.

## 2. Asset Inventory
| Asset | File Path | Usage |
|---|---|---|
| Main Horizontal (Dark BG) | `public/brand/pkm-logo-horizontal-dark.svg` | Hero panels, dark headers, navy footers |
| Main Horizontal (Light BG) | `public/brand/pkm-logo-horizontal-light.svg` | White/light corporate surfaces, print headers |
| Compact Header (Dark BG) | `public/brand/pkm-logo-compact-dark.svg` | Navigation bar (dark mode) |
| Compact Header (Light BG) | `public/brand/pkm-logo-compact-light.svg` | Navigation bar (light mode) |
| Icon-Only Mark (Dark BG) | `public/brand/pkm-mark-dark.svg` | Avatars, compact badges, dark stamps |
| Icon-Only Mark (Light BG) | `public/brand/pkm-mark-light.svg` | Light badges, document watermarks |
| Website Favicon | `public/icons/favicon.svg` & `app/icon.svg` | Browser tab icon, Next.js App Router icon |
| Original Reference | `public/brand/pkm-reference-original.jpg` | Internal provenance & showcase reference |

## 3. Usage Rules
- Always use `<PKMLogo variant="horizontal | compact | mark" surface="auto | dark | light" />` or `<BrandIcon />` inside React components.
- Preserve natural aspect ratio (`object-contain`); never stretch or skew horizontally/vertically.
- Maintain clear space equal to at least the height of the `PKM` cap height around the mark.
- Never place the dark-background variant on white surfaces or the light-background variant on deep navy surfaces.
- Never substitute an unrelated icon or generic wordmark for the PKM brand mark.
