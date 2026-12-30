export interface AnnualInjuryDatum {
  year: number;
  allEvents: number;
  injuryOrFatalEvents: number;
  injuryEvents: number;
  fatalEvents: number;
  unassignedEvents: number;
  pctFatalOfAll: number;
  pctFatalOfInjuryOrFatal: number;
}

export interface MonthlyTrendDatum {
  month: number;
  month_label: string;
  injury_or_fatal_events: number;
  injury_events: number;
  fatal_events: number;
}

export interface DayOfWeekTrendDatum {
  day_of_week: string;
  injury_or_fatal_events: number;
  injury_events: number;
  fatal_events: number;
}

export interface HourlyTrendDatum {
  hour: number;
  injury_or_fatal_events: number;
  injury_events: number;
  fatal_events: number;
}

export interface RoadSafetyTrends {
  annual: Array<{
    collision_year: number;
    all_pedestrian_events: number;
    injury_or_fatal_events: number;
    injury_events: number;
    fatal_events: number;
    unassigned_events: number;
    pct_fatal_of_all: number;
    pct_fatal_of_injury_or_fatal: number;
  }>;
  monthly: MonthlyTrendDatum[];
  day_of_week: DayOfWeekTrendDatum[];
  hourly: HourlyTrendDatum[];
}

export interface Top10ComparisonGroup {
  report_group: string;
  neighbourhoods: number;
  injury_events: number;
  mean_population: number;
  mean_pct_age_65_plus: number;
  mean_of_neighbourhood_median_income_2020: number;
}

export interface NotableRankShift {
  neighbourhood_id: string;
  neighbourhood_name: string;
  raw_injury_rank: number;
  rank_per_road_km: number;
  rank_per_ped_network_km: number;
  rank_per_1000_residents: number;
  shift_road_km: number;
  shift_ped_km: number;
  shift_per_1000_residents: number;
}

export interface QualityAuditSummary {
  severity_overlap: Array<{ is_injury: boolean; is_fatal: boolean; events: number }>;
  spatial_point_coverage_s1: Array<{ status: string; events: number }>;
  px_signal_proximity_25m_s4: {
    linked_features: number;
    missing_geometry: number;
    within_25_m: number;
    beyond_25_m: number;
  };
  traffic_volume_coverage_j2: {
    sampled_roads: number;
    total_observations: number;
    earliest_observation: string;
    latest_observation: string;
    note: string;
  };
  source_record_counts: Record<string, number>;
}

export type MetricKey = "raw" | "road_length" | "pedestrian_network" | "population" | "fatal";

export interface DenominatorLens {
  id: MetricKey;
  label: string;
  shortLabel: string;
  unit: string;
  formula: string;
  postgisOps: string[];
  interpretation: string;
  highlight: string;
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
  fatalCount: number;
  injuryOrFatalCount?: number;
  rawRank: number;
  injuryByYear?: Record<"2022" | "2023" | "2024" | "2025", number>;
  population?: number | null;
  pctAge0To14?: number | null;
  pctAge65Plus?: number | null;
  medianHouseholdIncome?: number | null;
  signalsInterior?: number | null;
  populationRatePer1k: number | null;
  populationRank: number | null;
  roadLengthKm?: number | null;
  roadLengthRatePerKm: number | null;
  roadLengthRank: number | null;
  pedestrianNetworkKm?: number | null;
  pedestrianNetworkRatePerKm: number | null;
  pedestrianNetworkRank: number | null;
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
  overview?: {
    analysis_crs: string;
    web_export_crs: string;
    caveats: string[];
  };
  trends?: RoadSafetyTrends;
  comparison?: {
    top10VsOther148: Top10ComparisonGroup[];
    notableRankShifts: NotableRankShift[];
  };
  qualityAudit?: QualityAuditSummary;
  neighbourhoods: NeighbourhoodMetricRecord[];
  geojson: GeoJsonFeatureCollection | null;
}

