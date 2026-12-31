import { motion, useReducedMotion } from "framer-motion";
import { getSeriesByGeography } from "@/lib/housing";
import type { ProjectSlug } from "@/content/portfolio";

const layers = [9, 6, 4, 1].map((size, i) =>
  Array.from({ length: size }, (_, j) => ({
    x: 38 + i * 61, y: 54 + (j - (size - 1) / 2) * (11 + i * 3),
  }))
);

const prices = getSeriesByGeography("Peel").flatMap(row =>
  row.totalAll === null ? [] : [row.totalAll]);
const low = Math.min(...prices);
const high = Math.max(...prices);
const points = prices.map((price, i) => [
  19 + 222 * i / (prices.length - 1), 81 - 68 * (price - low) / (high - low)
]);
const trace = "M" + points.map(([x,y]) => x.toFixed(2) + " " + y.toFixed(2)).join(" L");

function HousingTrend() {
  const reduced = useReducedMotion();
  return (
    <svg viewBox="0 0 260 108" fill="none">
      <path d="M19 13H241M19 47H241M19 81H241" stroke="currentColor" opacity=".2" strokeDasharray="3 4" />
      <path d={trace + " L241 84 H19 Z"} fill="#74a7fa" opacity=".09" />
      <motion.path d={trace} stroke="#9bbaff" strokeWidth="1.8" strokeLinejoin="round"
        initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }}
        viewport={{ once: true }} transition={{ duration: reduced ? 0 : .86, ease: "easeOut" }} />
      {points.map(([x,y],i) => <circle key={i} cx={x} cy={y} r={i === points.length-1 ? 3.6 : 1.6} fill="#85e1e5" />)}
      <g fill="currentColor" fontSize="9" fontFamily="monospace">
        <text x="19" y="100">2005</text>
        <text x="130" y="100" textAnchor="middle" letterSpacing="1.5">PEEL RESALE</text>
        <text x="241" y="100" textAnchor="end">2022</text>
      </g>
    </svg>
  );
}

function Network() {
  return (
    <svg viewBox="0 0 260 108" fill="none">
      {layers.slice(1).map((layer, i) => layer.map((b, j) =>
        layers[i].map((a, k) => (
          <line key={`${i}-${j}-${k}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y}
            stroke="currentColor" strokeOpacity={k % 4 === j ? 0.72 : 0.18} strokeWidth=".8" />
        ))
      ))}
      {layers.map((layer, i) => (
        <g key={i} className="node-layer" style={{ animationDelay: `${i * 150}ms` }}>
          {layer.map(({ x, y }) => <circle key={y} cx={x} cy={y} r={i === 3 ? 5 : 2.6}
            fill={i === 3 ? "#a7e6ec" : "#151e3a"} stroke="currentColor" />)}
        </g>
      ))}
    </svg>
  );
}

function Scan() {
  return (
    <svg viewBox="0 0 260 108" fill="none">
      <path stroke="currentColor" d="M34 30V16h14m164 0h14v14M34 78v14h14m164 0h14V78" />
      {Array.from({ length: 51 }, (_, i) =>
        <rect key={i} x={47 + i * 3.28} y="29" width={[1.1, 2.4, 1.6, .8, 1, 2.5, 2][i % 7]}
          height="37" fill="currentColor" opacity={i % 3 ? .85 : .48} />
      )}
      <text x="130" y="82" textAnchor="middle" fill="currentColor" fontFamily="monospace" fontSize="10" letterSpacing="3">HDW-1042-BLK</text>
      <path className="scan-line" stroke="#7fe6ee" strokeWidth="1.5" d="M43 26H217" />
    </svg>
  );
}

export function ProjectFigure({ slug }: { slug: ProjectSlug }) {
  return (
    <div className="project-figure" aria-hidden="true">
      {slug === "toronto-road-safety" ? <div className="city-print" /> :
        slug === "inventory-management" ? <Scan /> :
        slug === "housing-price-prediction" ? <HousingTrend /> : <Network />}
    </div>
  );
}
