"use client";

import { useState } from "react";
import { ARCHITECTURE_STAGES, type NeighbourhoodMetricRecord } from "@/lib/roadSafety";
import { injuryRanking, years, type Year } from "@/lib/injuryRanking";

const stages = ["Sources", "Schema", "Indexes", "Checks", "Export"];

export function Pipeline({ rows }: { rows: readonly NeighbourhoodMetricRecord[] }) {
  const [stage, setStage] = useState(0);
  const [from, setFrom] = useState<Year>("2022");
  const [to, setTo] = useState<Year>("2025");
  const [copy, setCopy] = useState("");
  const { ranked, sql, query, count } = injuryRanking(rows, from, to);
  const max = Math.max(...ranked.map(r => Math.abs(r.change)), 1);

  async function copyQuery() {
    try {
      await navigator.clipboard.writeText(sql);
      setCopy("Copied with data");
    } catch {
      setCopy("Select SQL below");
    }
  }

  return (
    <div className="space-y-6">
      <div role="group" aria-label="Database pipeline" className="stage-line">
        {stages.map((name, i) => (
          <button key={name} aria-pressed={stage === i} type="button" onClick={() => setStage(i)}>
            {name}
          </button>
        ))}
      </div>
      <div aria-live="polite" className="min-h-20">
        <div className="trace-in" key={stage}>
          <h3 className="text-sm font-medium">{ARCHITECTURE_STAGES[stage].title}</h3>
          <p className="mt-1 max-w-2xl text-sm text-[var(--text-secondary)]">{ARCHITECTURE_STAGES[stage].detail}</p>
        </div>
      </div>
      {count > 0 && <div className="space-y-4 border-t border-[var(--border)] pt-6">
        <h3 className="font-medium">Where did injury collisions rise the most?</h3>
        <div className="flex items-center gap-3 text-sm">
          <select aria-label="Start year" className="field-select max-w-28" value={from}
            onChange={e => { setFrom(e.target.value as Year); setCopy(""); }}>
            {years.filter(y => y < to).map(y => <option key={y}>{y}</option>)}
          </select>
          to
          <select aria-label="End year" className="field-select max-w-28" value={to}
            onChange={e => { setTo(e.target.value as Year); setCopy(""); }}>
            {years.filter(y => y > from).map(y => <option key={y}>{y}</option>)}
          </select>
        </div>
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="min-w-0">
            <pre className="code-block"><code>{query}</code></pre>
            <button type="button" onClick={copyQuery} className="link-arrow text-sm mt-3">
              {copy || "Copy SQL with source rows"}
            </button>
            {copy === "Select SQL below" && <textarea className="field-input" aria-label="Full SQL" readOnly value={sql} onFocus={e => e.target.select()} />}
          </div>
          <ol className="space-y-2" aria-live="polite" aria-label="Largest changes">
            {ranked.map(record => (
              <li key={record.id} className="text-sm">
                <div className="flex justify-between gap-2">
                  <span>{record.name}</span>
                  <span className="font-mono whitespace-nowrap text-[var(--accent-strong)]">{record.first} → {record.last} ({record.change > 0 && "+"}{record.change})</span>
                </div>
                <div className="mt-1 h-0.5 bg-[var(--border)]">
                  <div className="h-full origin-left bg-[var(--accent-teal)] transition-transform duration-300" style={{ transform: `scaleX(${Math.abs(record.change) / max})` }} />
                </div>
              </li>
            ))}
          </ol>
        </div>
        <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
          Calculated locally from {count} neighbourhoods with counts in both years. Unassigned events are excluded.
          The copied query includes the data and runs in PostgreSQL or SQLite.
        </p>
      </div>}
    </div>
  );
}