export const ROAD_SAFETY_REPO_URL =
  "https://github.com/Bradramnarinesingh/toronto-road-safety-analytics";

export const TORONTO_STUDY_CONSTANTS = {
  studyPeriod: "2022–2025",
  analysisCrs: "EPSG:26917",
  neighbourhoodCount: 158,
  allPedestrianEvents: 6020,
  injuryOrFatalEvents: 4416,
  citywideInjuryEvents: 4323,
  assignedInjuryEvents: 4086,
  unassignedDelta: 4323 - 4086,
  fatalEvents: 94,
  assignedFatalEvents: 89,
  severityOverlapEvents: 1,
  unassignedInjuryOrFatalEvents: 242,
  wexfordRawCount: 92,
  wexfordRawRank: 1,
  wexfordRoadLengthRank: 40,
  yongeBayRawRank: 6,
  yongeBayRoadLengthRate: 3.827,
  top10SharePct: 16.62,
} as const;

export const ANNUAL_INJURY_TREND: readonly AnnualInjuryDatum[] = [
  {
    year: 2022,
    allEvents: 1271,
    injuryOrFatalEvents: 942,
    injuryEvents: 922,
    fatalEvents: 21,
    unassignedEvents: 69,
    pctFatalOfAll: 1.65,
    pctFatalOfInjuryOrFatal: 2.23,
  },
  {
    year: 2023,
    allEvents: 1522,
    injuryOrFatalEvents: 1153,
    injuryEvents: 1124,
    fatalEvents: 29,
    unassignedEvents: 58,
    pctFatalOfAll: 1.91,
    pctFatalOfInjuryOrFatal: 2.52,
  },
  {
    year: 2024,
    allEvents: 1632,
    injuryOrFatalEvents: 1196,
    injuryEvents: 1173,
    fatalEvents: 23,
    unassignedEvents: 60,
    pctFatalOfAll: 1.41,
    pctFatalOfInjuryOrFatal: 1.92,
  },
  {
    year: 2025,
    allEvents: 1595,
    injuryOrFatalEvents: 1125,
    injuryEvents: 1104,
    fatalEvents: 21,
    unassignedEvents: 55,
    pctFatalOfAll: 1.32,
    pctFatalOfInjuryOrFatal: 1.87,
  },
] as const;

export function computeAnnualSum(series: readonly { injuryEvents: number }[]): number {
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
    population: "All pedestrian-involved collisions",
    count: 6020,
    scope: "Complete 2022–2025 Toronto Police Service pedestrian collision subset across all severities.",
    rule: "Denominator for fatal share of all pedestrian events (94 / 6,020 = 1.56%).",
  },
  {
    population: "Unique injury-or-fatal events",
    count: 4416,
    scope: "4,322 injury-only + 93 fatal-only + 1 event carrying both injury and fatal flags.",
    rule: "Reconciles overlap exactly (4,323 + 94 − 1 = 4,416) without double-counting.",
  },
  {
    population: "Citywide injury-flagged events",
    count: 4323,
    scope: "Annual totals: 922 (2022), 1,124 (2023), 1,173 (2024), and 1,104 (2025).",
    rule: "Authoritative numerator for the +19.74% 2022-to-2025 injury trend.",
  },
  {
    population: "Neighbourhood-linked injury events",
    count: 4086,
    scope: "Injury events linked to one of Toronto's 158 neighbourhoods via published HOOD_158 codes.",
    rule: "Excludes 237 unassigned (NSA) injury events (5.48%) with zero coordinates.",
  },
  {
    population: "Fatal collision events",
    count: 94,
    scope: "89 neighbourhood-linked fatal events plus 5 unassigned (NSA) events.",
    rule: "Reported separately from injury counts (2.13% of injury-or-fatal events).",
  },
];

