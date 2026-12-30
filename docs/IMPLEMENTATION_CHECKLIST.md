# Portfolio Redesign Persistent Implementation Checklist

**Branch:** `redesign/portfolio-2027`  
**Backup Reference:** tag `backup/pre-redesign-2026` (commit `2f8899c` on `master`)  
**Last Updated:** 2026-12-30

---

## Milestone Status

- [x] **M1 — Phase 1 Audit & Backup:** Audited repository history, tracked files, `brad-portfolio/`, legacy `Portfolio Website/`, resume PDF, GitHub deployments, and external ML repos (`fake-news-detector`, `House-Prices-Prediction`). Created `backup/pre-redesign-2026` tag and `redesign/portfolio-2027` branch.
- [x] **M2 — Phase 2 Repository Cleanup:** Consolidated `brad-portfolio/` to repo root via `git mv`, removed `Portfolio Website/`, `.DS_Store`, starter SVGs, and wrapper `package.json`; consolidated `.gitignore`; added `.env.example`; replaced public resume PDF with a 1-page phone-number-free version.
- [x] **M3 — Phases 3 & 4 Core Redesign:** Implemented restrained dark-charcoal design system (`app/globals.css`), Navigation, Hero, Selected Work (3 featured + 1 secondary), Experience & Education, Categorized Skills, About & Contact (accessible mailto + copy-to-clipboard), Footer (discreet source link), `/resume`, `not-found.tsx`, and `error.tsx`.
- [x] **M4 — Phase 5 Toronto Pedestrian Collision Analytics:** Built `/projects/toronto-collisions` with verified 2022–2025 trends (4,323 injury, 94 fatal, +19.74%), denominator lens switcher (Wexford/Maryvale `#1 → #40`), reconciliation table (`4,323`, `4,086`, `94`, `4,416`, `6,020`), PostGIS architecture & SQL walkthrough, honest GeoJSON ingestion contract, and standalone `/home/antigravity/toronto-collision-analytics` repo scaffold.
- [x] **M5 — Phases 6 & 7 Inventory & ML Case Studies:** Built `/projects/inventory-management` (isolated `localStorage` CRUD, SKU/barcode validation, duplicate scanner, low-stock alerts, CSV dry-run previewer, formula-safe CSV export), `/projects/news-credibility-classifier` (verified TF-IDF + Keras MLP architecture + deterministic `clean_text()` inspector + leakage critique), and `/projects/housing-price-prediction` (interactive 72-row Peel Region dataset explorer + README discrepancy audit).
- [x] **M6 — Phases 8 & 9 Security & SEO:** Configured CSP and HTTP security headers (`next.config.ts`), disabled `X-Powered-By`, added `sitemap.ts`, `robots.ts`, `opengraph-image.tsx`, `Person` and `CreativeWork` JSON-LD, and secret-pattern scanning.
- [x] **M7 — Phase 10 Testing:** Added 15 unit tests (`tests/unit/*.test.ts`) + Playwright E2E suite (`tests/e2e/verify.mjs`) verifying all 6 routes, security headers, 404, 9 responsive widths (320–2560px), interactive demos, mobile nav, and reduced motion.
- [x] **M8 — Phases 11 & 12 CI, Docs & PR:** Configured `.github/workflows/ci.yml` (minimal permissions), `.github/dependabot.yml`, rewrote `README.md`, updated `AGENTS.md` / `CLAUDE.md`, and opened PR against `master`.

---

## Items Requiring Manual Owner Intervention / Confirmation

1. **Vercel Root Directory Coordination (Preview & Production Merge):**
   - Existing `master` builds from Vercel Root Directory `brad-portfolio`. On `redesign/portfolio-2027`, the Next.js app now lives at repository root (`./`), causing Vercel's automatic branch preview to fail until Root Directory is cleared in Vercel Project Settings (`Settings → Build & Development Settings → Root Directory`).
   - Coordinate clearing Root Directory to `./` in Vercel right before/during PR merge so `brad1.dev` transitions cleanly with zero downtime.
2. **Upload `GGR381 Group Project` Reference Folder:**
   - Not present in the remote VM workspace. Once uploaded or processed locally via `toronto-collision-analytics/scripts/preprocess.py` with approved, sanitized exports from `GGR381_Results/`, drop the generated static JSON/GeoJSON into `public/data/toronto-collisions/` to activate full 158-neighbourhood choropleth mapping without fabricating any data.
   - Confirm group-project publication rights & personal contribution boundaries before making `toronto-collision-analytics` public on GitHub.
3. **Resume Phone Number Confirmation:**
   - The original `brad_ramnarinesingh_resume.pdf` on `master` displayed a phone number. On `redesign/portfolio-2027`, `public/files/brad_ramnarinesingh_resume.pdf` was replaced with a 1-page phone-number-free PDF preserving verified content. Confirm or replace with your preferred redacted export before merging.
4. **Education Minors / Start Year Confirmation:**
   - Existing sources conflicted between *CS Major* (resume), *CS Major; Minors in Mathematics & Geospatial Data Science, 2021–Present* (old `data.ts`), and *CS, Mathematics & Statistics* (old `Hero.tsx`). Currently published safely as *University of Toronto — Honours Bachelor of Science, Computer Science Major (Expected Spring 2027)*. Confirm if you want specific minors added.
5. **External ML Repository Updates (Authorized Separately):**
   - `Bradramnarinesingh/House-Prices-Prediction`: `README.md` erroneously describes Linear Regression and Java components while code uses `GradientBoostingRegressor`; `prepare_data()` computes `.pct_change()` across stacked descending geographies.
   - `Bradramnarinesingh/fake-news-detector`: `TfidfVectorizer.fit_transform()` runs before `train_test_split()`; adding saved test evaluation metrics & confusion matrix JSON would enrich the case study.
   - No changes were pushed to either external repo without authorization.
6. **GitHub Pages Cleanup (Optional):**
   - Repository `has_pages: true` still runs legacy `github-pages` deployments alongside Vercel on pushes to `master`. Consider disabling GitHub Pages in repo settings once Vercel serves `brad1.dev` exclusively.
