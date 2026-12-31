#!/usr/bin/env node
/**
 * Syncs validated processed outputs from Bradramnarinesingh/toronto-road-safety-analytics
 * (`data/processed/json/` and `data/processed/geojson/`)
 * into a sanitized static frontend bundle at `public/data/toronto-road-safety/bundle.json`.
 *
 * Usage:
 *   node scripts/sync-road-safety-data.mjs --source /path/to/toronto-road-safety-analytics
 */

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

const SENSITIVE_FRAGMENTS = [
  "password",
  "secret",
  "token",
  "supabase",
  "connection",
  "student",
  "utorid",
  "email",
  "phone",
];

function stripSensitive(obj) {
  if (Array.isArray(obj)) return obj.map(stripSensitive);
  if (obj && typeof obj === "object") {
    const clean = {};
    for (const [k, v] of Object.entries(obj)) {
      if (SENSITIVE_FRAGMENTS.some((frag) => k.toLowerCase().includes(frag))) continue;
      clean[k] = stripSensitive(v);
    }
    return clean;
  }
  return obj;
}

function roundCoords(coords, decimals = 4) {
  if (!Array.isArray(coords)) return coords;
  if (typeof coords[0] === "number") {
    return coords.map((n) => Number(n.toFixed(decimals)));
  }
  return coords.map((c) => roundCoords(c, decimals));
}

function readJson(filePath) {
  if (!existsSync(filePath)) {
    throw new Error(`Missing required export: ${filePath}`);
  }
  return stripSensitive(JSON.parse(readFileSync(filePath, "utf8")));
}

function parseArgs() {
  const args = process.argv.slice(2);
  const idx = args.indexOf("--source");
  if (idx !== -1 && args[idx + 1]) {
    return resolve(args[idx + 1]);
  }
  return resolve(process.cwd(), "..", "toronto-road-safety-analytics");
}

