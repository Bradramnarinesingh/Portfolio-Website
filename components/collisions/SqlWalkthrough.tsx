export function SqlWalkthrough() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 pt-4">
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <h3 className="m-0 text-sm font-semibold text-[var(--text-primary)]">
            Road-Network Clipping (EPSG:26917)
          </h3>
          <span className="font-mono text-[11px] text-[var(--text-muted)]">
            ST_Intersects · ST_Intersection · ST_Length
          </span>
        </div>
        <pre className="code-block">
          <code>
            <span className="sql-cm">-- Vehicular road kilometres clipped to each polygon</span>
            {"\n"}
            <span className="sql-kw">SELECT</span> n.neighbourhood_id,
            {"\n       "}
            <span className="sql-fn">SUM</span>(
            <span className="sql-fn">ST_Length</span>(
            <span className="sql-fn">ST_Intersection</span>(n.geom, r.geom))
            {"\n       "}) <span className="sql-kw">FILTER</span> (<span className="sql-kw">WHERE</span> fc.is_vehicular_road)
            {"\n       "}::<span className="sql-kw">numeric</span> / <span className="sql-num">1000.0</span>{" "}
            <span className="sql-kw">AS</span> road_km
            {"\n"}
            <span className="sql-kw">FROM</span> core.neighbourhoods n
            {"\n"}
            <span className="sql-kw">INNER JOIN</span> core.centreline r
            {"\n  "}
            <span className="sql-kw">ON</span> <span className="sql-fn">ST_Intersects</span>(n.geom, r.geom)
            {"\n"}
            <span className="sql-kw">INNER JOIN</span> core.road_feature_classes fc
            {"\n  "}
            <span className="sql-kw">ON</span> fc.feature_code = r.feature_code
            {"\n"}
            <span className="sql-kw">GROUP BY</span> n.neighbourhood_id;
          </code>
        </pre>
      </div>

      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <h3 className="m-0 text-sm font-semibold text-[var(--text-primary)]">
            Severity Reconciliation &amp; Annual Summary
          </h3>
          <span className="font-mono text-[11px] text-[var(--text-muted)]">
            analytics.v_annual_summary
          </span>
        </div>
        <pre className="code-block">
          <code>
            <span className="sql-cm">-- Keep all-severity, injury, fatal &amp; NSA counts distinct</span>
            {"\n"}
            <span className="sql-kw">SELECT</span> collision_year,
            {"\n       "}
            <span className="sql-fn">COUNT</span>(*) <span className="sql-kw">AS</span> all_events,
            {"\n       "}
            <span className="sql-fn">COUNT</span>(*) <span className="sql-kw">FILTER</span> (
            <span className="sql-kw">WHERE</span> is_injury_or_fatal) <span className="sql-kw">AS</span> inj_or_fatal,
            {"\n       "}
            <span className="sql-fn">COUNT</span>(*) <span className="sql-kw">FILTER</span> (
            <span className="sql-kw">WHERE</span> is_injury) <span className="sql-kw">AS</span> injury_events,
            {"\n       "}
            <span className="sql-fn">COUNT</span>(*) <span className="sql-kw">FILTER</span> (
            <span className="sql-kw">WHERE</span> is_fatal) <span className="sql-kw">AS</span> fatal_events,
            {"\n       "}
            <span className="sql-fn">COUNT</span>(*) <span className="sql-kw">FILTER</span> (
            {"\n         "}
            <span className="sql-kw">WHERE</span> is_injury_or_fatal
            {"\n           "}
            <span className="sql-kw">AND</span> neighbourhood_id <span className="sql-kw">IS NULL</span>
            {"\n       "}) <span className="sql-kw">AS</span> unassigned_nsa
            {"\n"}
            <span className="sql-kw">FROM</span> core.traffic_collisions
            {"\n"}
            <span className="sql-kw">GROUP BY</span> collision_year
            {"\n"}
            <span className="sql-kw">ORDER BY</span> collision_year;
          </code>
        </pre>
      </div>
    </div>
  );
}
