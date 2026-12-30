export interface AnnualInjuryDatum {
  year: number;
  injuryEvents: number;
}

export type MetricKey = "raw" | "population" | "road_length" | "pedestrian_network";

export interface DenominatorLens {
  id: MetricKey;
  label: string;
  shortLabel: string;
  unit: string;
  formula: string;
  postgisOps: string[];
  interpretation: string;
  wexfordHighlight: string;
}

export interface ReconciliationRow {
  population: string;
  count: number;
  scope: string;
  rule: string;
}

export interface NeighbourhoodMetricRecord {
  id: string;
  name: string;
  rawInjuryCount: number;
  fatalCount?: number | null;
  rawRank: number;
  population?: number | null;
  populationRatePer10k: number | null;
  populationRank?: number | null;
  roadLengthKm?: number | null;
  roadLengthRatePerKm: number | null;
  roadLengthRank: number | null;
  pedestrianNetworkKm?: number | null;
  pedestrianNetworkRatePerKm: number | null;
  pedestrianNetworkRank?: number | null;
  verifiedStatus: "verified" | "synced_from_repo";
}

export interface GeoJsonGeometry {
  type: "Polygon" | "MultiPolygon";
  coordinates: number[][][] | number[][][][];
}

export interface GeoJsonFeature {
  type: "Feature";
  properties: Record<string, unknown>;
  geometry: GeoJsonGeometry;
}

export interface GeoJsonFeatureCollection {
  type: "FeatureCollection";
  features: GeoJsonFeature[];
}

export interface RoadSafetyBundle {
  sourceRepo: string;
  syncedAt: string | null;
  neighbourhoods: NeighbourhoodMetricRecord[];
  geojson: GeoJsonFeatureCollection | null;
}

export const ROAD_SAFETY_REPO_URL =
  "https://github.com/Bradramnarinesingh/toronto-road-safety-analytics";

export const TORONTO_STUDY_CONSTANTS = {
  studyPeriod: "2022–2025",
  neighbourhoodCount: 158,
  citywideInjuryEvents: 4323,
  assignedInjuryEvents: 4086,
  unassignedDelta: 4323 - 4086,
  fatalEvents: 94,
  wexfordRawCount: 92,
  wexfordRawRank: 1,
  wexfordRoadLengthRank: 40,
  alternateDenominators: [4416, 6020] as const,
} as const;

export const ANNUAL_INJURY_TREND: readonly AnnualInjuryDatum[] = [
  { year: 2022, injuryEvents: 922 },
  { year: 2023, injuryEvents: 1124 },
  { year: 2024, injuryEvents: 1173 },
  { year: 2025, injuryEvents: 1104 },
] as const;

export function computeAnnualSum(series: readonly AnnualInjuryDatum[]): number {
  return series.reduce((sum, item) => sum + item.injuryEvents, 0);
}

export function computePercentChange(startValue: number, endValue: number): number {
  if (startValue <= 0) {
    throw new Error("startValue must be greater than zero");
  }
  return Number((((endValue - startValue) / startValue) * 100).toFixed(2));
}

export function computeUnassignedShare(citywide: number, assigned: number): number {
  if (citywide <= 0 || assigned < 0 || assigned > citywide) {
    throw new Error("Invalid reconciliation totals");
  }
  return Number((((citywide - assigned) / citywide) * 100).toFixed(2));
}

export const VERIFIED_2022_TO_2025_PCT_CHANGE = computePercentChange(
  ANNUAL_INJURY_TREND[0].injuryEvents,
  ANNUAL_INJURY_TREND[ANNUAL_INJURY_TREND.length - 1].injuryEvents
);

