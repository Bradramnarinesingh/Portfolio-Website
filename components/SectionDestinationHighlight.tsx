"use client";

/**
 * Renders the subtle ambient indigo-blue glow and divider sweep when a visitor
 * navigates to a homepage section. Pointer-events-none, transform/opacity only,
 * zero layout shift, and naturally dissipates over ~2.5s.
 */
export function SectionDestinationHighlight({
  active,
  pulseKey,
}: {
  active: boolean;
  pulseKey: number;
}) {
  if (!active) return null;

  return (
    <div
      key={pulseKey}
      className="section-highlight-layer"
      aria-hidden="true"
      data-highlight-active="true"
    >
      <div className="section-highlight-glow" />
      <div className="section-highlight-sweep-track">
        <div className="section-highlight-sweep" />
      </div>
    </div>
  );
}
