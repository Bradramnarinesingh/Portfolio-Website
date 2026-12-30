import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { Metadata } from "next";
import { featuredProjects } from "@/content/portfolio";
import {
  ARCHITECTURE_STAGES,
  RECONCILIATION_ROWS,
  ROAD_SAFETY_REPO_URL,
  VERIFIED_NEIGHBOURHOOD_ANCHORS,
  type RoadSafetyBundle,
} from "@/lib/roadSafety";
import { CaseStudyShell } from "@/components/CaseStudyShell";
import { CollisionDashboard } from "@/components/collisions/CollisionDashboard";
import { SqlWalkthrough } from "@/components/collisions/SqlWalkthrough";

const project = featuredProjects.find((p) => p.slug === "toronto-road-safety")!;

export const metadata: Metadata = {
  title: project.title,
  description:
    "PostgreSQL/PostGIS spatial analysis of 6,020 pedestrian collisions across 158 Toronto neighbourhoods (2022–2025) with interactive choropleth, seasonal trends, and denominator rankings.",
  alternates: { canonical: "/projects/toronto-road-safety" },
};

function loadSyncedBundle(): RoadSafetyBundle | null {
  try {
    const bundlePath = join(
      process.cwd(),
      "public",
      "data",
      "toronto-road-safety",
      "bundle.json"
    );
    if (!existsSync(bundlePath)) return null;
    const parsed = JSON.parse(readFileSync(bundlePath, "utf8")) as RoadSafetyBundle;
    if (Array.isArray(parsed.neighbourhoods) && parsed.neighbourhoods.length > 0) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export default function TorontoRoadSafetyPage() {
  const synced = loadSyncedBundle();
  const neighbourhoods = synced?.neighbourhoods ?? VERIFIED_NEIGHBOURHOOD_ANCHORS;
  const geojson = synced?.geojson ?? null;
  const qa = synced?.qualityAudit;

  return (
    <CaseStudyShell project={project}>
      {/* Interactive 158-Neighbourhood Choropleth, Trends & Rank Reversals */}
      <CollisionDashboard
        initialNeighbourhoods={neighbourhoods}
        initialGeoJson={geojson}
        trends={synced?.trends}
        notableRankShifts={synced?.comparison?.notableRankShifts}
        top10Comparison={synced?.comparison?.top10VsOther148}
      />

      {/* Deeper Technical Details — Expandable to keep reading flow calm */}
      <section aria-label="Technical architecture and methodology" className="space-y-6 pt-4">
        {/* 1. Architecture & PostGIS SQL */}
        <details className="disclosure" open>
          <summary>
            <div>
              <span className="section-label">Database Architecture &amp; SQL</span>
              <h2 className="m-0 mt-1 text-lg font-semibold text-[var(--text-primary)]">
                PostGIS Pipeline (EPSG:26917) &amp; Analytical Views
              </h2>
            </div>
            <span className="disclosure__chevron" aria-hidden="true">
              +
            </span>
          </summary>

          <div className="pt-5 space-y-6">
            <p className="m-0 text-sm leading-relaxed text-[var(--text-secondary)] max-w-3xl">
              The spatial ETL and PostgreSQL 16 / PostGIS 3.4 pipeline live in{" "}
              <a
                href={ROAD_SAFETY_REPO_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[var(--accent-strong)] underline underline-offset-2"
              >
                toronto-road-safety-analytics
              </a>
              . Validated JSON and simplified GeoJSON outputs are synced statically so this site
              never queries a live academic database.
            </p>

            <ol className="m-0 pl-0 list-none grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-5">
              {ARCHITECTURE_STAGES.map((stage) => (
                <li key={stage.step} className="space-y-1">
                  <span className="font-mono text-[11px] text-[var(--accent)]">
                    {stage.step} · {stage.title}
                  </span>
                  <p className="m-0 text-xs leading-relaxed text-[var(--text-secondary)]">
                    {stage.detail}
                  </p>
                </li>
              ))}
            </ol>

            <SqlWalkthrough />
          </div>
        </details>

        {/* 2. Data Quality Audit & Population Reconciliation */}
        <details className="disclosure">
          <summary>
            <div>
              <span className="section-label">Validation &amp; Reconciliation</span>
              <h2 className="m-0 mt-1 text-lg font-semibold text-[var(--text-primary)]">
                Population Reconciliation &amp; Spatial QA Audit
              </h2>
            </div>
            <span className="disclosure__chevron" aria-hidden="true">
              +
            </span>
          </summary>

          <div className="pt-5 space-y-6">
            <div className="data-table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th scope="col">Population</th>
                    <th scope="col">Count</th>
                    <th scope="col">Scope</th>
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

            {qa && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm text-[var(--text-secondary)]">
                <div className="space-y-2">
                  <h3 className="m-0 text-sm font-semibold text-[var(--text-primary)]">
                    Coordinate Privacy Audit (S1)
                  </h3>
                  <ul className="m-0 pl-4 space-y-1 text-xs leading-relaxed">
                    {qa.spatial_point_coverage_s1.map((item) => (
                      <li key={item.status}>
                        <strong className="text-[var(--text-primary)]">{item.status}:</strong>{" "}
                        {item.events.toLocaleString()} events
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-2">
                  <h3 className="m-0 text-sm font-semibold text-[var(--text-primary)]">
                    Infrastructure Linkage (S4 &amp; J2)
                  </h3>
                  <p className="m-0 text-xs leading-relaxed">
                    <strong className="text-[var(--text-primary)]">25 m PX signal audit:</strong>{" "}
                    {qa.px_signal_proximity_25m_s4.within_25_m.toLocaleString()} of{" "}
                    {qa.px_signal_proximity_25m_s4.linked_features.toLocaleString()} linked
                    pedestrian-network features fall within 25 metres of their referenced signal
                    ({qa.px_signal_proximity_25m_s4.beyond_25_m} beyond 25 m).
                  </p>
                  <p className="m-0 text-xs leading-relaxed">
                    <strong className="text-[var(--text-primary)]">Traffic volume scope:</strong>{" "}
                    {qa.traffic_volume_coverage_j2.note}
                  </p>
                </div>
              </div>
            )}
          </div>
        </details>

        {/* 3. Methodology, Caveats & Collective Attribution */}
        <details className="disclosure">
          <summary>
            <div>
              <span className="section-label">Methodology &amp; Attribution</span>
              <h2 className="m-0 mt-1 text-lg font-semibold text-[var(--text-primary)]">
                Limitations, Data Sources &amp; University Group Credit
              </h2>
            </div>
            <span className="disclosure__chevron" aria-hidden="true">
              +
            </span>
          </summary>

          <div className="pt-5 grid grid-cols-1 lg:grid-cols-2 gap-8 text-sm leading-relaxed text-[var(--text-secondary)]">
            <ul className="m-0 pl-4 space-y-2">
              <li>
                <strong className="text-[var(--text-primary)]">Event-level flags:</strong> TPS
                records flag pedestrian involvement, injury, and fatalities without identifying
                which road user was injured or killed.
              </li>
              <li>
                <strong className="text-[var(--text-primary)]">Privacy-offset coordinates:</strong>{" "}
                Public coordinates are offset toward nearby intersections and contain no
                intersection-versus-midblock classification; neighbourhood totals use published{" "}
                <code className="text-xs">HOOD_158</code> codes.
              </li>
              <li>
                <strong className="text-[var(--text-primary)]">Concentration vs. trip exposure:</strong>{" "}
                Normalised ratios reflect spatial density per road km, pedestrian-network km, or
                resident population rather than measured pedestrian trip counts.
              </li>
            </ul>

            <ul className="m-0 pl-4 space-y-2">
              <li>
                <strong className="text-[var(--text-primary)]">Collective group attribution:</strong>{" "}
                The foundational spatial study was developed collaboratively with fellow University
                of Toronto GGR381 students (attributed collectively without naming individual
                members). The standalone PostGIS pipeline, QA suite, and web visualisations were
                further engineered independently for this portfolio.
              </li>
              <li>
                <strong className="text-[var(--text-primary)]">Open data licences:</strong> City of
                Toronto Open Data, Toronto Police Service Public Safety Data Portal (Open
                Government Licence – Toronto), and 2021 Census of Population (Statistics Canada
                Open Licence).
              </li>
            </ul>
          </div>
        </details>
      </section>
    </CaseStudyShell>
  );
}
