"use client";

import { useMemo, useState } from "react";
import { SAMPLE_HEADLINES, cleanArticleText } from "@/lib/nlpPipeline";

export function NlpPipelineInspector() {
  const [pinned, setPinned] = useState<string | null>(null);
  const [inputText, setInputText] = useState<string>(SAMPLE_HEADLINES[1].text);
  const output = useMemo(() => cleanArticleText(inputText), [inputText]);

  const baseline = useMemo(() => pinned === null ? null : cleanArticleText(pinned), [pinned]);

  return (
    <section id="pipeline-inspector" aria-label="NLP preprocessing inspector" className="panel p-5 sm:p-6 space-y-6">
      <div className="space-y-4">
        <div>
          <span className="section-label">Interactive Inspector</span>
          <h2 className="m-0 mt-1.5 text-lg font-semibold text-[var(--text-primary)]">
            What changes when you edit a headline?
          </h2>
          <p className="m-0 mt-1.5 text-xs text-[var(--text-muted)] max-w-2xl">
            Pin a headline, then edit it to compare the words and punctuation the model sees. No prediction is generated.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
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
      </div>

      <div>
        <label htmlFor="nlp-sample-input" className="block text-xs text-[var(--text-secondary)] mb-1.5">
          Article snippet or headline
        </label>
        <textarea
          id="nlp-sample-input"
          rows={3}
          maxLength={3000}
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          className="field-input text-sm"
          placeholder="Paste text to inspect cleaned tokens and punctuation ratio..."
        />
        <div className="flex flex-wrap gap-2 mt-3">
          <button type="button" className="btn btn--accent btn--sm" disabled={!inputText.trim()}
            onClick={() => setPinned(inputText)}>{baseline ? "Update baseline" : "Pin headline"}</button>
          <button type="button" className="btn btn--ghost btn--sm" onClick={() => {
            if (!baseline) setPinned(inputText);
            setInputText(inputText.replace(/[!?]+/g, ""));
          }}>Remove ! and ?</button>
          {baseline && <button type="button" className="btn btn--ghost btn--sm" onClick={() => setPinned(null)}>Clear comparison</button>}
        </div>
        {baseline && <div className="trace-in mt-4 space-y-2 text-sm text-[var(--text-secondary)]">
          <p className="break-words line-clamp-2">Pinned · {pinned}</p>
          <p role="status" className="text-[var(--accent-strong)]">
            {baseline.cleanedText === output.cleanedText ? "Same cleaned words" : "Cleaned words changed"} · Punctuation ratio{" "}
            {baseline.excessivePunctuationRatio.toFixed(4)} → {output.excessivePunctuationRatio.toFixed(4)}
          </p>
        </div>}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 py-4 border-y border-[var(--border)]">
        <div>
          <p className="m-0 font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
            Punctuation Ratio
          </p>
          <p className="m-0 mt-1 font-mono text-xl font-semibold text-[var(--accent-strong)]">
            {output.excessivePunctuationRatio.toFixed(4)}
          </p>
          <p className="m-0 mt-0.5 font-mono text-[11px] text-[var(--text-muted)]">
            {output.excessivePunctCount} burst / {output.totalPunctCount} marks
          </p>
        </div>

        <div>
          <p className="m-0 font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
            Retained Tokens
          </p>
          <p className="m-0 mt-1 font-mono text-xl font-semibold text-[var(--text-primary)]">
            {output.retainedTokens.length}
          </p>
          <p className="m-0 mt-0.5 font-mono text-[11px] text-[var(--text-muted)]">
            of {output.originalWordCount} words
          </p>
        </div>

        <div>
          <p className="m-0 font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
            Stopwords Filtered
          </p>
          <p className="m-0 mt-1 font-mono text-xl font-semibold text-[var(--text-primary)]">
            {output.removedStopwordCount}
          </p>
          <p className="m-0 mt-0.5 font-mono text-[11px] text-[var(--text-muted)]">
            English stopword set
          </p>
        </div>

        <div>
          <p className="m-0 font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
            Feature Vector
          </p>
          <p className="m-0 mt-1 font-mono text-xl font-semibold text-[var(--text-primary)]">
            5,001
          </p>
          <p className="m-0 mt-0.5 font-mono text-[11px] text-[var(--text-muted)]">
            5,000 TF-IDF + 1 ratio
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div>
          <p className="m-0 mb-2 font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
            Cleaned Text Passed to TfidfVectorizer
          </p>
          <p className="m-0 font-mono text-xs leading-relaxed text-[var(--text-primary)] break-words">
            {output.cleanedText || "— (empty after cleaning)"}
          </p>
        </div>

        <div>
          <p className="m-0 mb-2 font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
            Top Retained Terms
          </p>
          {output.topTerms.length === 0 ? (
            <p className="m-0 text-xs text-[var(--text-muted)]">No terms retained.</p>
          ) : (
            <div className="flex flex-wrap gap-1.5">
              {output.topTerms.map((item) => (
                <span key={item.term} className="tag trace-in max-w-full break-all">
                  {item.term} ×{item.count}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
