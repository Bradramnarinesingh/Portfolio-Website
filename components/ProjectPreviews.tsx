import type { ProjectSlug } from "@/content/portfolio";

export function ProjectVisualPreview({ slug }: { slug: ProjectSlug }) {
  if (slug === "toronto-road-safety") {
    const annual = [
      { year: "2022", count: 922, pct: 78.6 },
      { year: "2023", count: 1124, pct: 95.8 },
      { year: "2024", count: 1173, pct: 100 },
      { year: "2025", count: 1104, pct: 94.1 },
    ];
    return (
      <div
        className="rounded-lg border border-[var(--border)] bg-[#0d1016] p-4"
        aria-label="Verified 2022 to 2025 Toronto pedestrian injury collision totals preview"
      >
        <div className="flex items-center justify-between gap-2 mb-3">
          <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
            Toronto Pedestrian Injury Events (2022–2025)
          </span>
          <span className="font-mono text-[11px] text-[var(--accent)]">
            +19.74% (2022→2025)
          </span>
        </div>
        <div className="grid grid-cols-4 gap-2.5 items-end h-28 pt-2">
          {annual.map((row) => (
            <div key={row.year} className="flex flex-col items-center gap-1.5 h-full justify-end">
              <span className="font-mono text-[11px] text-[var(--text-primary)]">
                {row.count.toLocaleString()}
              </span>
              <div className="w-full rounded-t bg-[var(--surface-elevated)] h-16 flex items-end overflow-hidden border border-[var(--border)]">
                <div
                  className="w-full rounded-t bg-[var(--accent)]/80"
                  style={{ height: `${row.pct}%` }}
                />
              </div>
              <span className="font-mono text-[11px] text-[var(--text-muted)]">{row.year}</span>
            </div>
          ))}
        </div>
        <div className="mt-3 pt-2.5 border-t border-[var(--border)] flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-[var(--text-secondary)]">
          <span>4,323 citywide · 4,086 assigned · 94 fatal</span>
          <span className="text-[var(--text-muted)]">Wexford/Maryvale: #1 raw → #40/km</span>
        </div>
      </div>
    );
  }

  if (slug === "inventory-management") {
    const sampleRows = [
      { sku: "KH-2041-BLK", name: "Stainless Cabinet Pull 128mm", qty: 42, status: "In Stock", tone: "var(--status-ok)" },
      { sku: "KH-2088-BRZ", name: "Soft-Close Hinge Pair", qty: 4, status: "Low Stock", tone: "var(--status-warn)" },
      { sku: "KH-3104-WHT", name: "Silicone Sealant 300ml", qty: 0, status: "Out of Stock", tone: "var(--status-danger)" },
    ];
    return (
      <div
        className="rounded-lg border border-[var(--border)] bg-[#0d1016] p-4"
        aria-label="Inventory management SKU and low-stock validation preview"
      >
        <div className="flex items-center justify-between gap-2 mb-3">
          <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
            Retail Catalog &amp; SKU Validation Grid
          </span>
          <span className="font-mono text-[11px] text-[var(--accent)]">
            Client-Side Sandbox
          </span>
        </div>
        <div className="space-y-2">
          {sampleRows.map((row) => (
            <div
              key={row.sku}
              className="flex items-center justify-between gap-2 rounded border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5 text-xs"
            >
              <div className="min-w-0">
                <span className="font-mono text-[11px] text-[var(--accent)] mr-2">{row.sku}</span>
                <span className="text-[var(--text-primary)] truncate">{row.name}</span>
              </div>
              <div className="flex items-center gap-2 shrink-0 font-mono text-[11px]">
                <span className="text-[var(--text-secondary)]">Qty {row.qty}</span>
                <span style={{ color: row.tone }}>● {row.status}</span>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-3 pt-2.5 border-t border-[var(--border)] flex flex-wrap justify-between gap-2 font-mono text-[11px] text-[var(--text-muted)]">
          <span>SKU / Barcode checks · Duplicate scan</span>
          <span>Safe CSV import &amp; export</span>
        </div>
      </div>
    );
  }

  if (slug === "news-credibility-classifier") {
    const stages = [
      { label: "clean_text()", detail: "HTML strip · stopword filter" },
      { label: "TF-IDF + Punct", detail: "5,000 tokens + 1 ratio" },
      { label: "Keras MLP", detail: "512 → 256 → 1 (Drop 0.6)" },
    ];
    return (
      <div
        className="rounded-lg border border-[var(--border)] bg-[#0d1016] p-4"
        aria-label="TF-IDF and Keras neural network text classification pipeline diagram"
      >
        <div className="flex items-center justify-between gap-2 mb-3">
          <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
            Supervised NLP Classification Pipeline
          </span>
          <span className="font-mono text-[11px] text-[var(--accent)]">
            5,001 Features
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {stages.map((stage, idx) => (
            <div
              key={stage.label}
              className="rounded border border-[var(--border)] bg-[var(--surface)] p-2.5"
            >
              <div className="font-mono text-[10px] text-[var(--text-muted)] mb-0.5">
                Stage 0{idx + 1}
              </div>
              <div className="font-mono text-xs font-medium text-[var(--text-primary)]">
                {stage.label}
              </div>
              <div className="text-[11px] text-[var(--text-secondary)] mt-0.5">
                {stage.detail}
              </div>
            </div>
          ))}
        </div>
        <div className="mt-3 pt-2.5 border-t border-[var(--border)] flex flex-wrap justify-between gap-2 font-mono text-[11px] text-[var(--text-muted)]">
          <span>Adam · binary_crossentropy</span>
          <span>Text classifier (not fact-checker)</span>
        </div>
      </div>
    );
  }

  return (
    <div
      className="rounded-lg border border-[var(--border)] bg-[#0d1016] p-4"
      aria-label="Peel Region 2005 to 2022 average resale home price trend"
    >
      <div className="flex items-center justify-between gap-2 mb-2.5">
        <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
          Peel Region Resale Trend (2005–2022)
        </span>
        <span className="font-mono text-[11px] text-[var(--accent)]">
          $302k → $1.17M
        </span>
      </div>
      <svg viewBox="0 0 320 72" className="w-full h-16" role="img" aria-label="Peel Region average home price rising from $302,347 in 2005 to $1,171,961 in 2022">
        <polyline
          fill="none"
          stroke="#58b8cc"
          strokeWidth="2"
          strokeLinejoin="round"
          strokeLinecap="round"
          points="8,62 26,61 44,59 62,59 80,58 98,55 116,52 134,51 152,50 170,48 188,45 206,39 224,32 242,33 260,30 278,22 296,13 312,6"
        />
        <circle cx="8" cy="62" r="3" fill="#58b8cc" />
        <circle cx="312" cy="6" r="3" fill="#58b8cc" />
      </svg>
      <div className="mt-2 flex justify-between font-mono text-[11px] text-[var(--text-muted)]">
        <span>2005 · 72 rows (4 geographies)</span>
        <span>GradientBoostingRegressor · 2022</span>
      </div>
    </div>
  );
}
