import type { Metadata } from "next";
import { secondaryProjects } from "@/content/portfolio";
import { CaseStudyShell } from "@/components/CaseStudyShell";
import { HousingExplorer } from "@/components/housing/HousingExplorer";

const project = secondaryProjects.find((p) => p.slug === "housing-price-prediction")!;

export const metadata: Metadata = {
  title: project.title,
  description:
    "Peel Region historical resale home price analysis (2005–2022), GradientBoostingRegressor audit, and documentation review.",
  alternates: { canonical: "/projects/housing-price-prediction" },
};

export default function HousingPricePredictionPage() {
  return (
    <CaseStudyShell project={project}>
      <HousingExplorer />

      <section aria-label="Modelling notes and audit" className="space-y-6 pt-4">
        <details className="disclosure" open>
          <summary>
            <div>
              <span className="section-label">Implementation &amp; Audit</span>
              <h2 className="m-0 mt-1 text-lg font-semibold text-[var(--text-primary)]">
                GradientBoostingRegressor, Extrapolation Limits &amp; Known Bugs
              </h2>
            </div>
            <span className="disclosure__chevron" aria-hidden="true">
              +
            </span>
          </summary>

          <div className="pt-5 grid grid-cols-1 lg:grid-cols-2 gap-8 text-sm leading-relaxed text-[var(--text-secondary)]">
            <ul className="m-0 pl-4 space-y-2.5">
              <li>
                <strong className="text-[var(--text-primary)]">Model setup:</strong>{" "}
                <code className="text-xs">
                  GradientBoostingRegressor(n_estimators=100, learning_rate=0.1, max_depth=3)
                </code>{" "}
                with <code className="text-xs">StandardScaler</code> and an 80/20 split evaluated by
                Mean Absolute Error (MAE).
              </li>
              <li>
                <strong className="text-[var(--text-primary)]">Out-of-sample growth heuristic:</strong>{" "}
                Because decision-tree ensembles cannot extrapolate past the latest observed training
                year (2022), future projections switch to a damped compound-growth formula (
                <code className="text-xs">0.8 × avg_change × 0.9^years_ahead</code>) capped at 15%
                per year.
              </li>
            </ul>

            <ul className="m-0 pl-4 space-y-2.5">
              <li>
                <strong className="text-[var(--text-primary)]">README discrepancy:</strong> The
                external repo&apos;s README mentions Linear Regression and Java components, whereas
                the committed script is Python-only using{" "}
                <code className="text-xs">GradientBoostingRegressor</code>.
              </li>
              <li>
                <strong className="text-[var(--text-primary)]">Cross-geography ordering:</strong>{" "}
                The CSV stores four geographies in descending year order (2022 → 2005); calling{" "}
                <code className="text-xs">.pct_change()</code> without sorting ascending per
                municipality introduces boundary jumps.
              </li>
              <li>
                <strong className="text-[var(--text-primary)]">Validation upgrade:</strong>{" "}
                Replacing random train/test splitting with chronological holdout (train 2005–2018,
                test 2019–2022) per municipality provides more realistic forecast error estimates.
              </li>
            </ul>
          </div>
        </details>
      </section>
    </CaseStudyShell>
  );
}
