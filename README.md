# Brad Ramnarinesingh — Portfolio Website (`brad1.dev`)

Personal portfolio website for **Brad Ramnarinesingh**, Computer Science student at the University of Toronto (Expected Spring 2027) building web applications, geospatial SQL pipelines, and applied machine learning tools.

- **Live Website:** https://brad1.dev
- **Repository:** https://github.com/Bradramnarinesingh/Portfolio-Website
- **Contact:** bradramnarinesingh@gmail.com

---

## Technical Stack

- **Framework:** Next.js 16 (App Router), React 19, TypeScript (strict mode)
- **Styling:** Tailwind CSS v4 + midnight-blue design system (`app/globals.css`)
- **Typography:** Self-hosted `geist` (`GeistSans` and `GeistMono`)
- **Motion:** Framer Motion 12 (original clip-path & blur-resolution entrances, `RevealSweep`, spring card hover, cursor-reactive glow, and translate3d-only FLIP responsive layout transitions) + optimised interference-wave canvas (`AmbientField.tsx`)
- **Analytics:** `@vercel/analytics/next` (enabled on Vercel deployments)
- **Testing:** Node 22 native test runner (`tests/unit/*.test.ts`) + Playwright E2E verification (`tests/e2e/verify.mjs`)
- **CI / Deployment:** GitHub Actions (`.github/workflows/ci.yml`), Dependabot, and Vercel

---

## Repository Structure

```text
app/
  layout.tsx                           # Root layout, ambient backdrop, metadata, Person JSON-LD
  page.tsx                             # Homepage (Hero, Selected Work, About, Experience & Skills, Contact)
  globals.css                          # Midnight-blue (#050814) tokens, glass cards, reduced-motion, print CSS
  resume/page.tsx                      # Print-friendly web résumé + PDF download (phone-number-free)
  projects/
    toronto-road-safety/page.tsx       # 158-neighbourhood PostGIS choropleth, trends & rank-shift analysis
    inventory-management/page.tsx      # Isolated client-side CRUD & CSV dry-run validation sandbox
    news-credibility-classifier/page.tsx # Deterministic clean_text() inspector & Keras MLP case study
    housing-price-prediction/page.tsx  # Peel Region 2005–2022 explorer & Gradient Boosting audit
  opengraph-image.tsx                  # Dynamic Open Graph social preview card
  sitemap.ts / robots.ts / manifest.ts # SEO & web app manifest
  not-found.tsx / error.tsx            # Custom 404 & client error boundary
components/
  AmbientField.tsx                     # Flowing interference-wave canvas (pauses when hidden / reduced motion)
  MotionProvider.tsx                   # Reduced-motion-safe 190ms Framer Motion & matchMedia breakpoint provider
  ResponsiveMotion.tsx                 # Fluid FLIP layout="position" grid wrappers (stable LayoutGroup id)
  RevealSweep.tsx                      # One-shot light sweep on section labels
  Navigation.tsx                       # Minimal "Brad." fixed header, scroll blur, animated hamburger
  Footer.tsx                           # Minimal footer
  CaseStudyShell.tsx                   # Editorial case-study wrapper & CreativeWork JSON-LD
  sections/                            # Hero, Work, About, Experience, Contact
  collisions/                          # CollisionDashboard, TorontoChoroplethMap, SqlWalkthrough
  inventory/                           # InventorySandbox (localStorage-isolated CRUD + CSV dry-run)
  ml/                                  # NlpPipelineInspector (deterministic mirror of fake_news.py)
  housing/                             # HousingExplorer (verified 72-row Peel Region dataset)
content/
  portfolio.ts                         # Single source of truth for typed bio, projects, experience, skills
lib/
  roadSafety.ts                        # Verified 2022–2025 collision constants, GeoJSON projection & choropleth
  inventory.ts                         # SKU/barcode validation, duplicate detection, safe CSV import/export
  nlpPipeline.ts                       # Deterministic clean_text() mirror
  housing.ts                           # Verified 72-row Peel Region CSV dataset & CAGR helpers
  viewportMotion.ts / useMobileLayout.ts # Viewport fade + React 19 SSR-safe mobile breakpoint hook
scripts/
  sync-road-safety-data.mjs            # Ingests validated exports from toronto-road-safety-analytics
public/
  data/toronto-road-safety/bundle.json # Synced 158-neighbourhood metrics, GeoJSON, trends & QA audit
  files/brad_ramnarinesingh_resume.pdf # Public 1-page PDF résumé (phone number redacted)
tests/
  unit/                                # Unit tests for road safety sync, GIS projection, inventory, NLP, housing
  e2e/verify.mjs                       # Playwright E2E, 158-polygon check, redirect, resize & header checks
```

