import type { Metadata } from "next";
import { featuredProjects } from "@/content/portfolio";
import { ARCHITECTURE_STAGES } from "@/lib/collisions";
import { CaseStudyShell } from "@/components/CaseStudyShell";
import { CollisionDashboard } from "@/components/collisions/CollisionDashboard";
import { SqlWalkthrough } from "@/components/collisions/SqlWalkthrough";

const project = featuredProjects.find((p) => p.slug === "toronto-collisions")!;

export const metadata: Metadata = {
  title: project.title,
  description:
    "Geospatial analysis of 4,323 Toronto pedestrian injury collision events and 94 fatal events across 158 neighbourhoods (2022–2025) using PostgreSQL, PostGIS, and QGIS.",
  alternates: { canonical: "/projects/toronto-collisions" },
};

export default function TorontoCollisionsPage() {
  return (
    <CaseStudyShell
      project={project}
      originNote="Distinguishing original vs. extended work: Core spatial analysis and findings stem from a University of Toronto GGR381 group project using PostgreSQL, PostGIS, and QGIS. This interactive web case study, static-export preprocessing contract, and denominator-reconciliation interface were independently engineered as part of the 2027 portfolio redesign."
    >
      {/* Interactive Dashboard */}
      <CollisionDashboard />

      {/* Technical Architecture */}
      <section aria-labelledby="arch-heading" className="space-y-6">
        <div>
          <span className="section-kicker">System Architecture</span>
          <h2 id="arch-heading" className="section-heading">
            From Raw Municipal Open Data to Sanitized Static Analytics
          </h2>
          <p className="section-lead">
            The public frontend never queries a live academic PostgreSQL/Supabase instance. All
            spatial joins and validation checks execute offline during preprocessing, producing
            auditable static bundles.
          </p>
        </div>

        <ol className="m-0 p-0 list-none grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {ARCHITECTURE_STAGES.map((stage) => (
            <li key={stage.step} className="panel p-5 space-y-2">
              <span className="font-mono text-xs text-[var(--accent)]">Stage {stage.step}</span>
              <h3 className="m-0 text-base font-semibold text-[var(--text-primary)]">
                {stage.title}
              </h3>
              <p className="m-0 text-xs leading-relaxed text-[var(--text-secondary)]">
                {stage.detail}
              </p>
            </li>
          ))}
        </ol>
      </section>

      {/* PostGIS SQL Examples */}
      <SqlWalkthrough />

      {/* Methodology, Limitations & Attribution */}
      <section aria-labelledby="limits-heading" className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="panel p-6 space-y-3">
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
              and unuploaded neighbourhood rows are omitted until sanitized exports are ingested.
            </li>
          </ul>
        </div>

        <div className="panel p-6 space-y-3">
          <span className="section-kicker">Attribution &amp; Governance</span>
          <h2 className="m-0 text-lg font-semibold text-[var(--text-primary)]">
            Data Sources &amp; Open Licensing
          </h2>
          <ul className="m-0 pl-5 space-y-2 text-sm leading-relaxed text-[var(--text-secondary)]">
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
        </div>
      </section>
    </CaseStudyShell>
  );
}
