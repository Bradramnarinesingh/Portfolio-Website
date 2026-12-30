import type { Metadata } from "next";
import { featuredProjects } from "@/content/portfolio";
import { CaseStudyShell } from "@/components/CaseStudyShell";
import { NlpPipelineInspector } from "@/components/ml/NlpPipelineInspector";

const project = featuredProjects.find((p) => p.slug === "news-credibility-classifier")!;

export const metadata: Metadata = {
  title: project.title,
  description:
    "Supervised TF-IDF and stylometric Keras text classification pipeline with deterministic preprocessing inspector, model architecture, and transparent scope notes.",
  alternates: { canonical: "/projects/news-credibility-classifier" },
};

const MODEL_LAYERS = [
  { layer: "Input", shape: "(5001,)", detail: "5,000 TF-IDF token features + 1 excessive_punctuation_ratio feature" },
  { layer: "Dense + ReLU", shape: "(512,)", detail: "First hidden layer combining lexical and stylometric signals" },
  { layer: "Dropout", shape: "rate = 0.6", detail: "Regularisation against memorisation on sparse TF-IDF vectors" },
  { layer: "Dense + ReLU", shape: "(256,)", detail: "Second compressed representation layer" },
  { layer: "Dropout", shape: "rate = 0.6", detail: "Additional regularisation prior to binary classification head" },
  { layer: "Dense + Sigmoid", shape: "(1,)", detail: "Binary probability output (0 = Fake class, 1 = Real class; threshold 0.5)" },
];

export default function NewsCredibilityClassifierPage() {
  return (
    <CaseStudyShell project={project}>
      {/* Interactive Preprocessing Inspector First */}
      <NlpPipelineInspector />

      {/* Deeper Model Architecture & Honest Audit Below */}
      <section aria-label="Architecture and evaluation audit" className="space-y-6 pt-4">
        <details className="disclosure" open>
          <summary>
            <div>
              <span className="section-label">Model Architecture</span>
              <h2 className="m-0 mt-1 text-lg font-semibold text-[var(--text-primary)]">
                TF-IDF Vectorisation &amp; Keras MLP (fake_news.py)
              </h2>
            </div>
            <span className="disclosure__chevron" aria-hidden="true">
              +
            </span>
          </summary>

          <div className="pt-5 space-y-5">
            <p className="m-0 text-sm leading-relaxed text-[var(--text-secondary)] max-w-3xl">
              <code className="text-xs text-[var(--accent)]">fake_news.py</code> concatenates a
              5,000-term TF-IDF matrix with a handcrafted punctuation-burst ratio before training a
              binary classifier with Adam and binary cross-entropy (5 epochs, batch size 32, 80/20
              split).
            </p>

            <div className="data-table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th scope="col">Layer</th>
                    <th scope="col">Output / Config</th>
                    <th scope="col">Role</th>
                  </tr>
                </thead>
                <tbody>
                  {MODEL_LAYERS.map((row) => (
                    <tr key={`${row.layer}-${row.shape}`}>
                      <td className="font-mono text-xs text-[var(--text-primary)]">{row.layer}</td>
                      <td className="font-mono text-xs text-[var(--accent-strong)]">{row.shape}</td>
                      <td className="text-sm">{row.detail}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </details>

        <details className="disclosure">
          <summary>
            <div>
              <span className="section-label">Scope &amp; Critique</span>
              <h2 className="m-0 mt-1 text-lg font-semibold text-[var(--text-primary)]">
                Evaluation Transparency, Split Leakage &amp; Dataset Bias
              </h2>
            </div>
            <span className="disclosure__chevron" aria-hidden="true">
              +
            </span>
          </summary>

          <div className="pt-5 grid grid-cols-1 lg:grid-cols-2 gap-8 text-sm leading-relaxed text-[var(--text-secondary)]">
            <div className="space-y-2.5">
              <h3 className="m-0 text-sm font-semibold text-[var(--text-primary)]">
                Why Metrics Are Not Fabricated
              </h3>
              <p className="m-0">
                The public repository commits <code className="text-xs">fake_news.py</code> and{" "}
                <code className="text-xs">requirements.txt</code>, while the training CSV files and
                serialised Keras weights are excluded from Git. Rather than quoting unverified
                accuracy or confusion matrices, the inspector above runs deterministic preprocessing
                only.
              </p>
            </div>

            <ul className="m-0 pl-4 space-y-2">
              <li>
                <strong className="text-[var(--text-primary)]">Text classifier, not a fact-checker:</strong>{" "}
                A TF-IDF + MLP model learns lexical and stylistic cues from its training corpus and
                cannot verify factual claims against external evidence.
              </li>
              <li>
                <strong className="text-[var(--text-primary)]">Vectorizer fit leakage:</strong>{" "}
                <code className="text-xs">TfidfVectorizer.fit_transform()</code> currently runs on
                the full dataset before <code className="text-xs">train_test_split()</code>; fitting
                inside the training split prevents IDF leakage.
              </li>
              <li>
                <strong className="text-[var(--text-primary)]">Publisher markers:</strong> Benchmark
                news corpora often contain wire datelines (such as &ldquo;WASHINGTON (Reuters)&rdquo;)
                that inflate in-domain scores without generalising to unseen publishers.
              </li>
            </ul>
          </div>
        </details>
      </section>
    </CaseStudyShell>
  );
}
