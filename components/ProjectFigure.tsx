import type { ProjectSlug } from "@/content/portfolio";

const layers = [9, 6, 4, 1].map((size, i) =>
  Array.from({ length: size }, (_, j) => ({
    x: 38 + i * 61, y: 54 + (j - (size - 1) / 2) * (11 + i * 3),
  }))
);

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
        slug === "inventory-management" ? <Scan /> : <Network />}
    </div>
  );
}
