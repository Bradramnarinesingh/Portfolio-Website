"use client";

import { useMemo, useState } from "react";
import { SAMPLE_HEADLINES, cleanArticleText } from "@/lib/nlpPipeline";
import { ResponsiveGrid, ResponsiveItem } from "@/components/ResponsiveMotion";

export function NlpPipelineInspector() {
  const [inputText, setInputText] = useState<string>(SAMPLE_HEADLINES[1].text);

  const output = useMemo(() => cleanArticleText(inputText), [inputText]);

  return (
    <section id="pipeline-inspector" aria-labelledby="nlp-inspector-heading" className="panel p-6 space-y-5">
      <div>
        <span className="section-kicker">Deterministic Preprocessing Inspector</span>
        <h2 id="nlp-inspector-heading" className="m-0 mt-1 text-lg font-semibold text-[var(--text-primary)]">
          Inspect <code className="text-base text-[var(--accent)]">clean_text()</code> &amp;
          Stylometric Feature Extraction
        </h2>
        <p className="m-0 mt-1.5 text-sm text-[var(--text-secondary)]">
          Mirrors the exact regex cleaning, excessive-punctuation ratio calculation, and stopword
          filtering implemented in <code className="text-xs">fake_news.py</code>. Because trained
          Keras weights and the external CSV training set are not packaged in the public repo, this
          tool intentionally inspects features only and does{" "}
          <strong className="text-[var(--text-primary)]">not</strong> simulate fake predictions or
          confidence scores.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {SAMPLE_HEADLINES.map((sample) => (
          <button
            key={sample.label}
            type="button"
            onClick={() => setInputText(sample.text)}
            className="btn btn--ghost btn--sm"
          >
            {sample.label}
          </button>
        ))}
      </div>

      <div>
        <label htmlFor="nlp-sample-input" className="block text-xs text-[var(--text-secondary)] mb-1.5">
          Article snippet or headline
        </label>
        <textarea
          id="nlp-sample-input"
          rows={3}
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          className="field-input text-sm"
          placeholder="Paste text to inspect cleaned tokens and punctuation ratio..."
        />
      </div>

      <ResponsiveGrid id="nlp-metrics-grid" className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <ResponsiveItem className="rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] p-3.5">
          <p className="m-0 font-mono text-[11px] uppercase text-[var(--text-muted)]">
            Excessive Punct Ratio
          </p>
          <p className="m-0 mt-1 font-mono text-xl font-semibold text-[var(--accent-strong)]">
            {output.excessivePunctuationRatio.toFixed(4)}
          </p>
          <p className="m-0 mt-0.5 font-mono text-[11px] text-[var(--text-muted)]">
            {output.excessivePunctCount} burst(s) / {output.totalPunctCount} mark(s)
          </p>
        </ResponsiveItem>

        <ResponsiveItem className="rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] p-3.5">
          <p className="m-0 font-mono text-[11px] uppercase text-[var(--text-muted)]">
            Retained Tokens
          </p>
          <p className="m-0 mt-1 font-mono text-xl font-semibold text-[var(--text-primary)]">
            {output.retainedTokens.length}
          </p>
          <p className="m-0 mt-0.5 font-mono text-[11px] text-[var(--text-muted)]">
            of {output.originalWordCount} words
          </p>
        </ResponsiveItem>

        <ResponsiveItem className="rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] p-3.5">
          <p className="m-0 font-mono text-[11px] uppercase text-[var(--text-muted)]">
            Stopwords Filtered
          </p>
          <p className="m-0 mt-1 font-mono text-xl font-semibold text-[var(--text-primary)]">
            {output.removedStopwordCount}
          </p>
          <p className="m-0 mt-0.5 font-mono text-[11px] text-[var(--text-muted)]">
            English stopword set
          </p>
        </ResponsiveItem>

        <ResponsiveItem className="rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] p-3.5">
          <p className="m-0 font-mono text-[11px] uppercase text-[var(--text-muted)]">
            Feature Vector Size
          </p>
          <p className="m-0 mt-1 font-mono text-xl font-semibold text-[var(--text-primary)]">
            5,001
          </p>
          <p className="m-0 mt-0.5 font-mono text-[11px] text-[var(--text-muted)]">
            5,000 TF-IDF + 1 ratio
          </p>
        </ResponsiveItem>
      </ResponsiveGrid>

      <ResponsiveGrid id="nlp-output-grid" className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <ResponsiveItem className="rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] p-4">
          <p className="m-0 mb-2 font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
            Cleaned Output Passed to TfidfVectorizer
          </p>
          <p className="m-0 font-mono text-xs leading-relaxed text-[var(--text-primary)] break-words">
            {output.cleanedText || "— (empty after cleaning)"}
          </p>
        </ResponsiveItem>

        <ResponsiveItem className="rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] p-4">
          <p className="m-0 mb-2 font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
            Top Retained Terms
          </p>
          {output.topTerms.length === 0 ? (
            <p className="m-0 text-xs text-[var(--text-muted)]">No terms retained.</p>
          ) : (
            <div className="flex flex-wrap gap-1.5">
              {output.topTerms.map((item) => (
                <span key={item.term} className="tech-tag">
                  {item.term} ×{item.count}
                </span>
              ))}
            </div>
          )}
        </ResponsiveItem>
      </ResponsiveGrid>
    </section>
  );
}
