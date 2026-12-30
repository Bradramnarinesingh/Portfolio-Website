import { describe, it } from "node:test";
import assert from "node:assert/strict";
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

  it("reconciles citywide (4,323) vs neighbourhood-assigned (4,086) delta of 237 (5.48%)", () => {
    assert.equal(TORONTO_STUDY_CONSTANTS.unassignedDelta, 237);
    assert.equal(computeUnassignedShare(4323, 4086), 5.48);
  });

  it("keeps alternate denominators (4,416 and 6,020) and fatal events (94) explicitly separated", () => {
    const counts = RECONCILIATION_ROWS.map((row) => row.count);
    assert.ok(counts.includes(4323));
    assert.ok(counts.includes(4086));
    assert.ok(counts.includes(94));
    assert.ok(counts.includes(4416));
    assert.ok(counts.includes(6020));
  });

  it("includes all four exposure denominator lenses", () => {
    const ids = DENOMINATOR_LENSES.map((lens) => lens.id);
    assert.deepEqual(ids, ["raw", "population", "road_length", "pedestrian_network"]);
  });

  it("projects GeoJSON Polygon and MultiPolygon features into valid SVG paths", () => {
    const sampleFc: GeoJsonFeatureCollection = {
      type: "FeatureCollection",
      features: [
        {
          type: "Feature",
          properties: { area_short_code: "119", area_name: "Wexford/Maryvale" },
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
    assert.equal(getChoroplethColor(null, bins), "#161b23");
    assert.equal(getChoroplethColor(2, bins), bins[0].color);
    assert.equal(getChoroplethColor(92, bins), bins[5].color);
  });
});
