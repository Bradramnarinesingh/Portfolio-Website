import { readFileSync } from "node:fs";
import { join } from "node:path";
import { computeChoroplethBins, getChoroplethColor, projectGeoJsonToSvgPaths, type RoadSafetyBundle } from "@/lib/roadSafety";

export const dynamic = "force-static";

// Render the same injury-count map as the report at build time. The homepage
// doesn't need the GeoJSON or the interactive map's client bundle.
export function GET() {
  const bundle: RoadSafetyBundle = JSON.parse(
    readFileSync(join(process.cwd(), "public/data/toronto-road-safety/bundle.json"), "utf8")
  );
  const counts = new Map(bundle.neighbourhoods.map(row => [row.id, row.rawInjuryCount]));
  const bins = computeChoroplethBins([...counts.values()]);
  const paths = projectGeoJsonToSvgPaths(bundle.geojson!, 380, 220, 4).map(({ id, d }) => {
    const fill = getChoroplethColor(counts.get(id) ?? null, bins);
    return `<path fill="${fill}" d="${d}"/>`;
  });
  return new Response(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 380 220" stroke="#92c6ef" stroke-width=".55" stroke-opacity=".65">${paths.join("")}</svg>`,
    { headers: { "Content-Type": "image/svg+xml", "X-Content-Type-Options": "nosniff" } }
  );
}
