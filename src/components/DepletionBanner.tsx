import { formatResource, type ResourceEvaluation } from "../sim/resources";

type DepletionBannerProps = {
  evaluation: ResourceEvaluation;
  onOpenResources: () => void;
  onJumpToScenario: (scenarioId: string) => void;
};

export function DepletionBanner({
  evaluation,
  onOpenResources,
  onJumpToScenario,
}: DepletionBannerProps) {
  if (!evaluation.depleted) return null;

  return (
    <section className="depletion-banner" role="alert" aria-live="assertive">
      <p className="section-kicker">RESOURCE STRAIN</p>
      <h2>RESOURCE DEPLETED — SCENARIO SOLUTIONS NEED ADJUSTMENT</h2>
      <p>
        One or more resource lines are fully drained or over-allocated. Unsolve or retune
        high-drain responses, or add future capacity before treating this mix as stable.
      </p>
      <ul className="depletion-list">
        {evaluation.overdrawn.map((item) => (
          <li key={item.id}>
            {item.label}:{" "}
            {item.deficit > 0
              ? `overdrawn by ${formatResource(item.deficit)} ${item.unit}`
              : "fully drained"}
          </li>
        ))}
      </ul>
      <div className="chip-row">
        <button type="button" className="btn primary" onClick={onOpenResources}>
          Customize Resources
        </button>
        {evaluation.highestDrain.map((item) => (
          <button
            key={item.scenarioId}
            type="button"
            className="chip"
            onClick={() => onJumpToScenario(item.scenarioId)}
          >
            Review drain: {item.title}
          </button>
        ))}
      </div>
    </section>
  );
}
