# PKM CORPORATIONS — Cinematic Media & Video Guide

## 1. Phase 1 Placeholder Policy
No copyrighted stock videos or unverified external images are included in Phase 1. Dedicated, division-specific architectural SVG poster placeholders live under:
- `public/images/hero-skyline-poster.svg`
- `public/images/divisions/technologies-poster.svg`
- `public/images/divisions/events-poster.svg`
- `public/images/divisions/catering-poster.svg`
- `public/images/divisions/realty-poster.svg`
- `public/images/divisions/fashion-wholesale-poster.svg`

Approved licensed WebM/MP4 video loops should be placed under `public/videos/` (see `public/videos/README.md`).

## 2. BackgroundVideo Behaviour
- **Formats:** Accepts `sources={{ webm, mp4 }}` for cross-browser compatibility.
- **Mobile & Autoplay:** Uses `muted`, `playsInline`, and `loop`.
- **CLS Prevention:** Explicit integer `width` and `height` attributes on `<video>` and poster `<img>`.
- **Lazy Loading:** Set `lazy={false}` on above-the-fold `VideoHero` components and `lazy={true}` on below-the-fold `BackgroundVideo` sections. Uses both native `loading="lazy"` and an `IntersectionObserver` fallback (`rootMargin: "200px 0px"`).
- **Reduced Motion:** Monitors `window.matchMedia("(prefers-reduced-motion: reduce)")` dynamically; suppresses autoplay and displays the static poster cleanly.
- **Pause Control (WCAG 2.2.2):** Displays an accessible Pause/Play toggle button whenever a live video source is playing (toggling label cleanly without conflicting `aria-pressed`).
- **Fallback Chain:** Video error -> static poster image -> `MediaFallback` component.

## 3. Recommended Overlay Presets
Use `overlay="navy"` or `overlay="strong"` behind foreground headings to guarantee strong readability in all lighting conditions and avoid distracting glare behind the metallic PKM logo.