export const RECONCILIATION_ROWS: readonly ReconciliationRow[] = [
  {
    population: "Citywide pedestrian injury events (2022–2025)",
    count: 4323,
    scope: "All verified pedestrian injury collision events across Toronto (922 + 1,124 + 1,173 + 1,104).",
    rule: "Authoritative citywide numerator for temporal trend calculations (+19.74% from 2022 to 2025).",
  },
  {
    population: "Neighbourhood-assigned injury events",
    count: 4086,
    scope: "Subset of citywide injury events matched cleanly inside one of the 158 Toronto neighbourhood polygons via spatial containment.",
    rule: "Excludes 237 events (5.48%) occurring along polygon boundaries, expressway interfaces, or missing/unassigned coordinates.",
  },
  {
    population: "Fatal pedestrian collision events",
    count: 94,
    scope: "Distinct severity classification across the 2022–2025 study period.",
    rule: "Reported separately and never naively summed with injury counts without event-level deduplication.",
  },
  {
    population: "Alternate coursework denominator A",
    count: 4416,
    scope: "Present in archived coursework result exports under a broader event filter (e.g., combined severity or alternate date window).",
    rule: "Never mixed with the 4,323 injury population or used as a silent denominator for injury percentages.",
  },
  {
    population: "Alternate coursework denominator B",
    count: 6020,
    scope: "Present in archived subquestion exports reflecting a wider collision/person-level extraction scope.",
    rule: "Kept strictly isolated from injury-event percentages to prevent denominator drift.",
  },
];

export const DENOMINATOR_LENSES: readonly DenominatorLens[] = [
  {
    id: "raw",
    label: "Raw Injury Counts",
    shortLabel: "Raw Count",
    unit: "events (2022–2025)",
    formula: "COUNT(DISTINCT event_id) WHERE ST_Covers(neighbourhood.geom, event.geom)",
    postgisOps: ["ST_Covers", "ST_Transform", "GiST Index"],
    interpretation:
      "Measures total pedestrian injury volume per neighbourhood. Useful for operational resource sizing, but strongly biased toward geographically large neighbourhoods with high arterial road mileage.",
    wexfordHighlight:
      "Wexford/Maryvale ranks #1 citywide with 92 assigned injury events under raw counts.",
  },
  {
    id: "population",
    label: "Population-Adjusted Rate",
    shortLabel: "Per 10k Pop.",
    unit: "events per 10,000 residents",
    formula: "(assigned_injury_events / census_population) * 10000",
    postgisOps: ["ST_Covers", "Relational Join (area_short_code)"],
    interpretation:
      "Adjusts for residential population size. Highlights commercial and commuter-heavy downtown districts where daytime foot traffic far exceeds resident population.",
    wexfordHighlight:
      "Shifts ranking away from large residential suburbs toward high-inflow commercial districts.",
  },
  {
    id: "road_length",
    label: "Road-Length-Adjusted Rate",
    shortLabel: "Per Road km",
    unit: "events per km of roadway",
    formula: "assigned_injury_events / (SUM(ST_Length(ST_Intersection(road.geom, n.geom))) / 1000)",
    postgisOps: ["ST_Transform (metric SRID)", "ST_Intersects", "ST_Intersection", "ST_Length"],
    interpretation:
      "Normalizes collisions by total roadway kilometres clipped to each neighbourhood polygon. Separates truly dense corridor hazard from sheer neighbourhood footprint.",
    wexfordHighlight:
      "Wexford/Maryvale drops from #1 (raw) to #40 once normalized by total road network length.",
  },
  {
    id: "pedestrian_network",
    label: "Pedestrian-Network-Adjusted Rate",
    shortLabel: "Per Ped. km",
    unit: "events per km of pedestrian network",
    formula: "assigned_injury_events / (SUM(ST_Length(ST_Intersection(ped.geom, n.geom))) / 1000)",
    postgisOps: ["ST_Transform (metric SRID)", "ST_Intersection", "ST_Length", "ST_DWithin"],
    interpretation:
      "Evaluates collision concentration relative to sidewalk and pedestrian-accessible network length, surfacing areas where walking infrastructure is scarce relative to collision exposure.",
    wexfordHighlight:
      "Captures sidewalk coverage gaps that roadway-only denominators overlook.",
  },
];

