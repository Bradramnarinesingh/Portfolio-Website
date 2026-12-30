import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  ANNUAL_INJURY_TREND,
  DENOMINATOR_LENSES,
  RECONCILIATION_ROWS,
  TORONTO_STUDY_CONSTANTS,
  VERIFIED_2022_TO_2025_PCT_CHANGE,
  computeAnnualSum,
  computePercentChange,
  computeUnassignedShare,
} from "../../lib/collisions.ts";

describe("Toronto Pedestrian Collision Analytics data reconciliation", () => {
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
});
