"use client";

import { useMemo, useState } from "react";
import {
  HOME_TYPE_LABELS,
  computeCagr,
  getSeriesByGeography,
  type HomeTypeKey,
  type HousingGeography,
} from "@/lib/housing";
import { ResponsiveGrid, ResponsiveItem } from "@/components/ResponsiveMotion";

const GEOGRAPHIES: HousingGeography[] = ["Peel", "Brampton", "Caledon", "Mississauga"];
const HOME_TYPES: HomeTypeKey[] = ["totalAll", "detached", "semi", "townRow", "condoApt"];

function formatCurrency(val: number | null): string {
  if (val === null) return "N/A";
  return `$${val.toLocaleString("en-CA")}`;
}

export function HousingExplorer() {
  const [geo, setGeo] = useState<HousingGeography>("Peel");
  const [homeType, setHomeType] = useState<HomeTypeKey>("totalAll");
  const [showTable, setShowTable] = useState(false);

  const series = useMemo(() => getSeriesByGeography(geo), [geo]);

  const points = useMemo(
    () =>
      series
        .map((row) => ({ year: row.year, value: row[homeType] }))
        .filter((d): d is { year: number; value: number } => d.value !== null),
    [series, homeType]
  );

  const stats = useMemo(() => {
    if (points.length < 2) return null;
    const first = points[0];
    const last = points[points.length - 1];
    const maxPoint = points.reduce((best, p) => (p.value > best.value ? p : best), points[0]);
    const totalPct = Number((((last.value - first.value) / first.value) * 100).toFixed(1));
    const cagr = computeCagr(first.value, last.value, last.year - first.year);
    return { first, last, maxPoint, totalPct, cagr };
  }, [points]);

  const missingYears = useMemo(
    () => series.filter((row) => row[homeType] === null).map((row) => row.year),
    [series, homeType]
  );

  // Build SVG polyline coordinates
  const svgChart = useMemo(() => {
    if (points.length === 0) return { polyline: "", dots: [] as Array<{ x: number; y: number; year: number; value: number }> };
    const width = 640;
    const height = 220;
    const padX = 34;
    const padY = 20;
    const minVal = Math.min(...points.map((p) => p.value)) * 0.92;
    const maxVal = Math.max(...points.map((p) => p.value)) * 1.04;
    const spanVal = Math.max(1, maxVal - minVal);
    const minYear = 2005;
    const maxYear = 2022;

    const dots = points.map((pt) => {
      const x = padX + ((pt.year - minYear) / (maxYear - minYear)) * (width - padX * 2);
      const y = height - padY - ((pt.value - minVal) / spanVal) * (height - padY * 2);
      return { x: Number(x.toFixed(1)), y: Number(y.toFixed(1)), year: pt.year, value: pt.value };
    });

    return {
      polyline: dots.map((d) => `${d.x},${d.y}`).join(" "),
      dots,
    };
  }, [points]);

  return (
    <section id="explorer" aria-labelledby="housing-explorer-heading" className="panel p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="section-kicker">Verified Dataset Explorer</span>
          <h2 id="housing-explorer-heading" className="m-0 mt-1 text-lg font-semibold text-[var(--text-primary)]">
            Peel Region Resale Home Prices (2005–2022)
          </h2>
          <p className="m-0 mt-1 text-xs text-[var(--text-muted)]">
            Directly rendered from the 72 verified observations in{" "}
            <code className="text-xs">Average_Resale_Home_Prices.csv</code>.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowTable((prev) => !prev)}
          aria-pressed={showTable}
          className="btn btn--ghost btn--sm self-start sm:self-auto"
        >
          {showTable ? "Hide table" : "View data table"}
        </button>
      </div>

      {/* Controls */}
      <ResponsiveGrid id="housing-controls" className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <ResponsiveItem>
          <p className="m-0 mb-2 font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
            Municipality
          </p>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Select municipality">
            {GEOGRAPHIES.map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setGeo(g)}
                aria-pressed={geo === g}
                className={`btn btn--sm ${geo === g ? "btn--accent" : "btn--ghost"}`}
              >
                {g}
              </button>
            ))}
          </div>
        </ResponsiveItem>

        <ResponsiveItem>
          <p className="m-0 mb-2 font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
            Property Category
          </p>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Select property category">
            {HOME_TYPES.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setHomeType(t)}
                aria-pressed={homeType === t}
                className={`btn btn--sm ${homeType === t ? "btn--accent" : "btn--ghost"}`}
              >
                {HOME_TYPE_LABELS[t]}
              </button>
            ))}
          </div>
        </ResponsiveItem>
      </ResponsiveGrid>

      {/* KPI summary */}
      {stats && (
        <ResponsiveGrid id="housing-kpis" className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <ResponsiveItem className="rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] p-3.5">
            <p className="m-0 font-mono text-[11px] uppercase text-[var(--text-muted)]">
              First Recorded ({stats.first.year})
            </p>
            <p className="m-0 mt-1 font-mono text-lg font-semibold text-[var(--text-primary)]">
              {formatCurrency(stats.first.value)}
            </p>
          </ResponsiveItem>
          <ResponsiveItem className="rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] p-3.5">
            <p className="m-0 font-mono text-[11px] uppercase text-[var(--text-muted)]">
              Latest ({stats.last.year})
            </p>
            <p className="m-0 mt-1 font-mono text-lg font-semibold text-[var(--accent-strong)]">
              {formatCurrency(stats.last.value)}
            </p>
          </ResponsiveItem>
          <ResponsiveItem className="rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] p-3.5">
            <p className="m-0 font-mono text-[11px] uppercase text-[var(--text-muted)]">
              Cumulative Change
            </p>
            <p className="m-0 mt-1 font-mono text-lg font-semibold text-[var(--text-primary)]">
              +{stats.totalPct}%
            </p>
          </ResponsiveItem>
          <ResponsiveItem className="rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] p-3.5">
            <p className="m-0 font-mono text-[11px] uppercase text-[var(--text-muted)]">
              Annualized CAGR
            </p>
            <p className="m-0 mt-1 font-mono text-lg font-semibold text-[var(--text-primary)]">
              {stats.cagr}% / yr
            </p>
          </ResponsiveItem>
        </ResponsiveGrid>
      )}

      {missingYears.length > 0 && (
        <p className="m-0 text-xs font-mono text-[var(--status-warn)]">
          Note: {geo} {HOME_TYPE_LABELS[homeType]} has no recorded values for{" "}
          {missingYears.join(", ")} in the source CSV; missing years are omitted rather than zero-filled.
        </p>
      )}

      {/* SVG Line Chart */}
      <div className="rounded-lg border border-[var(--border)] bg-[#0c0f14] p-4">
        <svg
          viewBox="0 0 640 220"
          className="w-full h-56"
          role="img"
          aria-label={`Line chart of ${geo} ${HOME_TYPE_LABELS[homeType]} resale home prices from 2005 to 2022`}
        >
          {/* Horizontal guides */}
          {[40, 100, 160, 200].map((y) => (
            <line
              key={y}
              x1="34"
              x2="606"
              y1={y}
              y2={y}
              stroke="rgba(255,255,255,0.06)"
              strokeWidth="1"
            />
          ))}
          <polyline
            fill="none"
            stroke="#58b8cc"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={svgChart.polyline}
          />
          {svgChart.dots.map((dot) => (
            <g key={dot.year}>
              <circle cx={dot.x} cy={dot.y} r="3.5" fill="#73cde0" />
              <title>
                {dot.year}: {formatCurrency(dot.value)}
              </title>
            </g>
          ))}
          <text x="34" y="214" fill="#8490a2" fontSize="10" fontFamily="monospace">
            2005
          </text>
          <text x="305" y="214" fill="#8490a2" fontSize="10" fontFamily="monospace">
            2014
          </text>
          <text x="580" y="214" fill="#8490a2" fontSize="10" fontFamily="monospace">
            2022
          </text>
        </svg>
      </div>

      {showTable && (
        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">Year</th>
                <th scope="col">All Home Types</th>
                <th scope="col">Detached</th>
                <th scope="col">Semi</th>
                <th scope="col">Town / Row</th>
                <th scope="col">Condo / Apt</th>
              </tr>
            </thead>
            <tbody>
              {series.map((row) => (
                <tr key={row.year}>
                  <td className="font-mono text-[var(--text-primary)]">{row.year}</td>
                  <td className="font-mono">{formatCurrency(row.totalAll)}</td>
                  <td className="font-mono">{formatCurrency(row.detached)}</td>
                  <td className="font-mono">{formatCurrency(row.semi)}</td>
                  <td className="font-mono">{formatCurrency(row.townRow)}</td>
                  <td className="font-mono">{formatCurrency(row.condoApt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
