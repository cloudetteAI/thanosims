import { scoreTone } from "../sim/scoring";
import type { RadarScores } from "../types";

type KpiStripProps = {
  scores: RadarScores;
  environment: number;
  heat: number;
  strained?: boolean;
  onOpenHeat: () => void;
};

export function KpiStrip({ scores, environment, heat, strained = false, onOpenHeat }: KpiStripProps) {
  const items = [
    { key: "happiness", label: "Happiness", value: scores.happiness, suffix: "" },
    { key: "health", label: "Health", value: scores.health, suffix: "" },
    { key: "investment", label: "Investment", value: scores.investment, suffix: "" },
    { key: "environment", label: "Environment", value: environment, suffix: "" },
  ] as const;

  return (
    <div
      className={strained ? "kpi-strip strained" : "kpi-strip"}
      aria-label="Live radar and heat readouts"
    >
      {items.map((item) => (
        <div
          key={item.key}
          className={`kpi-chip tone-${scoreTone(item.value)}${strained ? " strained" : ""}`}
        >
          <span className="kpi-label">{item.label}</span>
          <strong>
            {item.value}
            {item.suffix}
          </strong>
        </div>
      ))}
      <button
        type="button"
        className="kpi-chip kpi-chip-heat tone-heat"
        onClick={onOpenHeat}
        aria-haspopup="dialog"
        aria-label={`Decision heat ${heat} percent. Adjust heat.`}
      >
        <span className="kpi-label">Heat</span>
        <strong>{heat}%</strong>
        <span className="kpi-adjust">Adjust</span>
      </button>
    </div>
  );
}
