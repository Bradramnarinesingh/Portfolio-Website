"use client";

import { useState } from "react";
import {
  ANNUAL_INJURY_TREND,
  TORONTO_STUDY_CONSTANTS,
  VERIFIED_2022_TO_2025_PCT_CHANGE,
  VERIFIED_NEIGHBOURHOOD_ANCHORS,
  computeUnassignedShare,
  type GeoJsonFeatureCollection,
  type MetricKey,
  type NeighbourhoodMetricRecord,
  type NotableRankShift,
  type RoadSafetyTrends,
  type Top10ComparisonGroup,
} from "@/lib/roadSafety";
import { TorontoChoroplethMap } from "@/components/collisions/TorontoChoroplethMap";

type TemporalTab = "annual" | "monthly" | "day_of_week" | "hourly";

interface CollisionDashboardProps {
  initialNeighbourhoods?: readonly NeighbourhoodMetricRecord[];
  initialGeoJson?: GeoJsonFeatureCollection | null;
  trends?: RoadSafetyTrends;
  notableRankShifts?: readonly NotableRankShift[];
  top10Comparison?: readonly Top10ComparisonGroup[];
}

export function CollisionDashboard({
  initialNeighbourhoods = VERIFIED_NEIGHBOURHOOD_ANCHORS,
  initialGeoJson = null,
  trends,
  notableRankShifts = [],
  top10Comparison = [],
}: CollisionDashboardProps) {
  const [selectedLensId, setSelectedLensId] = useState<MetricKey>("raw");
  const [temporalTab, setTemporalTab] = useState<TemporalTab>("annual");
  const [showTrendTable, setShowTrendTable] = useState(false);

  const unassignedShare = computeUnassignedShare(
    TORONTO_STUDY_CONSTANTS.citywideInjuryEvents,
    TORONTO_STUDY_CONSTANTS.assignedInjuryEvents
  );

  const annualMax = Math.max(...ANNUAL_INJURY_TREND.map((d) => d.injuryEvents));
  const monthlyData = trends?.monthly ?? [];
  const monthlyMax = Math.max(1, ...monthlyData.map((m) => m.injury_or_fatal_events));
  const dowData = trends?.day_of_week ?? [];
  const dowMax = Math.max(1, ...dowData.map((d) => d.injury_or_fatal_events));
  const hourlyData = trends?.hourly ?? [];
  const hourlyMax = Math.max(1, ...hourlyData.map((h) => h.injury_or_fatal_events));

  return (
    <section id="dashboard" aria-label="Interactive road safety analysis" className="space-y-12">
      {/* Typographic KPI strip — clean hierarchy without boxed clutter */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-6 pb-8 border-b border-[var(--border)]">
        <div>
          <p className="m-0 font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
            Injury Events (2022–2025)
          </p>
          <p className="m-0 mt-1.5 font-mono text-2xl sm:text-3xl font-semibold text-[var(--text-primary)]">
            {TORONTO_STUDY_CONSTANTS.citywideInjuryEvents.toLocaleString()}
          </p>
          <p className="m-0 mt-1 font-mono text-xs text-[var(--accent)]">
            +{VERIFIED_2022_TO_2025_PCT_CHANGE}% from 2022 to 2025
          </p>
        </div>

        <div>
          <p className="m-0 font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
            Neighbourhood-Linked
          </p>
          <p className="m-0 mt-1.5 font-mono text-2xl sm:text-3xl font-semibold text-[var(--text-primary)]">
            {TORONTO_STUDY_CONSTANTS.assignedInjuryEvents.toLocaleString()}
          </p>
          <p className="m-0 mt-1 font-mono text-xs text-[var(--text-muted)]">
            {TORONTO_STUDY_CONSTANTS.unassignedDelta} unassigned ({unassignedShare}%)
          </p>
        </div>

        <div>
          <p className="m-0 font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
            Fatal Events
          </p>
          <p className="m-0 mt-1.5 font-mono text-2xl sm:text-3xl font-semibold text-[var(--text-primary)]">
            {TORONTO_STUDY_CONSTANTS.fatalEvents}
          </p>
          <p className="m-0 mt-1 font-mono text-xs text-[var(--text-muted)]">
            1.56% of {TORONTO_STUDY_CONSTANTS.allPedestrianEvents.toLocaleString()} total
          </p>
        </div>

        <div>
          <p className="m-0 font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
            Neighbourhoods
          </p>
          <p className="m-0 mt-1.5 font-mono text-2xl sm:text-3xl font-semibold text-[var(--text-primary)]">
            {TORONTO_STUDY_CONSTANTS.neighbourhoodCount}
          </p>
          <p className="m-0 mt-1 font-mono text-xs text-[var(--text-muted)]">
            Analysed in {TORONTO_STUDY_CONSTANTS.analysisCrs}
          </p>
        </div>
      </div>

      {/* Primary Interactive 158-Neighbourhood Choropleth & Rankings */}
      <TorontoChoroplethMap
        neighbourhoods={initialNeighbourhoods}
        geojson={initialGeoJson}
        metric={selectedLensId}
        onMetricChange={setSelectedLensId}
      />

      {/* Temporal Trends & Seasonality */}
      <div id="trends" className="panel p-5 sm:p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="section-label">Temporal Patterns</span>
            <h2 className="m-0 mt-1.5 text-lg font-semibold text-[var(--text-primary)]">
              Annual Trend &amp; Seasonality (2022–2025)
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Temporal view">
              {(
                [
                  ["annual", "Annual"],
                  ...(monthlyData.length ? [["monthly", "Monthly"]] : []),
                  ...(dowData.length ? [["day_of_week", "Day of Week"]] : []),
                  ...(hourlyData.length ? [["hourly", "Hourly"]] : []),
                ] as Array<[TemporalTab, string]>
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setTemporalTab(id)}
                  aria-pressed={temporalTab === id}
                  className={`btn btn--sm ${temporalTab === id ? "btn--accent" : "btn--ghost"}`}
                >
                  {label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setShowTrendTable((prev) => !prev)}
              aria-pressed={showTrendTable}
              className="btn btn--ghost btn--sm"
            >
              {showTrendTable ? "Hide table" : "View data table"}
            </button>
          </div>
        </div>

        {temporalTab === "annual" && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {ANNUAL_INJURY_TREND.map((item, idx) => {
                const yoy =
                  idx === 0
                    ? null
                    : Number(
                        (
                          ((item.injuryEvents - ANNUAL_INJURY_TREND[idx - 1].injuryEvents) /
                            ANNUAL_INJURY_TREND[idx - 1].injuryEvents) *
                          100
                        ).toFixed(1)
                      );
                const heightPct = (item.injuryEvents / annualMax) * 100;
                return (
                  <div
                    key={item.year}
                    className="rounded-lg border border-[var(--border)] bg-[rgba(5,8,20,0.55)] p-4 space-y-3"
                  >
                    <div className="flex items-baseline justify-between font-mono text-xs">
                      <span className="text-[var(--text-primary)] font-semibold">{item.year}</span>
                      <span className="text-[var(--text-muted)]">
                        {yoy === null ? "Baseline" : `${yoy > 0 ? "+" : ""}${yoy}%`}
                      </span>
                    </div>
                    <div className="h-24 flex items-end">
                      <div
                        className="w-full rounded-xs bg-[var(--accent)]/75"
                        style={{ height: `${heightPct}%` }}
                      />
                    </div>
                    <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5 font-mono">
                      <span className="text-base sm:text-lg font-semibold text-[var(--text-primary)]">
                        {item.injuryEvents.toLocaleString()}
                      </span>
                      <span className="text-[11px] text-[var(--text-muted)] whitespace-nowrap">
                        {item.fatalEvents} fatal
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
            <p className="m-0 text-xs text-[var(--text-muted)]">
              Annual injury collisions rose 19.74% from 2022 (922) to 2025 (1,104), peaking in 2024
              (1,173), while fatal share of all reported pedestrian collisions declined from 1.91%
              (2023) to 1.32% (2025).
            </p>
          </div>
        )}

        {temporalTab === "monthly" && monthlyData.length > 0 && (
          <div className="space-y-3">
            <div className="grid grid-cols-6 sm:grid-cols-12 gap-2 items-end auto-rows-[9rem] pt-2">
              {monthlyData.map((m) => {
                const isQ4 = m.month >= 10;
                const pct = (m.injury_or_fatal_events / monthlyMax) * 100;
                return (
                  <div
                    key={m.month}
                    className="flex flex-col items-center gap-1.5 h-full justify-end"
                  >
                    <span className="font-mono text-[10px] text-[var(--text-muted)]">
                      {m.injury_or_fatal_events}
                    </span>
                    <div
                      className="w-full rounded-xs"
                      style={{
                        height: `${pct}%`,
                        background: isQ4
                          ? "rgba(140, 168, 255, 0.85)"
                          : "rgba(98, 190, 214, 0.45)",
                      }}
                    />
                    <span className="font-mono text-[10px] text-[var(--text-secondary)]">
                      {m.month_label}
                    </span>
                  </div>
                );
              })}
            </div>
            <p className="m-0 text-xs text-[var(--text-muted)]">
              October through December account for 1,507 injury-or-fatal events (34.1% of the
              four-year total), peaking at 550 in December versus 291 in May.
            </p>
          </div>
        )}

        {temporalTab === "day_of_week" && dowData.length > 0 && (
          <div className="space-y-3">
            <div className="grid grid-cols-7 gap-2.5 items-end h-36 pt-2">
              {dowData.map((d) => {
                const pct = (d.injury_or_fatal_events / dowMax) * 100;
                return (
                  <div
                    key={d.day_of_week}
                    className="flex flex-col items-center gap-1.5 h-full justify-end"
                  >
                    <span className="font-mono text-[11px] text-[var(--text-muted)]">
                      {d.injury_or_fatal_events}
                    </span>
                    <div
                      className="w-full rounded-xs bg-[var(--accent)]/70"
                      style={{ height: `${pct}%` }}
                    />
                    <span className="font-mono text-[11px] text-[var(--text-secondary)]">
                      {d.day_of_week.slice(0, 3)}
                    </span>
                  </div>
                );
              })}
            </div>
            <p className="m-0 text-xs text-[var(--text-muted)]">
              Mid-week commuter days peak at 742–749 events (Tuesday–Thursday), nearly double
              Sunday&apos;s total (409).
            </p>
          </div>
        )}

        {temporalTab === "hourly" && hourlyData.length > 0 && (
          <div className="space-y-3">
            <div className="grid grid-cols-12 sm:grid-cols-24 gap-1 items-end auto-rows-[9rem] pt-2">
              {hourlyData.map((h) => {
                const pct = (h.injury_or_fatal_events / hourlyMax) * 100;
                const isPeak = h.hour >= 17 && h.hour <= 19;
                return (
                  <div
                    key={h.hour}
                    className="flex flex-col items-center gap-1 h-full justify-end"
                    title={`${String(h.hour).padStart(2, "0")}:00 — ${h.injury_or_fatal_events} events`}
                  >
                    <div
                      className="w-full rounded-xs"
                      style={{
                        height: `${Math.max(4, pct)}%`,
                        background: isPeak
                          ? "rgba(140, 168, 255, 0.9)"
                          : "rgba(98, 190, 214, 0.45)",
                      }}
                    />
                    <span className="font-mono text-[9px] text-[var(--text-muted)]">
                      {h.hour % 3 === 0 ? String(h.hour).padStart(2, "0") : ""}
                    </span>
                  </div>
                );
              })}
            </div>
            <p className="m-0 text-xs text-[var(--text-muted)]">
              Evening commute hours (17:00–19:00) form the sharpest daily peak, reaching 382 events
              during the 18:00 hour.
            </p>
          </div>
        )}

        {showTrendTable && (
          <div className="data-table-wrap">
            <table className="data-table">
              <caption className="sr-only">
                Annual Toronto pedestrian collision counts from 2022 to 2025
              </caption>
              <thead>
                <tr>
                  <th scope="col">Year</th>
                  <th scope="col">All Pedestrian</th>
                  <th scope="col">Injury or Fatal</th>
                  <th scope="col">Injury Flag</th>
                  <th scope="col">Fatal</th>
                  <th scope="col">Unassigned (NSA)</th>
                  <th scope="col">Fatal % (All)</th>
                </tr>
              </thead>
              <tbody>
                {ANNUAL_INJURY_TREND.map((row) => (
                  <tr key={row.year}>
                    <td className="font-mono text-[var(--text-primary)]">{row.year}</td>
                    <td className="font-mono">{row.allEvents.toLocaleString()}</td>
                    <td className="font-mono">{row.injuryOrFatalEvents.toLocaleString()}</td>
                    <td className="font-mono">{row.injuryEvents.toLocaleString()}</td>
                    <td className="font-mono">{row.fatalEvents}</td>
                    <td className="font-mono">{row.unassignedEvents}</td>
                    <td className="font-mono">{row.pctFatalOfAll.toFixed(2)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Notable Rank Reversals & Top 10 vs Other 148 */}
      {notableRankShifts.length > 0 && (
        <div id="rankings" className="space-y-4">
          <div>
            <span className="section-label">Rank Reversals</span>
            <h2 className="m-0 mt-1.5 text-lg font-semibold text-[var(--text-primary)]">
              How Normalisation Reshapes Hotspots
            </h2>
            <p className="m-0 mt-1 text-sm text-[var(--text-secondary)] max-w-2xl">
              Large suburban districts lead raw counts because they contain far more roadway
              kilometres; normalising by network length surfaces compact downtown corridors.
            </p>
          </div>

          <div className="data-table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th scope="col">Neighbourhood</th>
                  <th scope="col">Raw Rank</th>
                  <th scope="col">Per Road km</th>
                  <th scope="col">Per Ped. km</th>
                  <th scope="col">Per 1k Res.</th>
                  <th scope="col">Road-km Shift</th>
                </tr>
              </thead>
              <tbody>
                {notableRankShifts.map((row) => (
                  <tr key={row.neighbourhood_id}>
                    <td className="font-medium text-[var(--text-primary)]">
                      {row.neighbourhood_name}
                    </td>
                    <td className="font-mono">#{row.raw_injury_rank}</td>
                    <td className="font-mono">#{row.rank_per_road_km}</td>
                    <td className="font-mono">#{row.rank_per_ped_network_km}</td>
                    <td className="font-mono">#{row.rank_per_1000_residents}</td>
                    <td
                      className="font-mono"
                      style={{
                        color:
                          row.shift_road_km > 0
                            ? "var(--accent-strong)"
                            : "var(--text-muted)",
                      }}
                    >
                      {row.shift_road_km > 0 ? `+${row.shift_road_km}` : row.shift_road_km}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {top10Comparison.length === 2 && (
            <p className="m-0 text-xs font-mono text-[var(--text-muted)]">
              Top 10 raw-injury neighbourhoods account for{" "}
              {TORONTO_STUDY_CONSTANTS.top10SharePct}% of linked injuries (
              {top10Comparison[0].injury_events} events, mean pop.{" "}
              {top10Comparison[0].mean_population.toLocaleString()}, median household income CAD{" "}
              {top10Comparison[0].mean_of_neighbourhood_median_income_2020.toLocaleString()}) vs.
              remaining 148 neighbourhoods (mean pop.{" "}
              {top10Comparison[1].mean_population.toLocaleString()}, median household income CAD{" "}
              {top10Comparison[1].mean_of_neighbourhood_median_income_2020.toLocaleString()}).
            </p>
          )}
        </div>
      )}
    </section>
  );
}
