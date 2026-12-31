export function SectionDestinationHighlight({ active, pulseKey }: {
  active: boolean;
  pulseKey: number;
}) {
  return active ? (
    <span key={pulseKey} className="section-highlight-glow" aria-hidden="true" />
  ) : null;
}
