import type { NeighbourhoodMetricRecord } from "./roadSafety";

export const years = ["2022", "2023", "2024", "2025"] as const;
export type Year = typeof years[number];

export function injuryRanking(rows: readonly NeighbourhoodMetricRecord[], from: Year, to: Year) {
  const observations = rows.flatMap(({ id, name, injuryByYear }) =>
    injuryByYear && Number.isFinite(injuryByYear[from]) && Number.isFinite(injuryByYear[to])
      ? [{ id, name, first: injuryByYear[from], last: injuryByYear[to] }] : []
  );
  const ranked = observations.map(row => ({ ...row, change: row.last - row.first }))
    .sort((a, b) => b.change - a.change || Number(a.id) - Number(b.id)).slice(0, 5);

  // Include the actual input in the copied query so it runs in a blank
  // PostgreSQL or SQLite session without any local database setup.
  const query = `SELECT name, y${from}, y${to},
       y${to} - y${from} AS change
FROM injuries
ORDER BY change DESC, id
LIMIT 5;`;
  const values = observations.map(row =>
    `  (${Number(row.id)}, '${row.name.replaceAll("'", "''")}', ${row.first}, ${row.last})`
  ).join(",\n");
  const sql = `WITH injuries(id, name, y${from}, y${to}) AS (
  VALUES
${values}
)
${query}`;
  return { ranked, query, sql, count: observations.length };
}
