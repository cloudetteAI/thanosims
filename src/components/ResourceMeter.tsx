import { formatResource, type ResourceEvaluation } from "../sim/resources";

type ResourceMeterProps = {
  evaluation: ResourceEvaluation;
  compact?: boolean;
  onCustomize?: () => void;
  computeLocked?: boolean;
};

export function ResourceMeter({
  evaluation,
  compact = false,
  onCustomize,
  computeLocked = false,
}: ResourceMeterProps) {
  const utilizationPct = Math.round(evaluation.utilization * 100);

  return (
    <div
      className={
        evaluation.depleted
          ? "resource-meter depleted"
          : compact
            ? "resource-meter compact"
            : "resource-meter"
      }
      aria-label="Resource pool remaining versus total"
    >
      <div className="resource-meter-head">
        <div>
          <p className="section-kicker">RESOURCE POOL // LIVE</p>
          <strong>
            {utilizationPct}% utilized
            {evaluation.depleted ? " · DEPLETED" : ""}
          </strong>
        </div>
        {onCustomize ? (
          <button type="button" className="btn ghost resource-customize" onClick={onCustomize}>
            Customize Resources
          </button>
        ) : null}
      </div>
      <div className="resource-lines">
        {evaluation.lines.map((line) => {
          const width =
            line.total <= 0 ? (line.used > 0 ? 100 : 0) : Math.min(100, (line.used / line.total) * 100);
          return (
            <div
              key={line.id}
              className={line.depleted || line.remaining < 0 ? "resource-line overdrawn" : "resource-line"}
            >
              <div className="resource-line-copy">
                <span>{line.short}</span>
                <span>
                  {formatResource(Math.max(line.remaining, 0))} / {formatResource(line.total)}{" "}
                  {line.unit}
                </span>
              </div>
              <div className="resource-bar" aria-hidden="true">
                <span style={{ width: `${width}%` }} />
              </div>
              {line.remaining < 0 ? (
                <p className="resource-deficit">
                  Overdrawn by {formatResource(-line.remaining)} {line.unit}
                </p>
              ) : line.depleted ? (
                <p className="resource-deficit">Fully drained</p>
              ) : null}
              {computeLocked && line.id === "compute" ? (
                <p className="resource-lock">
                  Invent a Compute Redistribution solution in the Invention Lab to unlock
                </p>
              ) : null}
            </div>
          );
        })}
      </div>
    </div>
  );
}
