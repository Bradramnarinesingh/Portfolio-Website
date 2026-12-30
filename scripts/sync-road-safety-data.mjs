#!/usr/bin/env node
/**
 * Syncs validated processed outputs from Bradramnarinesingh/toronto-road-safety-analytics
 * (`data/processed/json/`, `data/processed/csv/`, `data/processed/geojson/`)
 * into sanitized static frontend assets under `public/data/toronto-road-safety/bundle.json`.
 *
 * Usage:
 *   node scripts/sync-road-safety-data.mjs --source /path/to/toronto-road-safety-analytics
 */

import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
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

  const geoDir = join(processedDir, "geojson");
  const jsonDir = join(processedDir, "json");

  let geojson = null;
  if (existsSync(geoDir)) {
    const geoFiles = readdirSync(geoDir).filter((f) => f.endsWith(".geojson") || f.endsWith(".json"));
    if (geoFiles.length > 0) {
      const rawGeo = JSON.parse(readFileSync(join(geoDir, geoFiles[0]), "utf8"));
      if (rawGeo?.type === "FeatureCollection" && Array.isArray(rawGeo.features)) {
        geojson = {
          type: "FeatureCollection",
          features: rawGeo.features.map((feat) => ({
            type: "Feature",
            properties: stripSensitive(feat.properties ?? {}),
            geometry: {
              type: feat.geometry.type,
              coordinates: roundCoords(feat.geometry.coordinates, 4),
            },
          })),
        };
      }
    }
  }

  const neighbourhoods = [];
  if (existsSync(jsonDir)) {
    const jsonFiles = readdirSync(jsonDir).filter((f) => f.endsWith(".json"));
    for (const file of jsonFiles) {
      const parsed = JSON.parse(readFileSync(join(jsonDir, file), "utf8"));
      const rows = Array.isArray(parsed) ? parsed : Array.isArray(parsed?.neighbourhoods) ? parsed.neighbourhoods : [];
      if (rows.length >= 150) {
        for (const r of rows) {
          const safe = stripSensitive(r);
          neighbourhoods.push({
            id: String(safe.area_short_code ?? safe.neighbourhood_id ?? safe.id ?? ""),
            name: String(safe.area_name ?? safe.neighbourhood_name ?? safe.name ?? ""),
            rawInjuryCount: Number(safe.injury_events ?? safe.raw_injury_count ?? safe.rawInjuryCount ?? 0),
            fatalCount: safe.fatal_events != null ? Number(safe.fatal_events) : null,
            rawRank: Number(safe.raw_rank ?? safe.rawRank ?? 0),
            population: safe.population != null ? Number(safe.population) : null,
            populationRatePer10k:
              safe.population_rate_per_10k != null ? Number(safe.population_rate_per_10k) : null,
            populationRank: safe.population_rank != null ? Number(safe.population_rank) : null,
            roadLengthKm: safe.road_length_km != null ? Number(safe.road_length_km) : null,
            roadLengthRatePerKm:
              safe.road_length_rate_per_km != null ? Number(safe.road_length_rate_per_km) : null,
            roadLengthRank: safe.road_length_rank != null ? Number(safe.road_length_rank) : null,
            pedestrianNetworkKm:
              safe.pedestrian_network_km != null ? Number(safe.pedestrian_network_km) : null,
            pedestrianNetworkRatePerKm:
              safe.pedestrian_network_rate_per_km != null
                ? Number(safe.pedestrian_network_rate_per_km)
                : null,
            pedestrianNetworkRank:
              safe.pedestrian_network_rank != null ? Number(safe.pedestrian_network_rank) : null,
            verifiedStatus: "synced_from_repo",
          });
        }
        break;
      }
    }
  }

  const outDir = resolve(process.cwd(), "public", "data", "toronto-road-safety");
  mkdirSync(outDir, { recursive: true });
  const bundlePath = join(outDir, "bundle.json");
  const bundle = {
    sourceRepo: "https://github.com/Bradramnarinesingh/toronto-road-safety-analytics",
    syncedAt: new Date().toISOString(),
    neighbourhoods,
    geojson,
  };
  writeFileSync(bundlePath, JSON.stringify(bundle) + "\n", "utf8");
  console.log(
    `[sync-road-safety] Wrote ${neighbourhoods.length} neighbourhoods and ${
      geojson?.features?.length ?? 0
    } GeoJSON features to ${bundlePath}`
  );
}

main();
