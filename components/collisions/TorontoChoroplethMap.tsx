"use client";

import { CopyView, useSharedView } from "@/components/ReportTools";
import { useMemo, useState } from "react";
import {
  DENOMINATOR_LENSES,
  computeChoroplethBins,
  getChoroplethColor,
  getMetricRank,
  getMetricValue,
  projectGeoJsonToSvgPaths,
  type GeoJsonFeatureCollection,
  type MetricKey,
  type NeighbourhoodMetricRecord,
} from "@/lib/roadSafety";

interface TorontoChoroplethMapProps {
  neighbourhoods: readonly NeighbourhoodMetricRecord[];
  geojson: GeoJsonFeatureCollection | null;
  metric: MetricKey;
  onMetricChange: (metric: MetricKey) => void;
}

type SortKey = "name" | MetricKey;

const PRESET_COMPARE_IDS = ["119", "170"]; // Wexford/Maryvale vs Yonge-Bay Corridor

function formatMetric(value: number | null, metric: MetricKey): string {
  if (value === null) return "—";
  if (metric === "raw" || metric === "fatal") return String(value);
  return value.toFixed(2);
}

export function TorontoChoroplethMap({
  neighbourhoods,
  geojson,
  metric,
  onMetricChange,
}: TorontoChoroplethMapProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>(PRESET_COMPARE_IDS);
  const [sortBy, setSortBy] = useState<SortKey>("raw");
  const [sortAsc, setSortAsc] = useState(false);
  const [showAllRows, setShowAllRows] = useState(false);

  const activeLens =
    DENOMINATOR_LENSES.find((lens) => lens.id === metric) ?? DENOMINATOR_LENSES[0];

  const byId = useMemo(() => {
    const map = new Map<string, NeighbourhoodMetricRecord>();
    for (const row of neighbourhoods) {
      map.set(row.id, row);
    }
    return map;
  }, [neighbourhoods]);

  useSharedView(query => {
    const lens = DENOMINATOR_LENSES.find(item => item.id === query.get("metric"));
    if (lens) {
      onMetricChange(lens.id);
      setSortBy(lens.id);
    }
    const pins = query.get("pins");
    if (pins !== null) {
      const ids = [...new Set(pins.split(",").filter(id => byId.has(id)))];
      if (!pins || ids.length) setSelectedIds(ids.slice(0, 2));
    }
  });

  const bins = useMemo(() => {
    const vals = neighbourhoods
      .map((row) => getMetricValue(row, metric))
      .filter((v): v is number => v !== null);
    return computeChoroplethBins(vals);
  }, [neighbourhoods, metric]);

  const projectedPaths = useMemo(
    () => (geojson ? projectGeoJsonToSvgPaths(geojson, 760, 440, 14) : []),
    [geojson]
  );

  const filteredAndSorted = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = q
      ? neighbourhoods.filter(
          (item) => item.name.toLowerCase().includes(q) || item.id.toLowerCase().includes(q)
        )
      : [...neighbourhoods];

    list.sort((a, b) => {
      let cmp = 0;
      if (sortBy === "name") {
        cmp = a.name.localeCompare(b.name);
      } else {
        const av = getMetricValue(a, sortBy) ?? -Infinity;
        const bv = getMetricValue(b, sortBy) ?? -Infinity;
        cmp = av - bv;
      }
      return sortAsc ? cmp : -cmp;
    });
    return list;
  }, [neighbourhoods, searchQuery, sortBy, sortAsc]);

  const inspectedRecord = useMemo(() => {
    if (hoveredId && byId.has(hoveredId)) return byId.get(hoveredId) ?? null;
    if (selectedIds.length > 0 && byId.has(selectedIds[0])) {
      return byId.get(selectedIds[0]) ?? null;
    }
    return neighbourhoods[0] ?? null;
  }, [hoveredId, selectedIds, byId, neighbourhoods]);

  const comparedRecords = useMemo(
    () =>
      selectedIds
        .map((id) => byId.get(id))
        .filter((rec): rec is NeighbourhoodMetricRecord => Boolean(rec)),
    [selectedIds, byId]
  );

  function toggleSelection(id: string) {
    setSelectedIds((prev) => {
      if (prev.includes(id)) return prev.filter((item) => item !== id);
      if (prev.length >= 2) return [prev[1], id];
      return [...prev, id];
    });
  }

  function handleMetricClick(next: MetricKey) {
    onMetricChange(next);
    setSortBy(next);
    setSortAsc(false);
  }

  function handleSort(column: SortKey) {
    if (sortBy === column) {
      setSortAsc((prev) => !prev);
    } else {
      setSortBy(column);
      setSortAsc(column === "name");
    }
  }

  function resetExplorer() {
    setSearchQuery("");
    setSelectedIds(PRESET_COMPARE_IDS);
    setHoveredId(null);
    setSortBy("raw");
    setSortAsc(false);
    setShowAllRows(false);
    onMetricChange("raw");
  }

  const visibleRows =
    showAllRows || searchQuery.trim().length > 0
      ? filteredAndSorted
      : filteredAndSorted.slice(0, 12);

  const hasFullGeoJson = projectedPaths.length > 0 && neighbourhoods.length >= 150;

  return (
    <div id="map" className="space-y-6">
      {/* Unified metric switcher + search bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div
          className="flex flex-wrap gap-1.5"
          role="tablist"
          aria-label="Exposure denominator lenses"
        >
          {DENOMINATOR_LENSES.map((lens) => {
            const active = metric === lens.id;
            return (
              <button
                key={lens.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleMetricClick(lens.id)}
                className={`btn btn--sm ${active ? "btn--accent" : "btn--ghost"}`}
              >
                {lens.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="w-full sm:w-52">
            <label htmlFor="road-safety-search" className="sr-only">
              Search Toronto neighbourhoods
            </label>
            <input
              id="road-safety-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter neighbourhood..."
              className="field-input"
            />
          </div>
          <CopyView anchor="map" params={{ metric, pins: selectedIds.join(",") }} />
          <button type="button" onClick={resetExplorer} className="btn btn--ghost btn--sm">
            Reset
          </button>
        </div>
      </div>

      {/* Concise lens note */}
      <p className="m-0 text-sm leading-relaxed text-[var(--text-secondary)] max-w-3xl">
        <span className="text-[var(--text-primary)] font-medium">{activeLens.label}:</span>{" "}
        {activeLens.highlight}
      </p>

      {/* Choropleth + Inspector */}
      {hasFullGeoJson && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-8 panel p-4 sm:p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-[var(--text-muted)]">
              <span>{activeLens.label} · {activeLens.unit}</span>
              <span>Select up to two neighbourhoods</span>
            </div>

            <div className="map-feedback" role="status">
              {searchQuery.trim() ? `${filteredAndSorted.length} matches · ` : ""}
              {comparedRecords.map(row => row.name).join(" + ") || "No neighbourhoods pinned"}
            </div>
            <svg
              viewBox="0 0 760 440"
              className="w-full h-auto block"
              role="group"
              aria-label={`Choropleth map of Toronto 158 neighbourhoods shaded by ${activeLens.label}`}
            >
              {projectedPaths.map((poly) => {
                const rec = byId.get(poly.id);
                const val = rec ? getMetricValue(rec, metric) : null;
                const fill = getChoroplethColor(val, bins);
                const isSelected = selectedIds.includes(poly.id);
                const isHovered = hoveredId === poly.id;
                const matchesSearch =
                  searchQuery.trim().length > 0 &&
                  poly.name.toLowerCase().includes(searchQuery.trim().toLowerCase());

                return (
                  <path
                    key={poly.id}
                    d={poly.d}
                    fill={fill}
                    stroke={
                      isSelected || matchesSearch
                        ? "#f0f1f5"
                        : isHovered
                          ? "#b0c4ff"
                          : "rgba(5, 8, 20, 0.78)"
                    }
                    strokeWidth={isSelected || matchesSearch ? 1.75 : isHovered ? 1.25 : 0.6}
                    tabIndex={0}
                    role="button"
                    aria-label={`${poly.name}: ${
                      val !== null ? `${formatMetric(val, metric)} ${activeLens.unit}` : "No data"
                    }${isSelected ? " (pinned for comparison)" : ""}`}
                    aria-pressed={isSelected}
                    className="cursor-pointer transition-opacity focus:outline-none"
                    onMouseEnter={() => setHoveredId(poly.id)}
                    onMouseLeave={() => setHoveredId(null)}
                    onFocus={() => setHoveredId(poly.id)}
                    onBlur={() => setHoveredId(null)}
                    onClick={() => toggleSelection(poly.id)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        toggleSelection(poly.id);
                      }
                    }}
                  />
                );
              })}
            </svg>

            {/* Legend */}
            {bins.length > 0 && (
              <div className="pt-3 border-t border-[var(--border)] flex flex-wrap items-center gap-x-3.5 gap-y-1.5 font-mono text-[11px] text-[var(--text-muted)]">
                <span>Scale:</span>
                {bins.map((bin, idx) => (
                  <span
                    key={`${bin.min}-${bin.max}-${idx}`}
                    className="inline-flex items-center gap-1.5"
                  >
                    <span
                      className="inline-block h-2.5 w-4 rounded-xs border border-white/10"
                      style={{ backgroundColor: bin.color }}
                      aria-hidden="true"
                    />
                    {bin.min === bin.max ? bin.min : `${bin.min}–${bin.max}`}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Inspector & Side-by-Side Comparison */}
          <div className="lg:col-span-4 space-y-4">
            {inspectedRecord && (
              <div className="panel p-5 space-y-4">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="section-label">Neighbourhood</span>
                  <span className="font-mono text-[11px] text-[var(--text-muted)]">
                    #{inspectedRecord.id}
                  </span>
                </div>

                <div>
                  <h3 className="m-0 text-base font-semibold text-[var(--text-primary)]">
                    {inspectedRecord.name}
                  </h3>
                  {inspectedRecord.population != null && (
                    <p className="m-0 mt-1 font-mono text-[11px] text-[var(--text-muted)]">
                      Pop. {inspectedRecord.population.toLocaleString()} ·{" "}
                      {inspectedRecord.roadLengthKm?.toFixed(1)} road km ·{" "}
                      {inspectedRecord.signalsInterior ?? 0} signals
                    </p>
                  )}
                </div>

                <dl className="m-0 grid grid-cols-2 gap-x-4 gap-y-3 text-xs pt-1 border-t border-[var(--border)]">
                  <div>
                    <dt className="text-[var(--text-muted)]">Raw Injury</dt>
                    <dd className="m-0 mt-0.5 font-mono text-sm text-[var(--text-primary)]">
                      {inspectedRecord.rawInjuryCount}{" "}
                      <span className="text-xs text-[var(--text-muted)]">
                        (#{inspectedRecord.rawRank})
                      </span>
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[var(--text-muted)]">Per Road km</dt>
                    <dd className="m-0 mt-0.5 font-mono text-sm text-[var(--text-primary)]">
                      {inspectedRecord.roadLengthRatePerKm?.toFixed(2) ?? "—"}{" "}
                      {inspectedRecord.roadLengthRank && (
                        <span className="text-xs text-[var(--accent)]">
                          (#{inspectedRecord.roadLengthRank})
                        </span>
                      )}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[var(--text-muted)]">Per Ped. km</dt>
                    <dd className="m-0 mt-0.5 font-mono text-sm text-[var(--text-primary)]">
                      {inspectedRecord.pedestrianNetworkRatePerKm?.toFixed(2) ?? "—"}{" "}
                      {inspectedRecord.pedestrianNetworkRank && (
                        <span className="text-xs text-[var(--text-muted)]">
                          (#{inspectedRecord.pedestrianNetworkRank})
                        </span>
                      )}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[var(--text-muted)]">Per 1k Res.</dt>
                    <dd className="m-0 mt-0.5 font-mono text-sm text-[var(--text-primary)]">
                      {inspectedRecord.populationRatePer1k?.toFixed(2) ?? "—"}{" "}
                      {inspectedRecord.populationRank && (
                        <span className="text-xs text-[var(--text-muted)]">
                          (#{inspectedRecord.populationRank})
                        </span>
                      )}
                    </dd>
                  </div>
                </dl>

                {/* 2022–2025 per-neighbourhood mini bar trend */}
                {inspectedRecord.injuryByYear && (
                  <div className="pt-2 border-t border-[var(--border)]">
                    <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)] mb-2">
                      <span>2022–2025 Injury Events</span>
                      <span>{inspectedRecord.fatalCount} fatal</span>
                    </div>
                    <div className="grid grid-cols-4 gap-2 items-end h-12">
                      {(["2022", "2023", "2024", "2025"] as const).map((yr) => {
                        const val = inspectedRecord.injuryByYear![yr];
                        const maxVal = Math.max(
                          1,
                          ...Object.values(inspectedRecord.injuryByYear!)
                        );
                        return (
                          <div key={yr} className="flex flex-col items-center gap-1 h-full justify-end">
                            <div
                              className="w-full rounded-xs bg-[var(--accent)]/60"
                              style={{ height: `${Math.max(12, (val / maxVal) * 100)}%` }}
                              title={`${yr}: ${val} injury events`}
                            />
                            <span className="font-mono text-[10px] text-[var(--text-muted)]">
                              {yr.slice(2)} · {val}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => toggleSelection(inspectedRecord.id)}
                  className="btn btn--ghost btn--sm w-full"
                >
                  {selectedIds.includes(inspectedRecord.id)
                    ? "Remove from comparison"
                    : "Pin for comparison"}
                </button>
              </div>
            )}

            {/* Side-by-side comparison */}
            {comparedRecords.length > 0 && (
              <div className="panel p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="section-label">
                    Comparing ({comparedRecords.length}/2)
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedIds([])}
                    className="font-mono text-[11px] text-[var(--text-muted)] hover:text-[var(--text-primary)] bg-transparent border-0 cursor-pointer p-0"
                  >
                    Clear
                  </button>
                </div>

                <div className="divide-y divide-[var(--border)]">
                  {comparedRecords.map((rec) => {
                    const activeVal = getMetricValue(rec, metric);
                    const activeRank = getMetricRank(rec, metric);
                    return (
                      <div key={rec.id} className="py-2.5 first:pt-0 last:pb-0 text-xs space-y-1">
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="font-medium text-[var(--text-primary)]">
                            {rec.name}
                          </span>
                          <span className="font-mono text-[var(--accent-strong)]">
                            {formatMetric(activeVal, metric)}
                            {activeRank ? ` (#${activeRank})` : ""}
                          </span>
                        </div>
                        <div className="font-mono text-[11px] text-[var(--text-muted)]">
                          Raw #{rec.rawRank} ({rec.rawInjuryCount}) · Road #{rec.roadLengthRank ?? "—"} ·
                          Ped #{rec.pedestrianNetworkRank ?? "—"} · Pop #{rec.populationRank ?? "—"}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Sortable Rankings Table */}
      <div className="space-y-3">
        <div className="data-table-wrap">
          <table className="data-table">
            <caption className="sr-only">
              Sortable Toronto neighbourhood pedestrian collision rankings and normalised rates
            </caption>
            <thead>
              <tr>
                <th scope="col">
                  <button
                    type="button"
                    onClick={() => handleSort("name")}
                    className="bg-transparent border-0 p-0 font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                  >
                    Neighbourhood {sortBy === "name" ? (sortAsc ? "↑" : "↓") : ""}
                  </button>
                </th>
                <th scope="col">
                  <button
                    type="button"
                    onClick={() => handleSort("raw")}
                    className="bg-transparent border-0 p-0 font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                  >
                    Raw Injury {sortBy === "raw" ? (sortAsc ? "↑" : "↓") : ""}
                  </button>
                </th>
                <th scope="col">
                  <button
                    type="button"
                    onClick={() => handleSort("road_length")}
                    className="bg-transparent border-0 p-0 font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                  >
                    Per Road km {sortBy === "road_length" ? (sortAsc ? "↑" : "↓") : ""}
                  </button>
                </th>
                <th scope="col">
                  <button
                    type="button"
                    onClick={() => handleSort("pedestrian_network")}
                    className="bg-transparent border-0 p-0 font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                  >
                    Per Ped. km {sortBy === "pedestrian_network" ? (sortAsc ? "↑" : "↓") : ""}
                  </button>
                </th>
                <th scope="col">
                  <button
                    type="button"
                    onClick={() => handleSort("population")}
                    className="bg-transparent border-0 p-0 font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                  >
                    Per 1k Res. {sortBy === "population" ? (sortAsc ? "↑" : "↓") : ""}
                  </button>
                </th>
                <th scope="col">Fatal</th>
                <th scope="col">Compare</th>
              </tr>
            </thead>
            <tbody>
              {visibleRows.length > 0 ? (
                visibleRows.map((row) => {
                  const pinned = selectedIds.includes(row.id);
                  return (
                    <tr key={row.id}>
                      <td className="font-medium text-[var(--text-primary)]">{row.name}</td>
                      <td className="font-mono">
                        {row.rawInjuryCount}{" "}
                        <span className="text-xs text-[var(--text-muted)]">#{row.rawRank}</span>
                      </td>
                      <td className="font-mono">
                        {row.roadLengthRatePerKm?.toFixed(2) ?? "—"}{" "}
                        {row.roadLengthRank && (
                          <span className="text-xs text-[var(--text-muted)]">
                            #{row.roadLengthRank}
                          </span>
                        )}
                      </td>
                      <td className="font-mono">
                        {row.pedestrianNetworkRatePerKm?.toFixed(2) ?? "—"}{" "}
                        {row.pedestrianNetworkRank && (
                          <span className="text-xs text-[var(--text-muted)]">
                            #{row.pedestrianNetworkRank}
                          </span>
                        )}
                      </td>
                      <td className="font-mono">
                        {row.populationRatePer1k?.toFixed(2) ?? "—"}{" "}
                        {row.populationRank && (
                          <span className="text-xs text-[var(--text-muted)]">
                            #{row.populationRank}
                          </span>
                        )}
                      </td>
                      <td className="font-mono">{row.fatalCount}</td>
                      <td>
                        <button
                          type="button"
                          onClick={() => toggleSelection(row.id)}
                          className={`btn btn--sm ${pinned ? "btn--accent" : "btn--ghost"}`}
                        >
                          {pinned ? "Pinned" : "Pin"}
                        </button>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={7} className="text-center text-xs text-[var(--text-muted)] py-6">
                    No neighbourhood matches &ldquo;{searchQuery}&rdquo;.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {filteredAndSorted.length > 12 && searchQuery.trim().length === 0 && (
          <div className="flex items-center justify-between text-xs font-mono text-[var(--text-muted)]">
            <span>
              Showing {visibleRows.length} of {filteredAndSorted.length} neighbourhoods
            </span>
            <button
              type="button"
              onClick={() => setShowAllRows((prev) => !prev)}
              className="btn btn--ghost btn--sm"
            >
              {showAllRows ? "Show top 12" : `Show all ${filteredAndSorted.length}`}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
