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
- **Signature Atmosphere:** Preserve the three-layer ambient field (CSS dot-grid substrate, subtle drifting indigo/teal gradient orbs, and the interference-wave canvas `AmbientField.tsx` that pauses automatically when `document.hidden` or `prefers-reduced-motion: reduce`).
- **Typography & Hero:** Keep Geist Sans / Geist Mono, the `"Brad."` wordmark, minimal fixed header with scroll-dependent blur and animated 3-bar mobile hamburger, full-viewport hero with oversized two-line `Brad` / `Ramnarinesingh.` single-`<h1>` treatment, thin gradient divider, and at most two understated ghost actions.
- **Anti-Clutter Rules:** Never turn the homepage into a corporate dashboard, bento grid, or wall of boxed panels. Avoid redundant headings/subtitles, decorative project numbering (`01 / 02 / 03`), nested cards inside cards, Problem/Contribution/Highlights dumps on homepage cards, multi-box skill grids, repeated availability blocks, or corporate CTA boxes. Keep homepage cards concise (<35 words) and move deep technical architecture, SQL, and methodology into dedicated case studies (with interactive demos presented first and deeper documentation below or in collapsible `<details className="disclosure">` sections).

## Animation & Motion Architecture
- **Combine Entrance + Responsive FLIP Motion:** Keep the original hero clip-path reveals, blur-resolution viewport entrances (`lib/viewportMotion.ts`), section-heading `RevealSweep` streaks, cursor-reactive project-card lighting, and spring card hovers alongside `MotionProvider` (`reducedMotion="user"`, `190ms` `[0.22, 1, 0.36, 1]`) and `ResponsiveGrid`/`ResponsiveItem` (`layout="position"` translate3d-only FLIP transitions).
- **Resize Stability:** Use a stable `LayoutGroup id` per grid so resizing smoothly transitions columns without distorting typography, flickering, overflowing horizontally, or replaying entrance animations.
- **Accessibility:** Strictly honour `prefers-reduced-motion: reduce`, single `<h1>` per route, `:focus-visible` outlines, skip-to-content link, and keyboard-accessible interactive controls and maps.

## Content Integrity, Tone & Privacy Rules
- Use **Canadian English** (`neighbourhood`, `résumé`, `normalised`, `standardised`, `modelling`, `analysed`, `catalogue`) and concise, natural copy free of AI buzzwords.
- Never fabricate metrics, accuracy, confusion matrices, employment history, benchmarks, or neighbourhood collision counts.
- Never publish personal phone numbers on the website or in `public/files/brad_ramnarinesingh_resume.pdf` without explicit confirmation from Brad.
- Keep public interactive demos isolated (client-side `localStorage` with synthetic data); never connect to academic Supabase instances or commit secrets/`.env` files.
- Keep `/projects/toronto-road-safety` as the canonical URL with a permanent redirect from `/projects/toronto-collisions`. Sync validated data via `scripts/sync-road-safety-data.mjs` from `Bradramnarinesingh/toronto-road-safety-analytics` and give collective credit to the U of T GGR381 student group without naming individual members.
- Maintain spreadsheet-formula-injection neutralization (`sanitizeCsvCell`) on any CSV export.

## Quality & Testing Gates
Before pushing changes to a feature branch, run and verify:
1. `npm run lint`
2. `npm run typecheck`
3. `npm test`
4. `npm run build`
5. `node tests/e2e/verify.mjs`
6. `npm audit --omit=dev --audit-level=high`

## Standard Update Workflow
1. Work on a descriptive feature branch from `master` (never push directly to `master`).
2. Visually inspect changes across desktop, tablet, and mobile viewports before pushing.
3. Run lint, typecheck, unit tests, production build, and browser verification.
4. Commit meaningful milestones and push to the feature branch.
5. Open or update a pull request against `master`, confirm CI passes, and wait for Brad's visual review before merging or changing production Vercel settings.

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
