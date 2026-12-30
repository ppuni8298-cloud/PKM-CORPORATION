# PKM CORPORATIONS — Approved Video Assets Directory

This directory is reserved for **properly licensed, web-optimized background videos** (MP4 + WebM) to be added when approved assets are ready.

Phase 1 intentionally includes **no copyrighted stock videos**. The reusable `BackgroundVideo` and `VideoHero` components automatically fall back to their poster image placeholders in `/public/images/` whenever video sources are absent, fail to load, or when the user enables `prefers-reduced-motion`.

## Recommended Encoding Specs
- **Formats**: WebM (VP9/AV1) primary + MP4 (H.264) fallback
- **Audio**: Strip audio tracks (`-an`) for ambient loops to reduce payload
- **Resolution**: 1280×720 or 1920×1080, 24–30 fps
- **Target Size**: 2–6 MB per 10–15 second seamless loop
- **Suggested Filenames**:
  - `hero-skyline.webm` / `hero-skyline.mp4`
  - `divisions/technologies.webm` / `divisions/technologies.mp4`
  - `divisions/events.webm` / `divisions/events.mp4`
  - `divisions/catering.webm` / `divisions/catering.mp4`
  - `divisions/realty.webm` / `divisions/realty.mp4`
  - `divisions/fashion-wholesale.webm` / `divisions/fashion-wholesale.mp4`
