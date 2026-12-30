# Brad Ramnarinesingh — Portfolio Website (`brad1.dev`)

Production portfolio website for **Brad Ramnarinesingh**, Computer Science student at the University of Toronto (Expected Spring 2027) focused on software development, databases, geospatial data engineering, web applications, and applied machine learning.

- **Live Website:** https://brad1.dev
- **Repository:** https://github.com/Bradramnarinesingh/Portfolio-Website
- **Contact:** bradramnarinesingh@gmail.com

---

## Technical Stack

- **Framework:** Next.js 16 (App Router), React 19, TypeScript (strict mode)
- **Styling:** Tailwind CSS v4 + semantic CSS custom properties (`app/globals.css`)
- **Typography:** Self-hosted `geist` (`GeistSans` and `GeistMono`)
- **Analytics:** `@vercel/analytics/next`
- **Testing:** Node 22 native test runner (`tests/unit/*.test.ts`) + Playwright E2E verification (`tests/e2e/verify.mjs`)
- **CI / Deployment:** GitHub Actions (`.github/workflows/ci.yml`), Dependabot, and Vercel GitHub integration

---

## Repository Structure

```text
app/
  layout.tsx                           # Root layout, metadata, Person JSON-LD, Vercel Analytics
  page.tsx                             # Homepage (Hero, Selected Work, Experience, Skills, About, Contact)
  globals.css                          # Dark charcoal design tokens, contrast, focus, reduced-motion, print CSS
  resume/page.tsx                      # Print-friendly web resume + PDF download (phone-number-free)
  projects/
    toronto-road-safety/page.tsx       # Flagship geospatial SQL, 158-neighbourhood choropleth & analytics
    inventory-management/page.tsx      # Interactive isolated client-side CRUD & CSV validation sandbox
    news-credibility-classifier/page.tsx # Verified TF-IDF + Keras MLP pipeline & preprocessing inspector
    housing-price-prediction/page.tsx  # Peel Region 2005–2022 data explorer & repository audit
  opengraph-image.tsx                  # Dynamic Open Graph social preview card
  sitemap.ts                           # XML sitemap
  robots.ts                            # Crawler directives
  manifest.ts                          # Web app manifest
  not-found.tsx                        # Custom 404 route
  error.tsx                            # Client error boundary
components/
  MotionProvider.tsx                   # Reduced-motion-safe 190ms Framer Motion & matchMedia breakpoint provider
  ResponsiveMotion.tsx                 # Fluid FLIP layout="position" grid wrappers (undistorted text reflow)
  Navigation.tsx                       # Sticky header, skip link, animated mobile drawer & breakpoint auto-close
  Footer.tsx                           # Footer with discreet portfolio source code attribution
  CaseStudyShell.tsx                   # Shared case study header, provenance banner, CreativeWork JSON-LD
  ProjectPreviews.tsx                  # Data-driven visual previews for project cards
  sections/                            # Hero, Work, Experience, Skills, AboutContact
  collisions/                          # CollisionDashboard, TorontoChoroplethMap, SqlWalkthrough
  inventory/                           # InventorySandbox (localStorage-isolated CRUD + CSV dry-run)
  ml/                                  # NlpPipelineInspector (deterministic mirror of fake_news.py)
  housing/                             # HousingExplorer (verified 72-row Peel Region dataset)
content/
  portfolio.ts                         # Single source of truth for typed bio, projects, experience, skills
lib/
  roadSafety.ts                        # Verified 2022–2025 collision totals, GeoJSON projection & choropleth logic
  inventory.ts                         # SKU/barcode validation, duplicate detection, safe CSV import/export
  nlpPipeline.ts                       # Deterministic clean_text() mirror
  housing.ts                           # Verified 72-row Peel Region CSV dataset & CAGR/projection helpers
scripts/
  sync-road-safety-data.mjs            # Ingests data/processed/{json,csv,geojson} from toronto-road-safety-analytics
public/
  files/brad_ramnarinesingh_resume.pdf # Public 1-page PDF resume (phone number redacted)
tests/
  unit/                                # Unit tests for data reconciliation, GIS projection, inventory, NLP, housing
  e2e/verify.mjs                       # Playwright E2E, redirect, continuous resize, orientation & header checks
docs/
  IMPLEMENTATION_CHECKLIST.md          # Persistent milestone tracker, decisions, and manual approval gates
```

---

## Key Features