---

## Key Projects

- **Toronto Road Safety Analytics (`/projects/toronto-road-safety`, with permanent redirect from `/projects/toronto-collisions`):** Interactive 158-neighbourhood GeoJSON choropleth synced from `Bradramnarinesingh/toronto-road-safety-analytics` (`npm run sync:road-safety`), five metric lenses (`Raw Injury Count`, `Per Road km`, `Per Ped. Network km`, `Per 1,000 Residents`, `Fatal Events`), side-by-side neighbourhood comparison, annual/monthly/day-of-week/hourly trends, verified population reconciliation (`6,020` / `4,416` / `4,323` / `4,086` / `94`), `EPSG:26917` PostGIS SQL views, spatial QA audit, and collective credit to the U of T GGR381 student project group.
- **Inventory Management System (`/projects/inventory-management`):** Isolated client-side browser sandbox (`localStorage`) using synthetic retail data with full CRUD, SKU/barcode validation, duplicate detection, low-stock alerts, dry-run CSV import validator, and formula-safe CSV export.
- **News Credibility Classifier (`/projects/news-credibility-classifier`):** Interactive deterministic `clean_text()` and stylometric punctuation-ratio inspector paired with the verified `fake_news.py` TF-IDF + Keras MLP architecture and honest leakage/bias audit.
- **Housing Price Prediction (`/projects/housing-price-prediction`):** Interactive 72-row Peel Region resale dataset explorer (2005–2022) paired with a transparent audit of `GradientBoostingRegressor`, temporal extrapolation limits, and README discrepancies.

---

## Local Development & Verification

```bash
npm ci
npm run dev           # http://localhost:3000
npm run lint
npm run typecheck
npm test
npm run build
node tests/e2e/verify.mjs
```

To re-sync Toronto Road Safety data after updating `toronto-road-safety-analytics`:

```bash
npm run sync:road-safety -- --source ../toronto-road-safety-analytics
```

---

## Deployment & Vercel Root Directory Migration

This repository was consolidated from `brad-portfolio/` to the repository root on `redesign/portfolio-2027`. The existing Vercel project (`portfolio-website`, serving `https://brad1.dev`) still targets `Root Directory: brad-portfolio`.

### Coordinated Merge Procedure
1. Review the visual preview and confirm GitHub Actions (`CI`) passes on PR #5.
2. Merge `redesign/portfolio-2027` into `master`.
3. Immediately in **Vercel Dashboard → `portfolio-website` → Settings → General → Build & Development Settings**:
   - Change **Root Directory** from `brad-portfolio` to repository root (empty / `.`).
   - Confirm **Framework Preset** is set to **Next.js** (currently `Create React App`, overridden by `vercel.json`).
   - Do **not** delete the project or alter custom domain DNS / HTTPS / Analytics for `brad1.dev`.
4. Trigger or verify the resulting production deployment on `https://brad1.dev`.

### Rollback Procedure
Tag `backup/pre-redesign-2026` preserves commit `2f8899c`. Promote the previous deployment in **Vercel Dashboard → Deployments** for zero-downtime rollback, or restore `Root Directory: brad-portfolio` and `git revert -m 1 <merge-sha>`.
