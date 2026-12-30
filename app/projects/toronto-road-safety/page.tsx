import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { Metadata } from "next";
import { featuredProjects } from "@/content/portfolio";
import {
  ARCHITECTURE_STAGES,
  ROAD_SAFETY_REPO_URL,
  VERIFIED_NEIGHBOURHOOD_ANCHORS,
  type RoadSafetyBundle,
} from "@/lib/roadSafety";
import { CaseStudyShell } from "@/components/CaseStudyShell";
import { CollisionDashboard } from "@/components/collisions/CollisionDashboard";
import { SqlWalkthrough } from "@/components/collisions/SqlWalkthrough";
import { ResponsiveGrid, ResponsiveItem } from "@/components/ResponsiveMotion";

const project = featuredProjects.find((p) => p.slug === "toronto-road-safety")!;

export const metadata: Metadata = {
  title: project.title,
  description:
    "Geospatial road safety analysis of 4,323 Toronto pedestrian injury collision events and 94 fatal events across 158 neighbourhoods (2022–2025) using PostgreSQL, PostGIS, and QGIS.",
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

  return (
    <CaseStudyShell
      project={project}
      originNote="Collective Attribution & Scope: The foundational spatial analysis and PostgreSQL/PostGIS study were completed collaboratively by our University of Toronto GGR381 student project group (attributed collectively without naming individual teammates). The standalone database repository integration, static GeoJSON choropleth renderer, and interactive web dashboard were independently engineered as part of this portfolio."
    >
      {/* Interactive Dashboard & 158-Neighbourhood Choropleth */}
      <CollisionDashboard
        initialNeighbourhoods={neighbourhoods}
        initialGeoJson={geojson}
      />

      {/* Technical Architecture */}
      <section aria-labelledby="arch-heading" className="space-y-6">
        <div>
          <span className="section-kicker">System Architecture</span>
          <h2 id="arch-heading" className="section-heading">
            From Raw Municipal Open Data to Sanitized Static Analytics
          </h2>
          <p className="section-lead">
            The public frontend never queries a live academic PostgreSQL/Supabase instance. Spatial
            joins and validation checks run in{" "}
            <a
              href={ROAD_SAFETY_REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[var(--accent-strong)] underline underline-offset-2"
            >
              toronto-road-safety-analytics
            </a>
            , exporting validated static JSON, CSV, and GeoJSON files for the web application.
          </p>
        </div>

        <ResponsiveGrid
          id="road-safety-arch-grid"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
        >
          {ARCHITECTURE_STAGES.map((stage) => (
            <ResponsiveItem key={stage.step} className="panel p-5 space-y-2">
              <span className="font-mono text-xs text-[var(--accent)]">Stage {stage.step}</span>
              <h3 className="m-0 text-base font-semibold text-[var(--text-primary)]">
                {stage.title}
              </h3>
              <p className="m-0 text-xs leading-relaxed text-[var(--text-secondary)]">
                {stage.detail}
              </p>
            </ResponsiveItem>
          ))}
        </ResponsiveGrid>
      </section>

      {/* PostGIS SQL Examples */}
      <SqlWalkthrough />

      {/* Methodology, Limitations & Collective Attribution */}
      <ResponsiveGrid
        id="road-safety-limits-grid"
        className="grid grid-cols-1 lg:grid-cols-2 gap-6"
      >
        <ResponsiveItem className="panel p-6 space-y-3">
          <span className="section-kicker">Limitations &amp; Caveats</span>
          <h2 id="limits-heading" className="m-0 text-lg font-semibold text-[var(--text-primary)]">
            Analytical Boundaries
          </h2>
          <ul className="m-0 pl-5 space-y-2 text-sm leading-relaxed text-[var(--text-secondary)]">
            <li>
              <strong className="text-[var(--text-primary)]">Coordinate displacement:</strong>{" "}
              Published municipal collision coordinates may be generalized or snapped to nearby
              street segments or intersections. Accordingly, this case study makes no unsupported
              claims regarding exact intersection-versus-midblock classification.
            </li>
            <li>
              <strong className="text-[var(--text-primary)]">Boundary assignment gap:</strong>{" "}
              237 of 4,323 citywide injury events (5.48%) did not cleanly assign to a single
              neighbourhood polygon and are reconciled explicitly rather than imputed.
            </li>
            <li>
              <strong className="text-[var(--text-primary)]">Severity overlap:</strong> Fatal
              events (94) and injury events (4,323) are reported independently and not summed into a
              single combined percentage without deduplication.
            </li>
            <li>
              <strong className="text-[var(--text-primary)]">No fabricated breakdowns:</strong>{" "}
              Annual figures are reported citywide only; unverified annual per-neighbourhood slices
              and unsynced neighbourhood counts are never fabricated.
            </li>
          </ul>
        </ResponsiveItem>

        <ResponsiveItem className="panel p-6 space-y-3">
          <span className="section-kicker">Attribution &amp; Governance</span>
          <h2 className="m-0 text-lg font-semibold text-[var(--text-primary)]">
            Data Sources, Group Attribution &amp; Licensing
          </h2>
          <ul className="m-0 pl-5 space-y-2 text-sm leading-relaxed text-[var(--text-secondary)]">
            <li>
              <strong className="text-[var(--text-primary)]">Original University Group Study:</strong>{" "}
              Collective credit belongs to the University of Toronto GGR381 student project group
              for the foundational spatial study and academic analysis (individual group members are
              not named to protect privacy).
            </li>
            <li>
              <strong className="text-[var(--text-primary)]">Toronto Police Service:</strong>{" "}
              Public Safety Data Portal pedestrian collision datasets (2022–2025).
            </li>
            <li>
              <strong className="text-[var(--text-primary)]">City of Toronto Open Data:</strong>{" "}
              158 Neighbourhoods boundaries and road network centreline datasets, used in accordance
              with the Open Government Licence – Toronto.
            </li>
            <li>
              <strong className="text-[var(--text-primary)]">Privacy &amp; Security:</strong>{" "}
              Zero database credentials, connection strings, raw coursework dumps, or student
              identifiers exist in this repository or its build outputs.
            </li>
          </ul>
        </ResponsiveItem>
      </ResponsiveGrid>
    </CaseStudyShell>
  );
}