export const VERIFIED_NEIGHBOURHOOD_ANCHORS: readonly NeighbourhoodMetricRecord[] = [
  {
    id: "119",
    name: "Wexford/Maryvale",
    rawInjuryCount: 92,
    fatalCount: null,
    rawRank: 1,
    population: null,
    populationRatePer10k: null,
    populationRank: null,
    roadLengthKm: null,
    roadLengthRatePerKm: null,
    roadLengthRank: 40,
    pedestrianNetworkKm: null,
    pedestrianNetworkRatePerKm: null,
    pedestrianNetworkRank: null,
    verifiedStatus: "verified",
  },
];

export const ARCHITECTURE_STAGES = [
  {
    step: "01",
    title: "Source Open Data",
    detail: "Toronto Police Service collision records (2022–2025) + City of Toronto 158 Neighbourhood polygons, road centreline network, and census attributes.",
  },
  {
    step: "02",
    title: "Dedicated Database Repository",
    detail: "SQL schema, spatial ETL, and processed exports maintained in Bradramnarinesingh/toronto-road-safety-analytics under data/processed/{json,csv,geojson}.",
  },
  {
    step: "03",
    title: "SRID Transformation & GiST Indexing",
    detail: "Reproject WGS84 (EPSG:4326) geometries into a metric projected CRS (NAD83 / MTM Zone 10, EPSG:2952) with GiST indexes for fast spatial predicates.",
  },
  {
    step: "04",
    title: "PostGIS Spatial Joins & Clipping",
    detail: "Point-in-polygon assignment via ST_Covers / ST_Intersects, proximity validation via ST_DWithin, and exact corridor length calculation via ST_Intersection + ST_Length.",
  },
  {
    step: "05",
    title: "Reconciliation & Validation",
    detail: "Assert annual totals sum to 4,323, isolate 237 unassigned boundary events (4,086 assigned), separate 94 fatal events, and block mixed denominators (4,416 / 6,020).",
  },
  {
    step: "06",
    title: "Sanitized Static Frontend Consumption",
    detail: "Validated static JSON & GeoJSON bundles power the interactive Next.js choropleth, rankings, and comparisons with zero live academic database dependency.",
  },
] as const;

export function getMetricValue(record: NeighbourhoodMetricRecord, metric: MetricKey): number | null {
  switch (metric) {
    case "raw":
      return record.rawInjuryCount;
    case "population":
      return record.populationRatePer10k;
    case "road_length":
      return record.roadLengthRatePerKm;
    case "pedestrian_network":
      return record.pedestrianNetworkRatePerKm;
  }
}

export const CHOROPLETH_RAMP = [
  "#14232c",
  "#1c3b49",
  "#26596c",
  "#347c94",
  "#47a0ba",
  "#68c8de",
] as const;

export interface ChoroplethBin {
  color: string;
  min: number;
  max: number;
}

export function computeChoroplethBins(values: readonly number[], steps = CHOROPLETH_RAMP.length): ChoroplethBin[] {
  const valid = values.filter((v) => Number.isFinite(v)).sort((a, b) => a - b);
  if (valid.length === 0) return [];
  const min = valid[0];
  const max = valid[valid.length - 1];
  if (max <= min) {
    return [{ color: CHOROPLETH_RAMP[Math.min(2, steps - 1)], min, max }];
  }
  const bins: ChoroplethBin[] = [];
  for (let i = 0; i < steps; i += 1) {
    const qStart = valid[Math.floor((i / steps) * (valid.length - 1))];
    const qEnd = valid[Math.floor(((i + 1) / steps) * (valid.length - 1))];
    bins.push({
      color: CHOROPLETH_RAMP[i] ?? CHOROPLETH_RAMP[CHOROPLETH_RAMP.length - 1],
      min: Number(qStart.toFixed(2)),
      max: Number(qEnd.toFixed(2)),
    });
  }
  return bins;
}

