# Portfolio Refinement Implementation Checklist

**Branch:** `redesign/portfolio-2027`  
**Pull Request:** https://github.com/Bradramnarinesingh/Portfolio-Website/pull/5  
**Original Visual Reference:** tag `backup/pre-redesign-2026` (commit `2f8899c` on `master`)  
**Last Updated:** 2026-12-30

---

## Completed Milestones

- [x] **M1 — Original Visual Identity Restoration:** Restored deep midnight-blue (`#050814`) palette, subtle indigo/teal atmospheric orbs, dot-grid substrate, optimised interference-wave canvas (`AmbientField.tsx` pausing when hidden or under reduced motion), Geist typography, `"Brad."` wordmark, minimal fixed header with scroll blur and animated 3-bar mobile hamburger, full-viewport single-`<h1>` two-line hero (`Brad` / `Ramnarinesingh.`), clip-path & blur-resolution reveals, `RevealSweep` streaks, cursor-reactive project cards, spring hover lift, and understated ghost buttons.
- [x] **M2 — Visual De-Cluttering & Editorial Hierarchy:** Replaced oversized stacked project panels, 7 boxed skill panels, corporate CTA box, hero metadata grid, and AI-verbose copy with a calm 5-section homepage (`Hero`, `Selected Work`, `About`, `Experience & Skills`, `Contact`) using Canadian English and discreet secondary work presentation.
- [x] **M3 — Toronto Road Safety Analytics Full Sync:** Upgraded `scripts/sync-road-safety-data.mjs` and synced all validated exports from `Bradramnarinesingh/toronto-road-safety-analytics` into `public/data/toronto-road-safety/bundle.json` (158 neighbourhoods, 158 simplified GeoJSON polygons, annual/monthly/day-of-week/hourly trends, rank reversals, and S1/S4/J2 spatial QA audit). Corrected CRS to `EPSG:26917` and population rate to per 1,000 residents. Unified the choropleth metric switcher, added side-by-side comparison, and preserved collective U of T GGR381 attribution and `/projects/toronto-collisions` → `/projects/toronto-road-safety` permanent redirect.
- [x] **M4 — Case Studies & Résumé Refinement:** Placed interactive demonstrations prominently first on every case study (`/projects/toronto-road-safety`, `/projects/inventory-management`, `/projects/news-credibility-classifier`, `/projects/housing-price-prediction`), moved architecture/SQL/audits into calm expandable `.disclosure` blocks, fixed React 19 SVG `<title>` hydration mismatch in `HousingExplorer`, and aligned `/resume` (with print styles and phone-free PDF).
- [x] **M5 — Motion, Accessibility & Visual QA:** Centralized motion tokens in `lib/motion.ts`, preserved `MotionProvider` + stable-`LayoutGroup` `ResponsiveGrid` FLIP transitions, added 2.5s navigation destination highlighting (`lib/sectionHighlight.ts`, `SectionDestinationHighlight.tsx`), minimalist floating `ScrollToTop.tsx`, iOS Safari transparent toolbar refinements (unmounted closed `.nav-mobile`, omitted `<meta name="theme-color">`, `100lvh` ambient layers, transparent mobile scroll header, iOS-only `.safari-toolbar-sentinel`), tightened mobile section rhythm, WCAG 2.2 AA contrast, reduced-motion compliance, and cross-browser Playwright verification (Chromium, Firefox, WebKit).

---

## Future Roadmap (Dedicated Follow-Up Session)

- [ ] **Immersive Interactive Technical Case Studies:** Expand `/projects/*` with interactive architecture diagrams, runnable/explorable SQL query demonstrations, deeper data comparisons, and visual storytelling while keeping the homepage minimalist and spacious.

---

## Pre-Production Coordination Notes

1. **Vercel Configuration Verified:** `portfolio-website` (`brad1.dev`) is configured with `Root Directory: .`, `Framework Preset: Next.js`, and production branch `master`.
2. **Final Approval Gate:** Verify iPhone iOS Safari live preview appearance and GitHub Actions CI before merging PR #5 into `master`.
