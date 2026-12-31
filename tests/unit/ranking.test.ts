import { createRequire } from "node:module";
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { injuryRanking, years } from "../../lib/injuryRanking.ts";
import type { RoadSafetyBundle } from "../../lib/roadSafety.ts";

const bundle: RoadSafetyBundle = JSON.parse(readFileSync("public/data/toronto-road-safety/bundle.json","utf8"));

test("SQL and interactive rankings agree across all six year pairs", () => {
  // CI uses Node 22. The application targets Node 20 types and never imports SQLite.
  const { DatabaseSync } = createRequire(import.meta.url)("node:sqlite");
  const db = new DatabaseSync(":memory:");
  try {
    for (const from of years) for (const to of years) {
      if (from >= to) continue;
      const { ranked, count, sql } = injuryRanking(bundle.neighbourhoods, from, to);
      assert.equal(count, 158);
      const result: { name: string; change: number }[] = db.prepare(sql).all();
      assert.deepEqual(result.map(row => [row.name, row.change]), ranked.map(row => [row.name, row.change]));
    }
  } finally {
    db.close();
  }
});
