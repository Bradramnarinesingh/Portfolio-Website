import type { Metadata } from "next";
import { featuredProjects } from "@/content/portfolio";
import { CaseStudyShell } from "@/components/CaseStudyShell";
import { NlpPipelineInspector } from "@/components/ml/NlpPipelineInspector";

const project = featuredProjects.find((p) => p.slug === "news-credibility-classifier")!;

export const metadata: Metadata = {
  title: project.title,
  description:
    "Technical case study of a supervised TF-IDF + stylometric Keras text classification pipeline, including architecture verification, limitations, and honest evaluation scope.",
  alternates: { canonical: "/projects/news-credibility-classifier" },
};

const MODEL_LAYERS = [
  { layer: "Input", shape: "(5001,)", detail: "5,000 TF-IDF token features + 1 excessive_punctuation_ratio feature" },
  { layer: "Dense + ReLU", shape: "(512,)", detail: "First hidden projection learning lexical & stylometric interactions" },
  { layer: "Dropout", shape: "rate = 0.6", detail: "Aggressive regularization to counter memorization on sparse TF-IDF inputs" },
  { layer: "Dense + ReLU", shape: "(256,)", detail: "Second compressed representation layer" },
  { layer: "Dropout", shape: "rate = 0.6", detail: "Additional regularization before final binary head" },
  { layer: "Dense + Sigmoid", shape: "(1,)", detail: "Binary probability output (0 = Fake class, 1 = Real class; threshold 0.5)" },
];

export default function NewsCredibilityClassifierPage() {
  return (
    <CaseStudyShell
      project={project}
      originNote="Source verified directly against github.com/Bradramnarinesingh/fake-news-detector (fake_news.py and requirements.txt). The interactive preprocessing inspector below was added during the portfolio redesign and executes exact deterministic text cleaning without simulating model predictions."
    >
      {/* Architecture & Model Verification */}
      <section aria-labelledby="nlp-arch-heading" className="space-y-5">
        <div>
          <span className="section-kicker">Verified Pipeline Architecture</span>
          <h2 id="nlp-arch-heading" className="section-heading">
            TF-IDF Vectorization + Regularized Keras Neural Network
          </h2>
          <p className="section-lead">
            Rather than relying solely on bag-of-words frequencies,{" "}
            <code className="text-sm text-[var(--accent)]">fake_news.py</code> concatenates a
            5,000-term TF-IDF matrix with a handcrafted punctuation-burst ratio before training a
            feed-forward binary classifier with Adam and binary cross-entropy (5 epochs, batch size
            32, 80/20 train/test split).
          </p>
        </div>

        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">Layer / Stage</th>
                <th scope="col">Output / Config</th>
                <th scope="col">Role in Pipeline</th>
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
      </section>

      {/* Deterministic Feature Extraction Inspector */}
      <NlpPipelineInspector />

      {/* Evaluation Scope, Bias & Engineering Critique */}
      <section aria-labelledby="nlp-eval-heading" className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="panel p-6 space-y-3">
          <span className="section-kicker">Evaluation Transparency</span>
          <h2 id="nlp-eval-heading" className="m-0 text-lg font-semibold text-[var(--text-primary)]">
            Why Metrics &amp; Confusion Matrix Are Not Fabricated
          </h2>
          <p className="m-0 text-sm leading-relaxed text-[var(--text-secondary)]">
            The public repository commits <code className="text-xs">fake_news.py</code> and{" "}
            <code className="text-xs">requirements.txt</code>, while the training CSV files (
            <code className="text-xs">fake.csv</code>, <code className="text-xs">true.csv</code>)
            and serialized Keras model weights are excluded from Git. Consequently, this case study
            does not claim unverified precision, recall, F1, or confusion matrix numbers.
          </p>
          <p className="m-0 text-sm leading-relaxed text-[var(--text-secondary)]">
            <strong className="text-[var(--text-primary)]">Recommended next step:</strong> Re-run
            training on a versioned benchmark split, log stratified precision/recall/F1 and a full
            confusion matrix to a committed JSON evaluation artifact, and export a quantized
            model or precomputed test-set examples.
          </p>
        </div>

        <div className="panel p-6 space-y-3">
          <span className="section-kicker">Code Audit &amp; Limitations</span>
          <h2 className="m-0 text-lg font-semibold text-[var(--text-primary)]">
            Text Classifier Scope, Leakage &amp; Dataset Bias
          </h2>
          <ul className="m-0 pl-5 space-y-2 text-sm leading-relaxed text-[var(--text-secondary)]">
            <li>
              <strong className="text-[var(--text-primary)]">Not a fact-checker:</strong> A
              TF-IDF + MLP pipeline learns lexical and stylistic regularities in its training
              corpus—it cannot verify real-world claims against external evidence.
            </li>
            <li>
              <strong className="text-[var(--text-primary)]">Vectorizer fit leakage:</strong> In
              the current script, <code className="text-xs">TfidfVectorizer.fit_transform()</code>{" "}
              is called on the full dataframe prior to <code className="text-xs">train_test_split()</code>.
              Fitting the vectorizer strictly inside a training split pipeline prevents test-set
              IDF statistics from leaking into training.
            </li>
            <li>
              <strong className="text-[var(--text-primary)]">Publisher &amp; temporal drift:</strong>{" "}
              Benchmark fake/real news datasets often contain strong source markers (e.g., wire
              datelines like &ldquo;WASHINGTON (Reuters)&rdquo;) that inflate in-domain accuracy
              while degrading out-of-domain generalization.
            </li>
          </ul>
        </div>
      </section>
    </CaseStudyShell>
  );
}
