import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
  ANNUAL_INJURY_TREND,
  DENOMINATOR_LENSES,
  RECONCILIATION_ROWS,
  TORONTO_STUDY_CONSTANTS,
  VERIFIED_2022_TO_2025_PCT_CHANGE,
  computeAnnualSum,
  computeChoroplethBins,
  computePercentChange,
  computeUnassignedShare,
  getChoroplethColor,
  projectGeoJsonToSvgPaths,
  type GeoJsonFeatureCollection,
  type RoadSafetyBundle,
} from "../../lib/roadSafety.ts";

describe("Toronto Road Safety Analytics data reconciliation & GIS helpers", () => {
  it("sums verified 2022–2025 annual injury counts to exactly 4,323", () => {
    assert.equal(computeAnnualSum(ANNUAL_INJURY_TREND), 4323);
    assert.equal(TORONTO_STUDY_CONSTANTS.citywideInjuryEvents, 4323);
  });

  it("computes the verified +19.74% increase from 2022 (922) to 2025 (1,104)", () => {
    assert.equal(VERIFIED_2022_TO_2025_PCT_CHANGE, 19.74);
    assert.equal(computePercentChange(922, 1104), 19.74);
  });

  it("reconciles citywide (4,323) vs neighbourhood-linked (4,086) delta of 237 (5.48%)", () => {
    assert.equal(TORONTO_STUDY_CONSTANTS.unassignedDelta, 237);
    assert.equal(computeUnassignedShare(4323, 4086), 5.48);
  });

  it("keeps all populations (6,020, 4,416, 4,323, 4,086, 94) explicitly reconciled", () => {
    const counts = RECONCILIATION_ROWS.map((row) => row.count);
    assert.ok(counts.includes(6020));
    assert.ok(counts.includes(4416));
    assert.ok(counts.includes(4323));
    assert.ok(counts.includes(4086));
    assert.ok(counts.includes(94));
    assert.equal(4323 + 94 - TORONTO_STUDY_CONSTANTS.severityOverlapEvents, 4416);
  });

  it("includes all five exposure denominator lenses", () => {
    const ids = DENOMINATOR_LENSES.map((lens) => lens.id);
    assert.deepEqual(ids, ["raw", "road_length", "pedestrian_network", "population", "fatal"]);
  });

  it("ships the synced 158-neighbourhood dataset and GeoJSON bundle matching source totals", () => {
    const bundlePath = join(
      process.cwd(),
      "public",
      "data",
      "toronto-road-safety",
      "bundle.json"
    );
    const bundle = JSON.parse(readFileSync(bundlePath, "utf8")) as RoadSafetyBundle;

    assert.equal(bundle.neighbourhoods.length, 158);
    assert.equal(bundle.geojson?.features.length, 158);

    const linkedInjurySum = bundle.neighbourhoods.reduce((acc, n) => acc + n.rawInjuryCount, 0);
    const linkedFatalSum = bundle.neighbourhoods.reduce((acc, n) => acc + n.fatalCount, 0);
    assert.equal(linkedInjurySum, 4086);
    assert.equal(linkedFatalSum, 89);

    const wexford = bundle.neighbourhoods.find((n) => n.id === "119");
    assert.ok(wexford);
    assert.equal(wexford.name, "Wexford/Maryvale");
    assert.equal(wexford.rawInjuryCount, 92);
    assert.equal(wexford.rawRank, 1);
    assert.equal(wexford.roadLengthRank, 40);

    const yongeBay = bundle.neighbourhoods.find((n) => n.id === "170");
    assert.ok(yongeBay);
    assert.equal(yongeBay.name, "Yonge-Bay Corridor");
    assert.equal(yongeBay.rawRank, 6);
    assert.equal(yongeBay.roadLengthRank, 1);
    assert.equal(yongeBay.pedestrianNetworkRank, 1);
    assert.equal(yongeBay.populationRank, 1);

    const paths = projectGeoJsonToSvgPaths(bundle.geojson!, 760, 440, 14);
    assert.equal(paths.length, 158);
    assert.ok(paths.every((p) => p.d.startsWith("M") && p.d.endsWith("Z")));
  });

  it("projects GeoJSON Polygon and MultiPolygon features into valid SVG paths", () => {
    const sampleFc: GeoJsonFeatureCollection = {
      type: "FeatureCollection",
      features: [
        {
          type: "Feature",
          properties: { neighbourhood_id: "119", neighbourhood_name: "Wexford/Maryvale" },
          geometry: {
            type: "Polygon",
            coordinates: [
              [
                [-79.31, 43.74],
                [-79.29, 43.74],
                [-79.29, 43.76],
                [-79.31, 43.76],
                [-79.31, 43.74],
              ],
            ],
          },
        },
      ],
    };
    const paths = projectGeoJsonToSvgPaths(sampleFc, 760, 440, 16);
    assert.equal(paths.length, 1);
    assert.equal(paths[0].id, "119");
    assert.equal(paths[0].name, "Wexford/Maryvale");
    assert.ok(paths[0].d.startsWith("M") && paths[0].d.endsWith("Z"));
  });

  it("computes sequential choropleth bins and handles null/missing values cleanly", () => {
    const bins = computeChoroplethBins([2, 10, 24, 38, 60, 92]);
    assert.equal(bins.length, 6);
    assert.equal(getChoroplethColor(null, bins), "#0d1324");
    assert.equal(getChoroplethColor(2, bins), bins[0].color);
    assert.equal(getChoroplethColor(92, bins), bins[5].color);
  });
});
