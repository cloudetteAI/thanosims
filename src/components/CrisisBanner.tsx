type CrisisBannerProps = {
  active: boolean;
  streak: number;
  onOpenResources: () => void;
};

export function CrisisBanner({ active, streak, onOpenResources }: CrisisBannerProps) {
  if (!active) return null;
  return (
    <section className="crisis-banner" role="alert">
      <p className="section-kicker">GRIDLOCK // CRISIS</p>
      <h2>Charter entering Gridlock / Crisis</h2>
      <p>
        A resource line has stayed depleted for {streak} consecutive quarters. Rebalance
        scenario solutions or add future resources before stability falls further.
      </p>
      <button type="button" className="btn primary" onClick={onOpenResources}>
        Rebalance resources
      </button>
    </section>
  );
}
