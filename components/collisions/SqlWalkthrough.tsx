import { ResponsiveGrid, ResponsiveItem } from "@/components/ResponsiveMotion";

export function SqlWalkthrough() {
  return (
    <section aria-labelledby="sql-heading" className="space-y-6">
      <div>
        <span className="section-kicker">PostgreSQL / PostGIS SQL Patterns</span>
        <h2 id="sql-heading" className="section-heading">
          Spatial Join, Coordinate Transformation &amp; Road-Length Normalization
        </h2>
        <p className="section-lead">
          Representative PostGIS SQL workflows illustrating the spatial predicates, metric CRS
          transformations, and GiST indexing strategy used in the analysis. No public SQL execution
          endpoint is exposed on this website.
        </p>
      </div>

      <ResponsiveGrid id="sql-walkthrough-grid" className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <ResponsiveItem className="panel p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="m-0 text-sm font-semibold text-[var(--text-primary)]">
              1. Spatial Indexing &amp; Point-in-Polygon Assignment
            </h3>
            <span className="font-mono text-[11px] text-[var(--accent)]">ST_Covers · GiST</span>
          </div>
          <pre className="code-block">
            <code>
              <span className="sql-cm">-- Index projected geometries (EPSG:2952, metres)</span>
              {"\n"}
              <span className="sql-kw">CREATE INDEX</span> idx_collisions_geom_2952
              {"\n  "}
              <span className="sql-kw">ON</span> pedestrian_collisions <span className="sql-kw">USING</span>{" "}
              <span className="sql-fn">GIST</span> (geom_2952);
              {"\n\n"}
              <span className="sql-cm">-- Assign verified injury events to 158 neighbourhoods</span>
              {"\n"}
              <span className="sql-kw">SELECT</span> n.area_short_code, n.area_name,
              {"\n       "}
              <span className="sql-fn">COUNT</span>(<span className="sql-kw">DISTINCT</span> c.event_id){" "}
              <span className="sql-kw">AS</span> injury_events
              {"\n"}
              <span className="sql-kw">FROM</span> toronto_neighbourhoods n
              {"\n"}
              <span className="sql-kw">LEFT JOIN</span> pedestrian_collisions c
              {"\n  "}
              <span className="sql-kw">ON</span> <span className="sql-fn">ST_Covers</span>(
              {"\n       "}
              <span className="sql-fn">ST_Transform</span>(n.geom, <span className="sql-num">2952</span>),
              {"\n       "}
              <span className="sql-fn">ST_Transform</span>(c.geom, <span className="sql-num">2952</span>)
              {"\n     "})
              {"\n"}
              <span className="sql-kw">WHERE</span> c.event_year <span className="sql-kw">BETWEEN</span>{" "}
              <span className="sql-num">2022</span> <span className="sql-kw">AND</span>{" "}
              <span className="sql-num">2025</span>
              {"\n  "}
              <span className="sql-kw">AND</span> c.is_injury = <span className="sql-kw">TRUE</span>
              {"\n"}
              <span className="sql-kw">GROUP BY</span> n.area_short_code, n.area_name
              {"\n"}
              <span className="sql-kw">ORDER BY</span> injury_events <span className="sql-kw">DESC</span>;
            </code>
          </pre>
          <p className="m-0 text-xs leading-relaxed text-[var(--text-secondary)]">
            <strong className="text-[var(--text-primary)]">Result &amp; Reconciliation:</strong>{" "}
            Assigns 4,086 of 4,323 citywide injury events across the 158 polygons, placing
            Wexford/Maryvale at #1 (92 events). The remaining 237 events are tracked separately
            rather than silently dropped.
          </p>
        </ResponsiveItem>

        <ResponsiveItem className="panel p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="m-0 text-sm font-semibold text-[var(--text-primary)]">
              2. Road-Network Clipping &amp; Proximity Validation
            </h3>
            <span className="font-mono text-[11px] text-[var(--accent)]">
              ST_Intersection · ST_Length · ST_DWithin
            </span>
          </div>
          <pre className="code-block">
            <code>
              <span className="sql-cm">-- Compute exact road kilometres inside each polygon</span>
              {"\n"}
              <span className="sql-kw">WITH</span> road_exposure <span className="sql-kw">AS</span> (
              {"\n  "}
              <span className="sql-kw">SELECT</span> n.area_short_code,
              {"\n         "}
              <span className="sql-fn">SUM</span>(
              {"\n           "}
              <span className="sql-fn">ST_Length</span>(
              {"\n             "}
              <span className="sql-fn">ST_Intersection</span>(r.geom_2952, n.geom_2952)
              {"\n           "})
              {"\n         "}) / <span className="sql-num">1000.0</span> <span className="sql-kw">AS</span> road_km
              {"\n  "}
              <span className="sql-kw">FROM</span> toronto_neighbourhoods n
              {"\n  "}
              <span className="sql-kw">JOIN</span> toronto_road_network r
              {"\n    "}
              <span className="sql-kw">ON</span> <span className="sql-fn">ST_Intersects</span>(r.geom_2952, n.geom_2952)
              {"\n  "}
              <span className="sql-kw">GROUP BY</span> n.area_short_code
              {"\n"})
              {"\n"}
              <span className="sql-cm">-- Optional corridor buffer proximity check (25m)</span>
              {"\n"}
              <span className="sql-cm">-- ST_DWithin(c.geom_2952, corridor.geom_2952, 25.0)</span>
              {"\n"}
              <span className="sql-kw">SELECT</span> a.area_name, a.injury_events,
              {"\n       "}
              <span className="sql-fn">ROUND</span>((a.injury_events / e.road_km)::<span className="sql-kw">numeric</span>,{" "}
              <span className="sql-num">2</span>) <span className="sql-kw">AS</span> events_per_km
              {"\n"}
              <span className="sql-kw">FROM</span> neighbourhood_injury_counts a
              {"\n"}
              <span className="sql-kw">JOIN</span> road_exposure e <span className="sql-kw">USING</span> (area_short_code)
              {"\n"}
              <span className="sql-kw">ORDER BY</span> events_per_km <span className="sql-kw">DESC</span>;
            </code>
          </pre>
          <p className="m-0 text-xs leading-relaxed text-[var(--text-secondary)]">
            <strong className="text-[var(--text-primary)]">Result &amp; Interpretation:</strong>{" "}
            Reprojecting to metres via <code className="text-xs">ST_Transform</code> before{" "}
            <code className="text-xs">ST_Length</code> avoids latitude distortion. Under this
            denominator, Wexford/Maryvale moves from #1 (raw) to #40 across Toronto.
          </p>
        </ResponsiveItem>
      </ResponsiveGrid>
    </section>
  );
}
