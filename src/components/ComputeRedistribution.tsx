import { DOMAINS } from "../data/catalog";
import { computeRedistributionUnlocked } from "../sim/inventions";
import type { DomainId, SimState } from "../types";

type ComputeRedistributionProps = {
  sim: SimState;
  onShare: (domainId: DomainId, value: number) => void;
  onOpenLab: () => void;
};

export function ComputeRedistribution({ sim, onShare, onOpenLab }: ComputeRedistributionProps) {
  const unlocked = computeRedistributionUnlocked(sim);
  const total = Object.values(sim.computeShares).reduce((sum, value) => sum + value, 0);

  return (
    <section className={unlocked ? "redistribution-panel unlocked" : "redistribution-panel locked"}>
      <p className="section-kicker">COMPUTE REDISTRIBUTION</p>
      <h3>{unlocked ? "Domain compute shares unlocked" : "Compute Redistribution locked"}</h3>
      {unlocked ? (
        <p className="help-text">
          Shift compute across domains to clear bottlenecks. Shares currently total {total}%.
          A high-compute domain below 12% opens a logic conflict.
        </p>
      ) : (
        <p className="help-text">
          Invent a Compute Redistribution solution in the Invention Lab to unlock. Curated
          blueprints and a custom invention targeting Compute Redistribution both qualify.
        </p>
      )}
      {!unlocked ? (
        <button type="button" className="btn primary" onClick={onOpenLab}>
          Open Invention Lab
        </button>
      ) : (
        DOMAINS.map((domain) => (
          <label key={domain.id} className="field">
            <span>
              {domain.name} · {sim.computeShares[domain.id]}%
            </span>
            <input
              className="heat-slider"
              type="range"
              min={0}
              max={40}
              step={1}
              value={sim.computeShares[domain.id]}
              onChange={(event) => onShare(domain.id, Number(event.target.value))}
            />
          </label>
        ))
      )}
    </section>
  );
}