export function getChoroplethColor(value: number | null, bins: readonly ChoroplethBin[]): string {
  if (value === null || !Number.isFinite(value) || bins.length === 0) {
    return "#161b23";
  }
  for (let i = 0; i < bins.length; i += 1) {
    if (value <= bins[i].max || i === bins.length - 1) {
      return bins[i].color;
    }
  }
  return bins[bins.length - 1].color;
}

export interface ProjectedFeaturePath {
  id: string;
  name: string;
  d: string;
}

function collectCoords(geometry: GeoJsonGeometry): Array<[number, number]> {
  const out: Array<[number, number]> = [];
  if (geometry.type === "Polygon") {
    const rings = geometry.coordinates as number[][][];
    for (const ring of rings) {
      for (const pt of ring) {
        if (pt.length >= 2) out.push([pt[0], pt[1]]);
      }
    }
  } else if (geometry.type === "MultiPolygon") {
    const polys = geometry.coordinates as number[][][][];
    for (const poly of polys) {
      for (const ring of poly) {
        for (const pt of ring) {
          if (pt.length >= 2) out.push([pt[0], pt[1]]);
        }
      }
    }
  }
  return out;
}

/**
 * Projects WGS84 GeoJSON polygons onto an SVG viewport using cosine latitude
 * correction so Toronto's east-west / north-south geometry stays proportionally accurate.
 */
export function projectGeoJsonToSvgPaths(
  fc: GeoJsonFeatureCollection,
  width = 760,
  height = 460,
  padding = 18
): ProjectedFeaturePath[] {
  let minLon = Infinity;
  let maxLon = -Infinity;
  let minLat = Infinity;
  let maxLat = -Infinity;

  for (const feature of fc.features) {
    for (const [lon, lat] of collectCoords(feature.geometry)) {
      if (lon < minLon) minLon = lon;
      if (lon > maxLon) maxLon = lon;
      if (lat < minLat) minLat = lat;
      if (lat > maxLat) maxLat = lat;
    }
  }

  if (!Number.isFinite(minLon) || maxLon <= minLon || maxLat <= minLat) {
    return [];
  }

  const midLatRad = (((minLat + maxLat) / 2) * Math.PI) / 180;
  const cosLat = Math.cos(midLatRad);
  const spanX = (maxLon - minLon) * cosLat;
  const spanY = maxLat - minLat;

  const usableW = width - padding * 2;
  const usableH = height - padding * 2;
  const scale = Math.min(usableW / spanX, usableH / spanY);
  const offsetX = padding + (usableW - spanX * scale) / 2;
  const offsetY = padding + (usableH - spanY * scale) / 2;

  const project = (lon: number, lat: number): string => {
    const x = offsetX + (lon - minLon) * cosLat * scale;
    const y = offsetY + (maxLat - lat) * scale;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  };

  const ringToPath = (ring: number[][]): string => {
    if (ring.length === 0) return "";
    return (
      ring
        .map((pt, idx) => `${idx === 0 ? "M" : "L"}${project(pt[0], pt[1])}`)
        .join(" ") + " Z"
    );
  };

  return fc.features.map((feature, index) => {
    const props = feature.properties ?? {};
    const id = String(
      props.area_short_code ?? props.AREA_SHORT_CODE ?? props.neighbourhood_id ?? props.id ?? index
    );
    const name = String(
      props.area_name ?? props.AREA_NAME ?? props.neighbourhood_name ?? props.name ?? `Neighbourhood ${id}`
    );

    let d = "";
    if (feature.geometry.type === "Polygon") {
      d = (feature.geometry.coordinates as number[][][]).map(ringToPath).join(" ");
    } else if (feature.geometry.type === "MultiPolygon") {
      d = (feature.geometry.coordinates as number[][][][])
        .flatMap((poly) => poly.map(ringToPath))
        .join(" ");
    }

    return { id, name, d };
  });
}