export const DENOMINATOR_LENSES: readonly DenominatorLens[] = [
  {
    id: "raw",
    label: "Raw Injury Count",
    shortLabel: "Raw Count",
    unit: "injury events",
    formula: "COUNT(*) FILTER (WHERE is_injury) GROUP BY neighbourhood_id",
    postgisOps: ["HOOD_158 linkage", "EPSG:26917", "ST_Covers QA"],
    interpretation:
      "Total pedestrian injury volume per neighbourhood. Useful for operational sizing, though biased toward geographically large suburban districts with extensive arterial roads.",
    highlight:
      "Wexford/Maryvale ranks #1 citywide with 92 injury events (and 3 fatal events), followed by West Humber-Clairville (80).",
  },
  {
    id: "road_length",
    label: "Per Road km",
    shortLabel: "Per Road km",
    unit: "events / vehicular road km",
    formula: "injury_events / (SUM(ST_Length(ST_Intersection(n.geom, r.geom))) / 1000)",
    postgisOps: ["EPSG:26917", "GiST Index", "ST_Intersects", "ST_Intersection", "ST_Length"],
    interpretation:
      "Normalizes injury collisions by vehicular roadway kilometres clipped to each neighbourhood. Separates dense corridor concentration from sheer geographic size.",
    highlight:
      "Yonge-Bay Corridor rises from #6 raw to #1 (3.83/km), while Wexford/Maryvale drops from #1 to #40 (0.92/km) and West Humber-Clairville drops from #2 to #131.",
  },
  {
    id: "pedestrian_network",
    label: "Per Ped. Network km",
    shortLabel: "Per Ped. km",
    unit: "events / pedestrian-network km",
    formula: "injury_events / (SUM(ST_Length(ST_Intersection(n.geom, p.geom))) / 1000)",
    postgisOps: ["EPSG:26917", "ST_Intersects", "ST_Intersection", "ST_Length", "ST_DWithin"],
    interpretation:
      "Measures collision density relative to mapped sidewalk and pedestrian-network length, surfacing dense walking corridors and sidewalk coverage gaps.",
    highlight:
      "Yonge-Bay Corridor leads at 2.27/km (#1), followed closely by North Toronto at 2.10/km (#2); Wexford/Maryvale ranks #37 (0.76/km).",
  },
  {
    id: "population",
    label: "Per 1,000 Residents",
    shortLabel: "Per 1k Res.",
    unit: "events / 1,000 residents",
    formula: "1000.0 * injury_events / NULLIF(population, 0)",
    postgisOps: ["2021 Census Profile Join", "neighbourhood_id FK"],
    interpretation:
      "Scales injury events by 2021 Census resident population. Downtown employment districts with high daytime commuter inflow score highest because non-resident foot traffic is large.",
    highlight:
      "Yonge-Bay Corridor ranks #1 at 5.30 per 1,000 residents; Wexford/Maryvale ranks #5 (3.25 per 1,000).",
  },
  {
    id: "fatal",
    label: "Fatal Events",
    shortLabel: "Fatal",
    unit: "fatal events",
    formula: "COUNT(*) FILTER (WHERE is_fatal) GROUP BY neighbourhood_id",
    postgisOps: ["Generated severity flag", "Separate severity class"],
    interpretation:
      "Shows fatal pedestrian-involved collisions separately from injury counts (89 linked across neighbourhoods, plus 5 unassigned NSA events).",
    highlight:
      "Fatal events are sparse (0 to 3 per neighbourhood) and should not be naively summed with injury totals because 1 event carries both flags.",
  },
];

export const VERIFIED_NEIGHBOURHOOD_ANCHORS: readonly NeighbourhoodMetricRecord[] = [
  {
    id: "119",
    name: "Wexford/Maryvale",
    rawInjuryCount: 92,
    fatalCount: 3,
    injuryOrFatalCount: 95,
    rawRank: 1,
    population: 28345,
    populationRatePer1k: 3.246,
    populationRank: 5,
    roadLengthKm: 100.004,
    roadLengthRatePerKm: 0.92,
    roadLengthRank: 40,
    pedestrianNetworkKm: 121.566,
    pedestrianNetworkRatePerKm: 0.757,
    pedestrianNetworkRank: 37,
    verifiedStatus: "verified",
  },
];

