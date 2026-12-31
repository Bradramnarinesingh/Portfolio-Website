<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Repository Layout
- Next.js app lives at repository root (`app/`, `components/`, `content/`, `lib/`, `public/`, `scripts/`, `tests/`).
- Do not reintroduce nested legacy folders (`Portfolio Website/`, `brad-portfolio/`) or commit `.DS_Store` files.
- Portfolio bio, project summaries, experience, education, and skills live in `content/portfolio.ts`.
- Pre-redesign reference commit is tagged `backup/pre-redesign-2026` (`2f8899c4fbbe596874d6d0fbc1f6bd9397da0f93`).

## Visual Identity & Minimalist Design System (Protected)
- **Palette:** Deep midnight-blue background (`#050814`), translucent dark-navy glass surfaces (`rgba(255, 255, 255, 0.02)` / `rgba(10, 15, 30, 0.62)`), subtle blue-indigo (`#8ca8ff`) and restrained teal (`#62bed6`) atmospheric accents, and WCAG 2.2 AA off-white typography (`#f0f1f5`, `#989ca8`, `#767b8a`).
- **Signature Atmosphere:** Preserve the three-layer ambient field (CSS dot-grid substrate, subtle drifting indigo/teal gradient orbs, and the touch-friendly tiled wave pattern (`public/ambient-waves.svg`) or desktop interference-wave canvas `AmbientField.tsx` sized via CSS `100lvh` + `ResizeObserver` and paused automatically when `document.hidden` or `prefers-reduced-motion: reduce`).
- **Typography & Hero:** Keep Geist Sans / Geist Mono, the `"Brad."` wordmark, minimal fixed header with desktop scroll-blur, animated 3-bar mobile hamburger (conditionally mounted via `AnimatePresence`), full-viewport hero with oversized two-line `Brad` / `Ramnarinesingh.` single-`<h1>` treatment, thin gradient divider, and at most two understated ghost actions.
- **iOS Safari Browser Surroundings:** Keep website-controlled layers behind Safari's top status bar and bottom floating URL bar free of opaque strips or dark scrims (no `<meta name="theme-color">` darkening override, no full-width dark scrolled mobile header bar, no permanently mounted closed `.nav-mobile` overlay, and keep the full-width animated layers as a continuous document-height background on touch devices without scroll-driven transforms, viewport clipping, or fixed toolbar strips, plus the compact safe-area-inset `ScrollToTop` button).
- **Anti-Clutter Rules:** Never turn the homepage into a corporate dashboard, bento grid, or wall of boxed panels. Avoid redundant headings/subtitles, decorative project numbering (`01 / 02 / 03`), nested cards inside cards, Problem/Contribution/Highlights dumps on homepage cards, multi-box skill grids, repeated availability blocks, or corporate CTA boxes. Maintain balanced mobile and desktop section spacing without stacked double-padding gaps. Keep homepage cards concise (<35 words) and move deep technical architecture, SQL, and methodology into dedicated case studies.

## Standardized Motion & Interaction Architecture
- **Single Motion Source (`lib/motion.ts`):** Centralize easing curves (`EASE_FLUID`, `EASE_CINEMATIC`, `EASE_BLUR`, `EASE_SWEEP`), springs (`SPRING_CARD`), and duration tokens (`micro` 120–180ms, `layout` 150–220ms, `reveal` 250–600ms, `hero` ~0.9s, `highlightMs` ~2.5s).
- **Combine Entrance + Responsive FLIP Motion:** Preserve hero clip-path reveals, blur-resolution viewport entrances, section-heading `RevealSweep` streaks, cursor-reactive project-card lighting, spring card hovers, subtle 2–3s navigation destination highlighting (`lib/sectionHighlight.ts` + `SectionDestinationHighlight.tsx`), and floating `ScrollToTop.tsx` alongside `MotionProvider` (`reducedMotion="user"`) and `ResponsiveGrid`/`ResponsiveItem` (`layout="position"` translate3d-only FLIP transitions with a stable `LayoutGroup id`).
- **Resize Stability & Accessibility:** Resizing must smoothly reposition columns without distorting typography, flickering, overflowing horizontally, or replaying entrance animations. Strictly honour `prefers-reduced-motion: reduce`, single `<h1>` per route, `:focus-visible` outlines, skip-to-content link, and keyboard-accessible interactive controls and maps.

## Content Integrity, Tone & Privacy Rules
- Use **Canadian English** (`neighbourhood`, `résumé`, `normalised`, `standardised`, `modelling`, `analysed`, `catalogue`) and concise, natural copy free of AI buzzwords.
- Never fabricate metrics, accuracy, confusion matrices, employment history, benchmarks, or neighbourhood collision counts.
- Never publish personal phone numbers on the website or in `public/files/brad_ramnarinesingh_resume.pdf` without explicit confirmation from Brad.
- Keep public interactive demos isolated (client-side `localStorage` with synthetic data); never connect to academic Supabase instances or commit secrets/`.env` files.
- Keep `/projects/toronto-road-safety` as the canonical URL with a permanent redirect from `/projects/toronto-collisions`. Sync validated data via `scripts/sync-road-safety-data.mjs` from `Bradramnarinesingh/toronto-road-safety-analytics` and give collective credit to the U of T GGR381 student group without naming individual members.
- Maintain spreadsheet-formula-injection neutralization (`sanitizeCsvCell`) on any CSV export.

## Quality, Testing & Deployment Workflow
Before pushing changes to a feature branch, run and verify:
1. `npm run lint`
2. `npm run typecheck`
3. `npm test`
4. `npm run build`
5. `node tests/e2e/verify.mjs`
6. `npm audit --omit=dev --audit-level=high`

Standard workflow:
1. Work on a descriptive feature branch from `master` (never push directly to `master`).
2. Visually inspect desktop, tablet, and mobile viewports across browsers before pushing.
3. Keep Vercel configured to **Root Directory `.`**, **Framework Preset `Next.js`**, and production branch `master` while preserving the existing Vercel project, `brad1.dev` domain, DNS, HTTPS, and Vercel Analytics.
4. Confirm CI and Vercel preview pass and obtain visual approval before merging into `master`.

## Project Roadmap (Future Enhancements — Do Not Implement Prematurely)
- **Immersive Interactive Technical Case Studies:** Expand the individual project reports (`/projects/*`) in a dedicated future session into deeper interactive technical case studies featuring interactive architecture diagrams, runnable/explorable SQL query demonstrations, explorable findings, richer data comparisons, and visual storytelling—while keeping the homepage strictly minimalist and spacious.

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
