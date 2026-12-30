# Portfolio Redesign Persistent Implementation Checklist

**Branch:** `redesign/portfolio-2027`  
**Pull Request:** https://github.com/Bradramnarinesingh/Portfolio-Website/pull/5  
**Backup Reference:** tag `backup/pre-redesign-2026` (commit `2f8899c` on `master`)  
**Last Updated:** 2026-12-30

---

## Milestone Status

- [x] **M1 — Audit & Backup:** Audited repository history, tracked files, `brad-portfolio/`, legacy `Portfolio Website/`, resume PDF, GitHub deployments, and external ML repos (`fake-news-detector`, `House-Prices-Prediction`). Created `backup/pre-redesign-2026` tag and `redesign/portfolio-2027` branch.
- [x] **M2 — Repository Cleanup:** Consolidated `brad-portfolio/` to repo root via `git mv`, removed `Portfolio Website/`, `.DS_Store`, starter SVGs, and wrapper `package.json`; consolidated `.gitignore`; added `.env.example`; replaced public resume PDF with a 1-page phone-number-free version.
- [x] **M3 — Core Redesign & Fluid Layout Motion:** Implemented dark-charcoal design system (`app/globals.css`), Navigation, Hero, Selected Work, Experience & Education, Categorized Skills, About & Contact, Footer, `/resume`, `not-found.tsx`, and `error.tsx`. Added `MotionProvider` (`reducedMotion="user"`, `190ms` `[0.22, 1, 0.36, 1]`, discrete `matchMedia` breakpoint detection) and `ResponsiveGrid`/`ResponsiveItem` (`layout="position"` translate3d-only FLIP animations preserving crisp natural text reflow across breakpoints and desktop/mobile nav transitions).
- [x] **M4 — Toronto Road Safety Analytics (`/projects/toronto-road-safety`):** Renamed route to `/projects/toronto-road-safety` with permanent redirect from `/projects/toronto-collisions` in `next.config.ts`. Removed duplicate local `toronto-collision-analytics` scaffold in favor of `https://github.com/Bradramnarinesingh/toronto-road-safety-analytics`. Implemented 158-neighbourhood GeoJSON SVG choropleth renderer (`TorontoChoroplethMap.tsx`), multi-metric switcher, hover/keyboard inspection, side-by-side comparison (up to 2 neighbourhoods), sortable rankings, verified 2022–2025 annual trends, denominator reconciliation (`4,323` / `4,086` / `94` / `4,416` / `6,020`), PostGIS SQL walkthrough, `scripts/sync-road-safety-data.mjs` ingestion script, and collective attribution to the U of T GGR381 student project group (without naming individual members).
- [x] **M5 — Inventory & ML Case Studies:** Built `/projects/inventory-management` (isolated `localStorage` CRUD using React 19 `useSyncExternalStore`, SKU/barcode validation, duplicate detection, low-stock alerts, CSV dry-run previewer, formula-safe CSV export), `/projects/news-credibility-classifier` (verified TF-IDF + Keras MLP architecture + deterministic `clean_text()` inspector + leakage critique), and `/projects/housing-price-prediction` (72-row Peel Region dataset explorer + README discrepancy audit).
- [x] **M6 — Security, SEO, Testing & CI:** Configured CSP + HTTP security headers (`next.config.ts`), disabled `X-Powered-By`, added `sitemap.ts`, `robots.ts`, `opengraph-image.tsx`, `Person` & `CreativeWork` JSON-LD, 17 unit tests (`tests/unit/*.test.ts`), Playwright E2E suite (`tests/e2e/verify.mjs` including redirect, continuous resize, zero text distortion, and mobile orientation flip tests), blocking `npm audit --omit=dev --audit-level=high` in `.github/workflows/ci.yml`, and `.github/dependabot.yml`.

---

## Items Requiring Manual Owner Intervention / Confirmation

1. **Grant Antigravity GitHub App Access to `Bradramnarinesingh/toronto-road-safety-analytics` (Private Repo):**
   - `gh repo view` / `gh api` returned `HTTP 403: Resource not accessible by integration` and unauthenticated `git ls-remote` prompted for credentials, confirming the repo is private and not yet granted to the **Antigravity for GitHub** app or attached to this project.
   - To sync the 158-neighbourhood GeoJSON & normalized metric exports (`data/processed/json/`, `data/processed/csv/`, `data/processed/geojson/`):
     - Either grant the **Antigravity for GitHub** app access at `https://github.com/apps/antigravity-for-github/installations/new`, attach `Bradramnarinesingh/toronto-road-safety-analytics` to this project, and reply so I can ingest and commit `public/data/toronto-road-safety/bundle.json`;
     - Or run locally: `npm run sync:road-safety -- --source ../toronto-road-safety-analytics` and commit `public/data/toronto-road-safety/bundle.json`.
2. **Vercel Root Directory Migration (`brad-portfolio` → `./`):**
   - Confirmed via Vercel's PR #5 status payload (`prj_VcE33GGaRCb1cQFGMES08RmYS9T4`) that Vercel's Root Directory is currently set to `"brad-portfolio"`.
   - Clearing Root Directory in **Vercel Dashboard → Project Settings → Build & Development Settings** cannot be executed from this sandbox (no Vercel token/CLI).
   - Recommended safe cutover: once GitHub Actions `CI` passes green on PR #5, coordinate clearing Root Directory to `./` in Vercel right alongside merging PR #5 into `master` (or temporarily verify a preview deployment first), without deleting the project or altering `brad1.dev` DNS.
3. **GitHub Actions Runner Queue Status:**
   - Verify that PR #5's `CI` workflow (`Lint, Typecheck, Unit Tests & Build` + `Playwright Browser Verification`) transitions from `queued` to `success` on GitHub before merging. (Earlier runs remained queued in GitHub's runner pool.)
4. **Resume Phone Number & Education Minors Confirmation:**
   - Public `public/files/brad_ramnarinesingh_resume.pdf` omits the phone number present on `master`.
   - Education currently reads *University of Toronto — Honours B.Sc., Computer Science Major (Expected Spring 2027)*. Confirm if specific minors should be added.
5. **External ML Repository Updates (Authorized Separately):**
   - No commits pushed to `House-Prices-Prediction` or `fake-news-detector` without explicit authorization.
