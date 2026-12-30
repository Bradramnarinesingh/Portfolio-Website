<!-- BEGIN:nextjs-agent-rules -->
# Project Instructions for Coding Agents (Codex, Claude, Antigravity)

This repository contains the production Next.js 16 + React 19 + TypeScript portfolio for Brad Ramnarinesingh (`https://brad1.dev`).
Heed Next.js 16 App Router conventions (`node_modules/next/dist/docs/`) before modifying routing, metadata, or headers.
<!-- END:nextjs-agent-rules -->

## Repository Layout
- Next.js app lives at repository root (`app/`, `components/`, `content/`, `lib/`, `public/`, `tests/`).
- Do not reintroduce nested legacy folders (`Portfolio Website/`, `brad-portfolio/`) or commit `.DS_Store` files.
- All portfolio bio, project summaries, experience, education, and skills live in `content/portfolio.ts`.

## Design System Rules
- Palette: dark charcoal (`#0b0d10` / `#13171e`), high-contrast off-white text (`#f2f4f7`, `#adb6c4`, `#8490a2`), restrained steel-teal accent (`#58b8cc`).
- Never introduce purple/violet gradients, glowing orbs, particle canvases, glassmorphism cards, floating logo clouds, skill percentage bars, fake terminals, or pulsing-dot hero badges.
- Critical content must render immediately in SSR HTML without JS-gated `opacity: 0` or `clip-path` hides.
- Preserve WCAG 2.2 AA contrast, single `<h1>` per route, `:focus-visible` outlines, skip-to-content link, and `prefers-reduced-motion` support.

## Content Integrity & Privacy Rules
- Never fabricate metrics, accuracy, confusion matrices, employment history, benchmarks, or neighbourhood collision counts.
- Never publish personal phone numbers on the website or in `public/files/brad_ramnarinesingh_resume.pdf` without explicit confirmation from Brad.
- Keep public interactive demos isolated (client-side `localStorage` with synthetic data); never connect to academic Supabase instances or commit secrets/`.env` files.
- Maintain spreadsheet-formula-injection neutralization (`sanitizeCsvCell`) on any CSV export.

## Quality & Testing Gates
Before pushing changes to a feature branch, run and verify:
1. `npm run lint`
2. `npm run typecheck`
3. `npm test`
4. `npm run build`
5. `node tests/e2e/verify.mjs` (or verify the `CI` workflow in GitHub Actions)

## Standard Update Workflow
1. Create a descriptive feature branch from `master` (never push directly to `master`).
2. Implement changes incrementally and review `git diff`.
3. Run lint, typecheck, unit tests, production build, and browser verification.
4. Commit meaningful milestones and push to the feature branch.
5. Open a pull request against `master`, confirm GitHub Actions + Vercel preview pass, and wait for human approval before merging.
6. Verify production deployment on `https://brad1.dev` after merge.