export const ARCHITECTURE_STAGES = [
  {
    step: "01",
    title: "Source Datasets & Manifest",
    detail:
      "1,013,026 source records across 7 City of Toronto Open Data and Toronto Police Service datasets verified by SHA-256 checksums.",
  },
  {
    step: "02",
    title: "Normalized PostGIS Schema",
    detail:
      "8 normalized tables in EPSG:26917 (NAD83 / UTM Zone 17N) with strict geometry subtypes, foreign keys, and stored generated severity flags.",
  },
  {
    step: "03",
    title: "GiST & Partial Indexing",
    detail:
      "6 GiST spatial indexes and 7 B-tree/partial indexes accelerating ST_Covers, ST_Within, ST_Intersection, and 25 m ST_DWithin audits.",
  },
  {
    step: "04",
    title: "Automated QA Assertions",
    detail:
      "13 deterministic SQL and Python checks verifying event counts, severity overlap (4,323 + 94 − 1 = 4,416), geometry validity, and privacy offsets.",
  },
  {
    step: "05",
    title: "Simplified Web Exports",
    detail:
      "Douglas-Peucker polygon simplification compresses the 158-neighbourhood WGS84 GeoJSON by 85.7% (1.47 MB to 211 KB) for instant static rendering.",
  },
] as const;

export function getMetricValue(record: NeighbourhoodMetricRecord, metric: MetricKey): number | null {
  switch (metric) {
    case "raw":
      return record.rawInjuryCount;
    case "road_length":
      return record.roadLengthRatePerKm;
    case "pedestrian_network":
      return record.pedestrianNetworkRatePerKm;
    case "population":
      return record.populationRatePer1k;
    case "fatal":
      return record.fatalCount;
  }
}

export function getMetricRank(record: NeighbourhoodMetricRecord, metric: MetricKey): number | null {
  switch (metric) {
    case "raw":
      return record.rawRank;
    case "road_length":
      return record.roadLengthRank;
    case "pedestrian_network":
      return record.pedestrianNetworkRank;
    case "population":
      return record.populationRank;
    case "fatal":
      return null;
  }
}

// Midnight-blue to luminous cyan/indigo ramp harmonised with #050814 palette
export const CHOROPLETH_RAMP = [
  "#0e1830",
  "#16284d",
  "#1f3d70",
  "#2c5a99",
  "#4382c4",
  "#78b4f0",
] as const;

export interface ChoroplethBin {
  color: string;
  min: number;
  max: number;
}

export function computeChoroplethBins(
  values: readonly number[],
  steps = CHOROPLETH_RAMP.length
): ChoroplethBin[] {
  const valid = values.filter((v) => Number.isFinite(v)).sort((a, b) => a - b);
  if (valid.length === 0) return [];
  const min = valid[0];
  const max = valid[valid.length - 1];
  if (max <= min) {
    return [{ color: CHOROPLETH_RAMP[Math.min(2, steps - 1)], min, max }];
  }

  // For discrete small integer ranges like fatal counts (0..3), use exact integer bins
  const unique = Array.from(new Set(valid));
  if (unique.length <= steps) {
    return unique.map((u, idx) => ({
      color:
        CHOROPLETH_RAMP[
          Math.round((idx / Math.max(1, unique.length - 1)) * (CHOROPLETH_RAMP.length - 1))
        ] ?? CHOROPLETH_RAMP[CHOROPLETH_RAMP.length - 1],
      min: u,
      max: u,
    }));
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
    return "#0d1324";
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
      props.neighbourhood_id ?? props.area_short_code ?? props.AREA_SHORT_CODE ?? props.id ?? index
    );
    const name = String(
      props.neighbourhood_name ??
        props.area_name ??
        props.AREA_NAME ??
        props.name ??
        `Neighbourhood ${id}`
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
