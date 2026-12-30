export interface AnnualInjuryDatum {
  year: number;
  injuryEvents: number;
}

export interface DenominatorLens {
  id: "raw" | "population" | "road_length" | "pedestrian_network";
  label: string;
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

export interface NeighbourhoodMetric {
  id: string;
  name: string;
  rawInjuryCount: number;
  rawRank: number;
  roadLengthRank: number | null;
  populationRatePer10k: number | null;
  roadLengthRatePerKm: number | null;
  pedestrianNetworkRatePerKm: number | null;
  verifiedStatus: "verified" | "awaiting_ggr381_export";
}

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
    unit: "events per km of pedestrian network",
    formula: "assigned_injury_events / (SUM(ST_Length(ST_Intersection(ped.geom, n.geom))) / 1000)",
    postgisOps: ["ST_Transform (metric SRID)", "ST_Intersection", "ST_Length", "ST_DWithin"],
    interpretation:
      "Evaluates collision concentration relative to sidewalk and pedestrian-accessible network length, surfacing areas where walking infrastructure is scarce relative to collision exposure.",
    wexfordHighlight:
      "Captures sidewalk coverage gaps that roadway-only denominators overlook.",
  },
];

/**
 * Only verified anchor records are populated here until approved sanitized exports
 * from `GGR381 Group Project` are processed via `toronto-collision-analytics/scripts/preprocess.py`.
 * Per-neighbourhood metrics for the remaining 157 neighbourhoods are intentionally NOT fabricated.
 */
export const VERIFIED_NEIGHBOURHOOD_ANCHORS: readonly NeighbourhoodMetric[] = [
  {
    id: "119",
    name: "Wexford/Maryvale",
    rawInjuryCount: 92,
    rawRank: 1,
    roadLengthRank: 40,
    populationRatePer10k: null,
    roadLengthRatePerKm: null,
    pedestrianNetworkRatePerKm: null,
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
    title: "Raw Ingestion & Schema Design",
    detail: "Normalized PostgreSQL tables separating raw collision events, severity flags, neighbourhood lookup keys, and spatial geometry columns.",
  },
  {
    step: "03",
    title: "SRID Transformation & GiST Indexing",
    detail: "Reproject WGS84 (EPSG:4326) geometries into a metric projected CRS (e.g., NAD83 / MTM Zone 10, EPSG:2952) with GiST indexes for fast spatial predicates.",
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
    title: "Sanitized Static JSON / GeoJSON",
    detail: "Reproducible preprocessing script strips any credentials/PII and outputs static validated bundles consumed by the Next.js frontend with zero live DB exposure.",
  },
] as const;
