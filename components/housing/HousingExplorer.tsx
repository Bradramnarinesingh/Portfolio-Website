"use client";

import { CopyView, useSharedView } from "@/components/ReportTools";
import { useMemo, useState } from "react";
import {
  HOME_TYPE_LABELS,
  computeCagr,
  getSeriesByGeography,
  type HomeTypeKey,
  type HousingGeography,
} from "@/lib/housing";

const GEOGRAPHIES: HousingGeography[] = ["Peel", "Brampton", "Caledon", "Mississauga"];
const HOME_TYPES: HomeTypeKey[] = ["totalAll", "detached", "semi", "townRow", "condoApt"];

function formatCurrency(val: number | null): string {
  if (val === null) return "N/A";
  return `$${val.toLocaleString("en-CA")}`;
}

export function HousingExplorer() {
  const [year, setYear] = useState(2022);
  const [geo, setGeo] = useState<HousingGeography>("Peel");
  const [homeType, setHomeType] = useState<HomeTypeKey>("totalAll");
  const [showTable, setShowTable] = useState(false);

  useSharedView(query => {
    const area = GEOGRAPHIES.find(g => g === query.get("area"));
    const type = HOME_TYPES.find(t => t === query.get("type"));
    const selected = Number(query.get("year"));
    if (area) setGeo(area);
    if (type) setHomeType(type);
    if (Number.isInteger(selected) && selected >= 2005 && selected <= 2022) setYear(selected);
  });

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
    const totalPct = Number((((last.value - first.value) / first.value) * 100).toFixed(1));
    const cagr = computeCagr(first.value, last.value, last.year - first.year);
    return { first, last, totalPct, cagr };
  }, [points]);

  const missingYears = useMemo(
    () => series.filter((row) => row[homeType] === null).map((row) => row.year),
    [series, homeType]
  );

  const svgChart = useMemo(() => {
    if (points.length === 0) {
      return { polyline: "", dots: [] as Array<{ x: number; y: number; year: number; value: number }> };
    }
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

  function scrubYear(event: React.PointerEvent<SVGSVGElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    const fraction = ((event.clientX - box.left) * 640 / box.width - 34) / 572;
    setYear(2005 + Math.round(Math.min(1, Math.max(0, fraction)) * 17));
  }

  const current = svgChart.dots.find(dot => dot.year === year);
  const peel = useMemo(() => getSeriesByGeography("Peel"), []);
  const reference = peel.find(row => row.year === year)?.[homeType];
  const difference = current && reference != null ? current.value - reference : null;

  return (
    <section id="explorer" aria-label="Peel Region housing price explorer" className="panel p-5 sm:p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="section-label">Verified Dataset</span>
          <h2 className="m-0 mt-1.5 text-lg font-semibold text-[var(--text-primary)]">
            Peel Region Resale Prices (2005–2022)
          </h2>
          <p className="m-0 mt-1 text-xs text-[var(--text-muted)]">
            72 verified observations from <code className="text-xs">Average_Resale_Home_Prices.csv</code>.
          </p>
        </div>

        <div className="flex flex-wrap gap-2 items-center">
          <CopyView anchor="explorer" params={{ area: geo, type: homeType, year: String(year) }} />
          <button
            type="button"
            onClick={() => setShowTable((prev) => !prev)}
            aria-pressed={showTable}
            className="btn btn--ghost btn--sm self-start sm:self-auto"
          >
            {showTable ? "Hide table" : "View data table"}
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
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
        </div>

        <div>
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
        </div>
      </div>

      {/* Typographic KPI strip */}
      {stats && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 py-4 border-y border-[var(--border)]">
          <div>
            <p className="m-0 font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
              First ({stats.first.year})
            </p>
            <p className="m-0 mt-1 font-mono text-lg font-semibold text-[var(--text-primary)]">
              {formatCurrency(stats.first.value)}
            </p>
          </div>
          <div>
            <p className="m-0 font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
              Latest ({stats.last.year})
            </p>
            <p className="m-0 mt-1 font-mono text-lg font-semibold text-[var(--accent-strong)]">
              {formatCurrency(stats.last.value)}
            </p>
          </div>
          <div>
            <p className="m-0 font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
              Cumulative Change
            </p>
            <p className="m-0 mt-1 font-mono text-lg font-semibold text-[var(--text-primary)]">
              +{stats.totalPct}%
            </p>
          </div>
          <div>
            <p className="m-0 font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
              Annualised CAGR
            </p>
            <p className="m-0 mt-1 font-mono text-lg font-semibold text-[var(--text-primary)]">
              {stats.cagr}% / yr
            </p>
          </div>
        </div>
      )}

      {missingYears.length > 0 && (
        <p className="m-0 text-xs font-mono text-[var(--status-warn)]">
          Note: {geo} {HOME_TYPE_LABELS[homeType]} has no recorded values for{" "}
          {missingYears.join(", ")} in the source CSV; missing years are omitted.
        </p>
      )}

      {/* SVG Line Chart */}
      <div className="rounded-lg border border-[var(--border)] bg-[rgba(5,8,20,0.65)] p-4">
        <svg
          viewBox="0 0 640 220"
          className="block w-full h-auto cursor-crosshair touch-pan-y"
          onPointerMove={scrubYear}
          onPointerDown={scrubYear}
          role="img"
          aria-label={`Line chart of ${geo} ${HOME_TYPE_LABELS[homeType]} resale home prices from 2005 to 2022`}
        >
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
          {current && <line x1={current.x} x2={current.x} y1={10} y2={200} stroke="#62bed6" strokeDasharray="4 4" />}
          <polyline
            key={geo + homeType} pathLength={1} className="price-trace"
            fill="none"
            stroke="#8ca8ff"
            strokeWidth="2.25"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={svgChart.polyline}
          />
          {svgChart.dots.map((dot) => (
            <circle key={dot.year} cx={dot.x} cy={dot.y} r={dot.year === year ? 6 : 3.2} fill={dot.year === year ? "#7de0e2" : "#b0c4ff"} />
          ))}
          <text x="34" y="214" fill="#767b8a" fontSize="10" fontFamily="monospace">
            2005
          </text>
          <text x="305" y="214" fill="#767b8a" fontSize="10" fontFamily="monospace">
            2014
          </text>
          <text x="580" y="214" fill="#767b8a" fontSize="10" fontFamily="monospace">
            2022
          </text>
          {current && (
            <g pointerEvents="none" transform={`translate(${Math.max(106, Math.min(534, current.x))},${current.y < 62 ? current.y + 30 : current.y - 32})`}>
              <rect x="-102" y="-17" width="204" height="34" rx="7" fill="#10172c" stroke="#36466a" />
              <text textAnchor="middle" y="6" fill="#e6ebff" fontSize="18" fontWeight="500">
                {year} · {formatCurrency(current.value)}
              </text>
            </g>
          )}
        </svg>
        <label className="flex justify-between gap-2 flex-wrap text-sm mt-3" htmlFor="price-year">
          <span>{geo} · {year}</span>
          <strong className="font-mono text-[var(--accent-strong)]">{current ? formatCurrency(current.value) : "No sale price recorded"}</strong>
        </label>
        <input id="price-year" aria-valuetext={`${year}, ${current ? formatCurrency(current.value) : "no recorded price"}`} aria-label="Explore resale year" type="range" min={2005} max={2022} value={year}
          onChange={e => setYear(Number(e.currentTarget.value))}
          className="w-full h-8 accent-[var(--accent-teal)]" />
        {geo !== "Peel" && difference !== null &&
          <p className="trace-in text-sm text-[var(--text-secondary)]" aria-live="polite">
            {difference === 0 ? "Equal to the Peel average" :
              `${formatCurrency(Math.abs(difference))} ${difference > 0 ? "above" : "below"} the Peel average`} for this category in {year}.
          </p>}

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
