"use client";

import { useMemo, useState } from "react";
import {
  ANNUAL_INJURY_TREND,
  DENOMINATOR_LENSES,
  RECONCILIATION_ROWS,
  TORONTO_STUDY_CONSTANTS,
  VERIFIED_2022_TO_2025_PCT_CHANGE,
  VERIFIED_NEIGHBOURHOOD_ANCHORS,
  computeUnassignedShare,
  type GeoJsonFeatureCollection,
  type MetricKey,
  type NeighbourhoodMetricRecord,
} from "@/lib/roadSafety";
import { TorontoChoroplethMap } from "@/components/collisions/TorontoChoroplethMap";
import { ResponsiveGrid, ResponsiveItem } from "@/components/ResponsiveMotion";

type TrendView = "counts" | "indexed";

interface CollisionDashboardProps {
  initialNeighbourhoods?: readonly NeighbourhoodMetricRecord[];
  initialGeoJson?: GeoJsonFeatureCollection | null;
}

export function CollisionDashboard({
  initialNeighbourhoods = VERIFIED_NEIGHBOURHOOD_ANCHORS,
  initialGeoJson = null,
}: CollisionDashboardProps) {
  const [selectedLensId, setSelectedLensId] = useState<MetricKey>("raw");
  const [trendView, setTrendView] = useState<TrendView>("counts");
  const [showTabularTrend, setShowTabularTrend] = useState(false);

  const activeLens = useMemo(
    () => DENOMINATOR_LENSES.find((lens) => lens.id === selectedLensId) ?? DENOMINATOR_LENSES[0],
    [selectedLensId]
  );

  const baseline2022 = ANNUAL_INJURY_TREND[0].injuryEvents;
  const peakCount = Math.max(...ANNUAL_INJURY_TREND.map((d) => d.injuryEvents));
  const unassignedShare = computeUnassignedShare(
    TORONTO_STUDY_CONSTANTS.citywideInjuryEvents,
    TORONTO_STUDY_CONSTANTS.assignedInjuryEvents
  );

  function handleResetFilters() {
    setSelectedLensId("raw");
    setTrendView("counts");
    setShowTabularTrend(false);
  }

  return (
    <section id="dashboard" aria-labelledby="dashboard-heading" className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="section-kicker">Interactive Analysis</span>
          <h2 id="dashboard-heading" className="section-heading">
            Verified Findings, Trend Breakdown &amp; Denominator Switcher
          </h2>
          <p className="section-lead">
            Explore verified 2022–2025 citywide collision trends, compare how exposure denominators
            reshape neighbourhood rankings, and inspect population reconciliation rules.
          </p>
        </div>
        <button
          type="button"
          onClick={handleResetFilters}
          className="btn btn--ghost btn--sm self-start sm:self-auto"
        >
          Reset view
        </button>
      </div>

      {/* KPI Strip with smooth breakpoint column transitions */}
      <ResponsiveGrid id="road-safety-kpis" className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <ResponsiveItem className="panel p-4">
          <p className="m-0 font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
            Citywide Injury Events
          </p>
          <p className="m-0 mt-1.5 text-2xl sm:text-3xl font-semibold font-mono text-[var(--text-primary)]">
            {TORONTO_STUDY_CONSTANTS.citywideInjuryEvents.toLocaleString()}
          </p>
          <p className="m-0 mt-1 text-xs text-[var(--accent)] font-mono">
            +{VERIFIED_2022_TO_2025_PCT_CHANGE}% (2022 → 2025)
          </p>
        </ResponsiveItem>

        <ResponsiveItem className="panel p-4">
          <p className="m-0 font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
            Neighbourhood-Assigned
          </p>
          <p className="m-0 mt-1.5 text-2xl sm:text-3xl font-semibold font-mono text-[var(--text-primary)]">
            {TORONTO_STUDY_CONSTANTS.assignedInjuryEvents.toLocaleString()}
          </p>
          <p className="m-0 mt-1 text-xs text-[var(--text-muted)] font-mono">
            {TORONTO_STUDY_CONSTANTS.unassignedDelta} unassigned ({unassignedShare}%)
          </p>
        </ResponsiveItem>

        <ResponsiveItem className="panel p-4">
          <p className="m-0 font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
            Fatal Collision Events
          </p>
          <p className="m-0 mt-1.5 text-2xl sm:text-3xl font-semibold font-mono text-[var(--text-primary)]">
            {TORONTO_STUDY_CONSTANTS.fatalEvents}
          </p>
          <p className="m-0 mt-1 text-xs text-[var(--text-muted)] font-mono">
            Separate severity class
          </p>
        </ResponsiveItem>

        <ResponsiveItem className="panel p-4">
          <p className="m-0 font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
            Spatial Framework
          </p>
          <p className="m-0 mt-1.5 text-2xl sm:text-3xl font-semibold font-mono text-[var(--text-primary)]">
            {TORONTO_STUDY_CONSTANTS.neighbourhoodCount}
          </p>
          <p className="m-0 mt-1 text-xs text-[var(--text-muted)] font-mono">
            Toronto neighbourhoods
          </p>
        </ResponsiveItem>
      </ResponsiveGrid>

      {/* Annual Trends Panel */}
      <div className="panel p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="m-0 text-lg font-semibold text-[var(--text-primary)]">
              Annual Pedestrian Injury Collisions (2022–2025)
            </h3>
            <p className="m-0 mt-1 text-xs text-[var(--text-muted)]">
              Citywide totals (n = 4,323). Annual neighbourhood-level breakdowns are intentionally
              disabled because only multi-year aggregate neighbourhood metrics are verified.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Trend display mode">
            <button
              type="button"
              onClick={() => setTrendView("counts")}
              aria-pressed={trendView === "counts"}
              className={`btn btn--sm ${trendView === "counts" ? "btn--accent" : "btn--ghost"}`}
            >
              Event counts
            </button>
            <button
              type="button"
              onClick={() => setTrendView("indexed")}
              aria-pressed={trendView === "indexed"}
              className={`btn btn--sm ${trendView === "indexed" ? "btn--accent" : "btn--ghost"}`}
            >
              Index (2022 = 100)
            </button>
            <button
              type="button"
              onClick={() => setShowTabularTrend((prev) => !prev)}
              aria-pressed={showTabularTrend}
              className="btn btn--ghost btn--sm"
            >
              {showTabularTrend ? "Hide table" : "View data table"}
            </button>
          </div>
        </div>

        {/* Visual Bar Chart */}
        <ResponsiveGrid
          id="road-safety-trend-bars"
          className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-2"
        >
          {ANNUAL_INJURY_TREND.map((item, idx) => {
            const indexedValue = Number(((item.injuryEvents / baseline2022) * 100).toFixed(1));
            const yoyDelta =
              idx === 0
                ? null
                : Number(
                    (
                      ((item.injuryEvents - ANNUAL_INJURY_TREND[idx - 1].injuryEvents) /
                        ANNUAL_INJURY_TREND[idx - 1].injuryEvents) *
                      100
                    ).toFixed(1)
                  );
            const heightPct = (item.injuryEvents / peakCount) * 100;

            return (
              <ResponsiveItem
                key={item.year}
                className="rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] p-4 flex flex-col justify-between gap-3"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-mono text-sm font-semibold text-[var(--text-primary)]">
                    {item.year}
                  </span>
                  <span className="font-mono text-[11px] text-[var(--text-muted)]">
                    {yoyDelta === null
                      ? "Baseline"
                      : `${yoyDelta > 0 ? "+" : ""}${yoyDelta}% YoY`}
                  </span>
                </div>

                <div className="h-28 flex items-end rounded bg-[#0c0f14] border border-[var(--border)] p-1.5">
                  <div
                    className="w-full rounded-sm bg-[var(--accent)]/85 transition-all"
                    style={{ height: `${heightPct}%` }}
                  />
                </div>

                <div className="flex items-baseline justify-between font-mono">
                  <span className="text-lg font-semibold text-[var(--text-primary)]">
                    {trendView === "counts"
                      ? item.injuryEvents.toLocaleString()
                      : indexedValue.toFixed(1)}
                  </span>
                  <span className="text-[11px] text-[var(--text-muted)]">
                    {trendView === "counts" ? "events" : "idx"}
                  </span>
                </div>
              </ResponsiveItem>
            );
          })}
        </ResponsiveGrid>

        {/* Accessible Tabular Alternative */}
        {showTabularTrend && (
          <div className="data-table-wrap">
            <table className="data-table">
              <caption className="sr-only">
                Annual Toronto pedestrian injury collision counts from 2022 to 2025
              </caption>
              <thead>
                <tr>
                  <th scope="col">Year</th>
                  <th scope="col">Injury Events</th>
                  <th scope="col">Share of 4-Year Total</th>
                  <th scope="col">Index (2022 = 100)</th>
                </tr>
              </thead>
              <tbody>
                {ANNUAL_INJURY_TREND.map((row) => (
                  <tr key={row.year}>
                    <td className="font-mono text-[var(--text-primary)]">{row.year}</td>
                    <td className="font-mono">{row.injuryEvents.toLocaleString()}</td>
                    <td className="font-mono">
                      {(
                        (row.injuryEvents / TORONTO_STUDY_CONSTANTS.citywideInjuryEvents) *
                        100
                      ).toFixed(2)}
                      %
                    </td>
                    <td className="font-mono">
                      {((row.injuryEvents / baseline2022) * 100).toFixed(1)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Denominator Lens Switcher & Wexford/Maryvale Rank Shift */}
      <div className="panel p-6 space-y-6">
        <div>
          <h3 className="m-0 text-lg font-semibold text-[var(--text-primary)]">
            How Changing the Denominator Reshapes Neighbourhood Rankings
          </h3>
          <p className="m-0 mt-1 text-sm text-[var(--text-secondary)]">
            Select an analytical denominator below to compare units, PostGIS computations, and why
            raw counts alone can mislead urban safety prioritization.
          </p>
        </div>

        <div
          className="flex flex-wrap gap-2"
          role="tablist"
          aria-label="Exposure denominator lenses"
        >
          {DENOMINATOR_LENSES.map((lens) => {
            const active = lens.id === selectedLensId;
            return (
              <button
                key={lens.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedLensId(lens.id)}
                className={`btn btn--sm ${active ? "btn--accent" : "btn--ghost"}`}
              >
                {lens.label}
              </button>
            );
          })}
        </div>

        <ResponsiveGrid
          id="road-safety-lens-panel"
          className="grid grid-cols-1 lg:grid-cols-12 gap-5"
        >
          <ResponsiveItem className="lg:col-span-7 rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] p-5 space-y-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h4 className="m-0 text-base font-semibold text-[var(--text-primary)]">
                {activeLens.label}
              </h4>
              <span className="font-mono text-xs text-[var(--accent)]">
                Unit: {activeLens.unit}
              </span>
            </div>
            <p className="m-0 text-sm leading-relaxed text-[var(--text-secondary)]">
              {activeLens.interpretation}
            </p>
            <div>
              <p className="m-0 mb-1.5 font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                Calculation Formula
              </p>
              <code className="block rounded border border-[var(--border)] bg-[#0b0d10] px-3 py-2 text-xs text-[var(--text-primary)] overflow-x-auto">
                {activeLens.formula}
              </code>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {activeLens.postgisOps.map((op) => (
                <span key={op} className="tech-tag">
                  {op}
                </span>
              ))}
            </div>
          </ResponsiveItem>

          <ResponsiveItem className="lg:col-span-5 rounded-lg border border-[var(--border-accent)] bg-[var(--accent-soft)]/40 p-5 flex flex-col justify-between gap-4">
            <div>
              <p className="m-0 font-mono text-[11px] uppercase tracking-wider text-[var(--accent-strong)]">
                Verified Case Example: Wexford/Maryvale
              </p>
              <p className="m-0 mt-2 text-sm leading-relaxed text-[var(--text-primary)]">
                {activeLens.wexfordHighlight}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-3 border-t border-[var(--border)]">
              <div>
                <p className="m-0 font-mono text-[11px] text-[var(--text-muted)]">Raw Rank</p>
                <p className="m-0 mt-0.5 font-mono text-xl font-semibold text-[var(--text-primary)]">
                  #1 <span className="text-xs font-normal text-[var(--text-secondary)]">(92 events)</span>
                </p>
              </div>
              <div>
                <p className="m-0 font-mono text-[11px] text-[var(--text-muted)]">
                  Road-Length Rank
                </p>
                <p className="m-0 mt-0.5 font-mono text-xl font-semibold text-[var(--accent-strong)]">
                  #40 <span className="text-xs font-normal text-[var(--text-secondary)]">/ 158</span>
                </p>
              </div>
            </div>
          </ResponsiveItem>
        </ResponsiveGrid>
      </div>

      {/* 158-Neighbourhood GeoJSON Choropleth, Search, Comparison & Sortable Rankings */}
      <TorontoChoroplethMap
        neighbourhoods={initialNeighbourhoods}
        geojson={initialGeoJson}
        metric={selectedLensId}
        onMetricChange={setSelectedLensId}
      />

      {/* Population Reconciliation Table */}
      <div className="space-y-4">
        <div>
          <h3 className="m-0 text-lg font-semibold text-[var(--text-primary)]">
            Denominator &amp; Population Reconciliation
          </h3>
          <p className="m-0 mt-1 text-sm text-[var(--text-secondary)]">
            Archived query outputs contain multiple distinct event totals. Separating each scope
            prevents misleading percentages or double-counting overlapping severity flags.
          </p>
        </div>

        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">Population / Metric</th>
                <th scope="col">Count</th>
                <th scope="col">Definition &amp; Scope</th>
                <th scope="col">Reconciliation Rule</th>
              </tr>
            </thead>
            <tbody>
              {RECONCILIATION_ROWS.map((row) => (
                <tr key={row.population}>
                  <td className="font-medium text-[var(--text-primary)]">{row.population}</td>
                  <td className="font-mono text-[var(--accent-strong)]">
                    {row.count.toLocaleString()}
                  </td>
                  <td>{row.scope}</td>
                  <td>{row.rule}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