- **Recruiter-first hierarchy:** Concise hero with Spring 2027 availability, direct project links, downloadable & print-friendly resume, and copy-to-clipboard email contact with live feedback.
- **Toronto Road Safety Analytics (`/projects/toronto-road-safety`, with permanent redirect from `/projects/toronto-collisions`):** Verified 2022–2025 citywide trends (4,323 injury events, 94 fatal events, +19.74% change), denominator-lens comparison (highlighting Wexford/Maryvale shifting from `#1` raw to `#40` road-length-adjusted), population reconciliation (`4,323` vs `4,086`, `4,416`, `6,020`), PostGIS architecture & SQL walkthrough, 158-neighbourhood GeoJSON choropleth + comparison explorer synced from `Bradramnarinesingh/toronto-road-safety-analytics` (`npm run sync:road-safety`), and collective attribution to the U of T GGR381 student project group.
- **Inventory Management System (`/projects/inventory-management`):** Isolated client-side sandbox (`localStorage`) using realistic synthetic retail data with full CRUD, SKU/barcode validation, duplicate scanner, low-stock alerts, dry-run CSV import validator, and spreadsheet-formula-injection-safe CSV export.
- **Machine Learning Case Studies:** Honest technical walkthroughs of `fake-news-detector` (TF-IDF + punctuation ratio + Keras MLP + deterministic feature inspector) and `House-Prices-Prediction` (interactive 72-row Peel Region dataset explorer + `GradientBoostingRegressor` and README discrepancy audit).

---

## Local Development

```bash
# 1. Install dependencies (Node.js 22+)
npm ci

# 2. Start local development server
npm run dev
```

Open `http://localhost:3000`.

---

## Testing & Verification

```bash
# TypeScript strict typecheck
npm run typecheck

# ESLint
npm run lint

# Unit tests (Node 22 native TypeScript runner)
npm test

# Production build
npm run build

# Playwright E2E verification (requires built .next/ and Playwright Chromium)
node tests/e2e/verify.mjs
```

---

## Security & Privacy Considerations

- **No live database credentials or backend secrets:** The portfolio is static-first and never connects to academic Supabase or private databases.
- **Security headers (`next.config.ts`):** Enforces Content Security Policy (CSP), `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, HSTS, and disables `X-Powered-By`.
- **CSV export safety:** Inventory exports neutralize spreadsheet formula prefixes (`=`, `+`, `-`, `@`, tab, CR) via `sanitizeCsvCell()`.
- **Public resume privacy:** Personal phone numbers are excluded from both `/resume` and `public/files/brad_ramnarinesingh_resume.pdf`.
- **Minimal CI permissions:** `.github/workflows/ci.yml` runs with `permissions: { contents: read }`.

---

## Deployment & Vercel Root Directory Migration

This repository was consolidated from `brad-portfolio/` to the repository root on `redesign/portfolio-2027`.

### Coordinated Merge Procedure
1. Review the PR and confirm GitHub Actions (`CI`) passes.
2. In the **Vercel Dashboard → Project Settings → Build & Development Settings → Root Directory**:
   - Clear `brad-portfolio` (set Root Directory to repository root `./`) immediately alongside merging `redesign/portfolio-2027` into `master`.
   - Do **not** delete the existing Vercel project or modify custom domain DNS for `brad1.dev`.
3. Verify the production deployment on `https://brad1.dev`, including `/resume`, `/projects/*`, `/sitemap.xml`, and HTTP security headers.

### Rollback Procedure
A Git tag `backup/pre-redesign-2026` preserves the exact pre-redesign `master` commit (`2f8899c`).
1. To roll back production immediately on Vercel: promote the previous working deployment in **Vercel Dashboard → Deployments** (zero-downtime instant rollback).
2. To roll back Git history cleanly without force-pushing:
   - Restore Vercel Root Directory to `brad-portfolio`.
   - Revert the merge commit on `master` via `git revert -m 1 <merge-sha>` and push to `master`.

---

## Data Sources & Attribution

- **Toronto Pedestrian Collision Analytics:** Toronto Police Service Public Safety Data Portal and City of Toronto Open Data (Open Government Licence – Toronto). Extended independently from U of T GGR381 coursework.
- **Housing Price Prediction:** Historical Peel Region resale home price records (`Average_Resale_Home_Prices.csv`, 2005–2022) from `Bradramnarinesingh/House-Prices-Prediction`.
- **Inventory Management Sandbox:** 100% synthetic retail catalog data; zero confidential employer inventory, pricing, or customer data.

---

## Adding Future Projects

1. Add a typed `ProjectSummary` entry in `content/portfolio.ts` (set `featured: true` or `false`).
2. Add a visual preview branch in `components/ProjectPreviews.tsx`.
3. Create a route at `app/projects/<slug>/page.tsx` wrapped in `CaseStudyShell`.
4. Add unit tests under `tests/unit/` and add the route to `ROUTES` in `tests/e2e/verify.mjs`.
5. Run `npm run lint`, `npm run typecheck`, `npm test`, and `npm run build` before opening a PR.
