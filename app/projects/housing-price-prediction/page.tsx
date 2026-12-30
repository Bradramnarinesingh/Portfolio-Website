import type { Metadata } from "next";
import { secondaryProjects } from "@/content/portfolio";
import { CaseStudyShell } from "@/components/CaseStudyShell";
import { HousingExplorer } from "@/components/housing/HousingExplorer";

const project = secondaryProjects.find((p) => p.slug === "housing-price-prediction")!;

export const metadata: Metadata = {
  title: project.title,
  description:
    "Peel Region historical resale home price analysis (2005–2022), GradientBoostingRegressor audit, and documentation discrepancy review.",
  alternates: { canonical: "/projects/housing-price-prediction" },
};

export default function HousingPricePredictionPage() {
  return (
    <CaseStudyShell
      project={project}
      originNote="Verified directly against github.com/Bradramnarinesingh/House-Prices-Prediction (House_Prices_Prediction.py, README.md, and Average_Resale_Home_Prices.csv). No unsolicited commits were made to that separate repository; audit findings and proposed documentation fixes are documented transparently below."
    >
      <HousingExplorer />

      {/* Implementation vs Documentation Audit */}
      <section aria-labelledby="housing-audit-heading" className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="panel p-6 space-y-3">
          <span className="section-kicker">Verified Implementation</span>
          <h2 id="housing-audit-heading" className="m-0 text-lg font-semibold text-[var(--text-primary)]">
            GradientBoostingRegressor + Damped Future Heuristic
          </h2>
          <ul className="m-0 pl-5 space-y-2 text-sm leading-relaxed text-[var(--text-secondary)]">
            <li>
              <strong className="text-[var(--text-primary)]">Model:</strong>{" "}
              <code className="text-xs">GradientBoostingRegressor(n_estimators=100, learning_rate=0.1, max_depth=3, random_state=42)</code>{" "}
              paired with <code className="text-xs">StandardScaler</code> and an 80/20 random
              train/test split evaluated via Mean Absolute Error (MAE).
            </li>
            <li>
              <strong className="text-[var(--text-primary)]">Why future years use a growth heuristic:</strong>{" "}
              Tree ensembles partition feature space into piecewise-constant leaves and cannot
              extrapolate beyond the maximum training year (2022). For{" "}
              <code className="text-xs">year &gt; last_year</code>, the script switches to a
              damped compound-growth formula (<code className="text-xs">0.8 × avg_change × 0.9^years_ahead</code>)
              clamped between the last observed price and a 15% annual ceiling.
            </li>
          </ul>
        </div>

        <div className="panel p-6 space-y-3 border-[var(--status-warn)]/40">
          <span className="section-kicker">Repository Audit Findings</span>
          <h2 className="m-0 text-lg font-semibold text-[var(--text-primary)]">
            Documented Discrepancies &amp; Proposed Improvements
          </h2>
          <ul className="m-0 pl-5 space-y-2 text-sm leading-relaxed text-[var(--text-secondary)]">
            <li>
              <strong className="text-[var(--text-primary)]">README mismatch flagged:</strong> The
              repository&apos;s <code className="text-xs">README.md</code> describes &ldquo;Linear
              Regression&rdquo; and both &ldquo;Java and Python components,&rdquo; whereas the
              committed codebase contains only Python using{" "}
              <code className="text-xs">GradientBoostingRegressor</code>. Proposed fix: update{" "}
              <code className="text-xs">README.md</code> once repository edits are authorized.
            </li>
            <li>
              <strong className="text-[var(--text-primary)]">Cross-geography pct_change ordering:</strong>{" "}
              The source CSV stores 4 geographies stacked in descending year order (2022 → 2005),
              and <code className="text-xs">prepare_data()</code> calls{" "}
              <code className="text-xs">.pct_change()</code> without first sorting ascending and
              grouping by <code className="text-xs">Geography</code>.
            </li>
            <li>
              <strong className="text-[var(--text-primary)]">Temporal validation:</strong> Replacing
              random <code className="text-xs">train_test_split</code> with chronological holdout
              validation (e.g., train 2005–2018, test 2019–2022) per municipality will produce more
              realistic forecasting error estimates.
            </li>
          </ul>
        </div>
      </section>
    </CaseStudyShell>
  );
}
