"use client";

import { useMemo, useState } from "react";
import {
  DENOMINATOR_LENSES,
  ROAD_SAFETY_REPO_URL,
  computeChoroplethBins,
  getChoroplethColor,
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

type SortKey = "name" | "raw" | "population" | "road_length" | "pedestrian_network";

export function TorontoChoroplethMap({
  neighbourhoods,
  geojson,
  metric,
  onMetricChange,
}: TorontoChoroplethMapProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<SortKey>("raw");
  const [sortAsc, setSortAsc] = useState(false);

  const activeLens =
    DENOMINATOR_LENSES.find((lens) => lens.id === metric) ?? DENOMINATOR_LENSES[0];

  const byId = useMemo(() => {
    const map = new Map<string, NeighbourhoodMetricRecord>();
    for (const row of neighbourhoods) {
      map.set(row.id, row);
    }
    return map;
  }, [neighbourhoods]);

  const bins = useMemo(() => {
    const vals = neighbourhoods
      .map((row) => getMetricValue(row, metric))
      .filter((v): v is number => v !== null);
    return computeChoroplethBins(vals);
  }, [neighbourhoods, metric]);

  const projectedPaths = useMemo(
    () => (geojson ? projectGeoJsonToSvgPaths(geojson, 760, 440, 16) : []),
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
    setSelectedIds([]);
    setHoveredId(null);
    setSortBy("raw");
    setSortAsc(false);
    onMetricChange("raw");
  }

  const hasFullGeoJson = projectedPaths.length > 0 && neighbourhoods.length >= 150;

  return (
    <div className="panel p-6 space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h3 className="m-0 text-lg font-semibold text-[var(--text-primary)]">
            158-Neighbourhood Choropleth Map, Rankings &amp; Side-by-Side Comparison
          </h3>
          <p className="m-0 mt-1 text-sm text-[var(--text-secondary)]">
            Consumes validated GeoJSON and metric exports from{" "}
            <a
              href={ROAD_SAFETY_REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[var(--accent-strong)] underline underline-offset-2"
            >
              toronto-road-safety-analytics
            </a>{" "}
            (<code className="text-xs">data/processed/geojson/</code> &amp;{" "}
            <code className="text-xs">data/processed/json/</code>).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="w-full sm:w-56">
            <label htmlFor="road-safety-search" className="sr-only">
              Search Toronto neighbourhoods
            </label>
            <input
              id="road-safety-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search neighbourhood..."
              className="field-input"
            />
          </div>
          <button type="button" onClick={resetExplorer} className="btn btn--ghost btn--sm">
            Reset filters
          </button>
        </div>
      </div>

      {/* Metric selector bar */}
      <div className="flex flex-wrap gap-2" role="group" aria-label="Choropleth metric selector">
        {DENOMINATOR_LENSES.map((lens) => (
          <button
            key={lens.id}
            type="button"
            onClick={() => onMetricChange(lens.id)}
            aria-pressed={metric === lens.id}
            className={`btn btn--sm ${metric === lens.id ? "btn--accent" : "btn--ghost"}`}
          >
            {lens.label}
          </button>
        ))}
      </div>

      {/* Interactive GeoJSON Choropleth Map (renders full 158 polygons once bundle is synced) */}
      {hasFullGeoJson ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-8 rounded-lg border border-[var(--border)] bg-[#0c0f14] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-[var(--text-muted)]">
              <span>{activeLens.label}</span>
              <span>Unit: {activeLens.unit} · Click or press Enter on any neighbourhood to compare</span>
            </div>

            <svg
              viewBox="0 0 760 440"
              className="w-full h-auto"
              role="img"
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
                        ? "#f2f4f7"
                        : isHovered
                          ? "#73cde0"
                          : "rgba(11, 13, 16, 0.72)"
                    }
                    strokeWidth={isSelected || matchesSearch ? 1.8 : isHovered ? 1.3 : 0.65}
                    tabIndex={0}
                    role="button"
                    aria-label={`${poly.name}: ${
                      val !== null ? `${val} ${activeLens.unit}` : "No data"
                    }${isSelected ? " (selected for comparison)" : ""}`}
                    aria-pressed={isSelected}
                    className="cursor-pointer transition-opacity focus:outline-none"
                    onMouseEnter={() => setHoveredId(poly.id)}
                    onMouseLeave={() => setHoveredId(null)}
                    onFocus={() => setHoveredId(poly.id)}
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

            {/* Choropleth Legend */}
            {bins.length > 0 && (
              <div className="pt-2 border-t border-[var(--border)] flex flex-wrap items-center gap-3 font-mono text-[11px] text-[var(--text-muted)]">
                <span>Legend ({activeLens.shortLabel}):</span>
                {bins.map((bin, idx) => (
                  <span key={`${bin.min}-${bin.max}-${idx}`} className="inline-flex items-center gap-1.5">
                    <span
                      className="inline-block h-2.5 w-4 rounded-xs border border-white/10"
                      style={{ backgroundColor: bin.color }}
                      aria-hidden="true"
                    />
                    {bin.min}–{bin.max}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Inspected Neighbourhood Detail & Comparison Panel */}
          <div className="lg:col-span-4 space-y-4">
            {inspectedRecord && (
              <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] p-4 space-y-3">
                <div className="flex items-baseline justify-between gap-2">
                  <p className="m-0 font-mono text-[11px] uppercase tracking-wider text-[var(--accent)]">
                    Neighbourhood Detail
                  </p>
                  <span className="font-mono text-[11px] text-[var(--text-muted)]">
                    ID {inspectedRecord.id}
                  </span>
                </div>
                <h4 className="m-0 text-base font-semibold text-[var(--text-primary)]">
                  {inspectedRecord.name}
                </h4>
                <dl className="m-0 grid grid-cols-2 gap-2.5 text-xs">
                  <div>
                    <dt className="text-[var(--text-muted)]">Raw Injury Count</dt>
                    <dd className="m-0 font-mono text-sm text-[var(--text-primary)]">
                      {inspectedRecord.rawInjuryCount} (#{inspectedRecord.rawRank})
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[var(--text-muted)]">Road-Length Rate</dt>
                    <dd className="m-0 font-mono text-sm text-[var(--text-primary)]">
                      {inspectedRecord.roadLengthRatePerKm ?? "—"}
                      {inspectedRecord.roadLengthRank ? ` (#${inspectedRecord.roadLengthRank})` : ""}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[var(--text-muted)]">Pop. Rate / 10k</dt>
                    <dd className="m-0 font-mono text-sm text-[var(--text-primary)]">
                      {inspectedRecord.populationRatePer10k ?? "—"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[var(--text-muted)]">Ped. Network Rate</dt>
                    <dd className="m-0 font-mono text-sm text-[var(--text-primary)]">
                      {inspectedRecord.pedestrianNetworkRatePerKm ?? "—"}
                    </dd>
                  </div>
                </dl>
                <button
                  type="button"
                  onClick={() => toggleSelection(inspectedRecord.id)}
                  className="btn btn--secondary btn--sm w-full"
                >
                  {selectedIds.includes(inspectedRecord.id)
                    ? "Remove from comparison"
                    : "Pin for comparison (max 2)"}
                </button>
              </div>
            )}

            {comparedRecords.length > 0 && (
              <div className="rounded-lg border border-[var(--border-accent)] bg-[var(--accent-soft)]/30 p-4 space-y-2.5">
                <div className="flex items-center justify-between">
                  <p className="m-0 font-mono text-[11px] uppercase tracking-wider text-[var(--accent-strong)]">
                    Comparison ({comparedRecords.length}/2)
                  </p>
                  <button
                    type="button"
                    onClick={() => setSelectedIds([])}
                    className="text-xs text-[var(--text-muted)] underline bg-transparent border-0 cursor-pointer"
                  >
                    Clear
                  </button>
                </div>
                {comparedRecords.map((rec) => (
                  <div
                    key={rec.id}
                    className="rounded border border-[var(--border)] bg-[var(--surface)] p-2.5 text-xs space-y-1"
                  >
                    <div className="font-semibold text-[var(--text-primary)]">{rec.name}</div>
                    <div className="font-mono text-[var(--text-secondary)]">
                      Raw: {rec.rawInjuryCount} (#{rec.rawRank}) · Road:{" "}
                      {rec.roadLengthRatePerKm ?? "—"}
                      {rec.roadLengthRank ? ` (#${rec.roadLengthRank})` : ""}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="rounded-lg border border-[var(--status-warn)]/40 bg-[var(--status-warn-soft)] p-4 text-xs leading-relaxed text-[var(--text-primary)] space-y-2">
          <p className="m-0">
            <strong className="font-mono uppercase tracking-wider text-[var(--status-warn)] mr-2">
              Awaiting Repository Export Sync:
            </strong>
            The 158-neighbourhood SVG choropleth, side-by-side comparison, and multi-metric
            rankings engine are implemented and ready, but{" "}
            <code className="text-xs">Bradramnarinesingh/toronto-road-safety-analytics</code> is
            currently a private repository not yet granted to the remote GitHub integration.
          </p>
          <p className="m-0 text-[var(--text-secondary)]">
            Rather than fabricating polygons or collision metrics for the remaining 157
            neighbourhoods, this view displays verified study results until{" "}
            <code className="text-xs text-[var(--accent)]">
              node scripts/sync-road-safety-data.mjs --source ../toronto-road-safety-analytics
            </code>{" "}
            writes <code className="text-xs">public/data/toronto-road-safety/bundle.json</code>.
          </p>
        </div>
      )}

      {/* Accessible Sortable Tabular Alternative */}
      <div className="data-table-wrap">
        <table className="data-table">
          <caption className="sr-only">
            Sortable Toronto neighbourhood pedestrian collision rankings and normalized rates
          </caption>
          <thead>
            <tr>
              <th scope="col">
                <button
                  type="button"
                  onClick={() => handleSort("name")}
                  className="bg-transparent border-0 p-0 font-mono text-xs uppercase tracking-wider text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  Neighbourhood {sortBy === "name" ? (sortAsc ? "↑" : "↓") : ""}
                </button>
              </th>
              <th scope="col">
                <button
                  type="button"
                  onClick={() => handleSort("raw")}
                  className="bg-transparent border-0 p-0 font-mono text-xs uppercase tracking-wider text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  Raw Injury {sortBy === "raw" ? (sortAsc ? "↑" : "↓") : ""}
                </button>
              </th>
              <th scope="col">Raw Rank</th>
              <th scope="col">
                <button
                  type="button"
                  onClick={() => handleSort("road_length")}
                  className="bg-transparent border-0 p-0 font-mono text-xs uppercase tracking-wider text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  Road-Length Rank / Rate {sortBy === "road_length" ? (sortAsc ? "↑" : "↓") : ""}
                </button>
              </th>
              <th scope="col">Pop. Rate / 10k</th>
              <th scope="col">Ped. Network Rate</th>
              <th scope="col">Compare</th>
            </tr>
          </thead>
          <tbody>
            {filteredAndSorted.length > 0 ? (
              filteredAndSorted.slice(0, 25).map((row) => {
                const pinned = selectedIds.includes(row.id);
                return (
                  <tr key={row.id}>
                    <td className="font-medium text-[var(--text-primary)]">{row.name}</td>
                    <td className="font-mono">{row.rawInjuryCount}</td>
                    <td className="font-mono">#{row.rawRank} / 158</td>
                    <td className="font-mono">
                      {row.roadLengthRank !== null ? `#${row.roadLengthRank}` : "—"}
                      {row.roadLengthRatePerKm !== null ? ` (${row.roadLengthRatePerKm}/km)` : ""}
                    </td>
                    <td className="font-mono">
                      {row.populationRatePer10k !== null ? row.populationRatePer10k : "Pending sync"}
                    </td>
                    <td className="font-mono">
                      {row.pedestrianNetworkRatePerKm !== null
                        ? row.pedestrianNetworkRatePerKm
                        : "Pending sync"}
                    </td>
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
                  No verified neighbourhood matches &ldquo;{searchQuery}&rdquo;.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