function main() {
  const sourceDir = parseArgs();
  const processedDir = join(sourceDir, "data", "processed");
  if (!existsSync(processedDir)) {
    console.error(
      `[sync-road-safety] Could not locate ${processedDir}.\n` +
        `Clone https://github.com/Bradramnarinesingh/toronto-road-safety-analytics locally and pass --source <path>.`
    );
    process.exit(1);
  }

  const jsonDir = join(processedDir, "json");
  const geoPath = join(processedDir, "geojson", "toronto_neighbourhoods.geojson");

  const overview = readJson(join(jsonDir, "overview.json"));
  const trends = readJson(join(jsonDir, "trends.json"));
  const rawNeighbourhoods = readJson(join(jsonDir, "neighbourhoods.json"));
  const comparison = readJson(join(jsonDir, "comparison.json"));
  const qualityAudit = readJson(join(jsonDir, "quality_audit.json"));
  const rawGeo = readJson(geoPath);

  if (!Array.isArray(rawNeighbourhoods) || rawNeighbourhoods.length !== 158) {
    throw new Error(`Expected 158 neighbourhoods, found ${rawNeighbourhoods?.length ?? 0}`);
  }
  if (rawGeo?.type !== "FeatureCollection" || rawGeo.features?.length !== 158) {
    throw new Error(`Expected 158 GeoJSON features, found ${rawGeo?.features?.length ?? 0}`);
  }

  const neighbourhoods = rawNeighbourhoods.map((r) => ({
    id: String(r.neighbourhood_id ?? r.area_short_code ?? r.id ?? ""),
    name: String(r.neighbourhood_name ?? r.area_name ?? r.name ?? ""),
    rawInjuryCount: Number(r.injury_events ?? 0),
    fatalCount: Number(r.fatal_events ?? 0),
    injuryOrFatalCount: Number(r.injury_or_fatal_events ?? 0),
    rawRank: Number(r.raw_injury_rank ?? 0),
    injuryByYear: {
      "2022": Number(r.injury_by_year?.["2022"] ?? 0),
      "2023": Number(r.injury_by_year?.["2023"] ?? 0),
      "2024": Number(r.injury_by_year?.["2024"] ?? 0),
      "2025": Number(r.injury_by_year?.["2025"] ?? 0),
    },
    population: r.population != null ? Number(r.population) : null,
    pctAge0To14: r.pct_age_0_14 != null ? Number(r.pct_age_0_14) : null,
    pctAge65Plus: r.pct_age_65_plus != null ? Number(r.pct_age_65_plus) : null,
    medianHouseholdIncome:
      r.median_household_income != null ? Number(r.median_household_income) : null,
    signalsInterior: r.signals_interior != null ? Number(r.signals_interior) : null,
    populationRatePer1k:
      r.injury_events_per_1000_residents != null
        ? Number(r.injury_events_per_1000_residents)
        : null,
    populationRank:
      r.rank_per_1000_residents != null ? Number(r.rank_per_1000_residents) : null,
    roadLengthKm: r.road_km != null ? Number(r.road_km) : null,
    roadLengthRatePerKm:
      r.injury_events_per_road_km != null ? Number(r.injury_events_per_road_km) : null,
    roadLengthRank: r.rank_per_road_km != null ? Number(r.rank_per_road_km) : null,
    pedestrianNetworkKm:
      r.pedestrian_network_km != null ? Number(r.pedestrian_network_km) : null,
    pedestrianNetworkRatePerKm:
      r.injury_events_per_ped_network_km != null
        ? Number(r.injury_events_per_ped_network_km)
        : null,
    pedestrianNetworkRank:
      r.rank_per_ped_network_km != null ? Number(r.rank_per_ped_network_km) : null,
    verifiedStatus: "synced_from_repo",
  }));

  // Keep lightweight properties in GeoJSON (full metrics live once in `neighbourhoods`)
  const geojson = {
    type: "FeatureCollection",
    features: rawGeo.features.map((feat) => ({
      type: "Feature",
      properties: {
        neighbourhood_id: String(feat.properties?.neighbourhood_id ?? feat.id ?? ""),
        neighbourhood_name: String(feat.properties?.neighbourhood_name ?? ""),
      },
      geometry: {
        type: feat.geometry.type,
        coordinates: roundCoords(feat.geometry.coordinates, 4),
      },
    })),
  };

  // Validate key invariants against source overview
  const linkedInjurySum = neighbourhoods.reduce((acc, n) => acc + n.rawInjuryCount, 0);
  const linkedFatalSum = neighbourhoods.reduce((acc, n) => acc + (n.fatalCount ?? 0), 0);
  if (linkedInjurySum !== overview.kpis.linked_injury_events) {
    throw new Error(
      `Injury sum mismatch: ${linkedInjurySum} !== ${overview.kpis.linked_injury_events}`
    );
  }
  if (linkedFatalSum !== overview.kpis.linked_fatal_events) {
    throw new Error(
      `Fatal sum mismatch: ${linkedFatalSum} !== ${overview.kpis.linked_fatal_events}`
    );
  }

  const outDir = resolve(process.cwd(), "public", "data", "toronto-road-safety");
  mkdirSync(outDir, { recursive: true });
  const bundlePath = join(outDir, "bundle.json");
  const bundle = {
    sourceRepo: "https://github.com/Bradramnarinesingh/toronto-road-safety-analytics",
    syncedAt: new Date().toISOString(),
    overview,
    trends,
    comparison: {
      top10VsOther148: comparison.top_10_vs_other_148 ?? [],
      notableRankShifts: comparison.notable_rank_shifts ?? [],
    },
    qualityAudit,
    neighbourhoods,
    geojson,
  };

  const jsonOut = JSON.stringify(bundle) + "\n";
  writeFileSync(bundlePath, jsonOut, "utf8");
  console.log(
    `[sync-road-safety] Synced ${neighbourhoods.length} neighbourhoods, ${geojson.features.length} GeoJSON features, ` +
      `trends, comparison & QA audit (${(jsonOut.length / 1024).toFixed(1)} KB) -> ${bundlePath}`
  );
}

main();
