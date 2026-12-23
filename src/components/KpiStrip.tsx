import { scoreTone } from "../sim/scoring";
import type { RadarScores } from "../types";

type KpiStripProps = {
  scores: RadarScores;
  heat: number;
};

export function KpiStrip({ scores, heat }: KpiStripProps) {
  const items = [
    { key: "happiness", label: "Happiness", value: scores.happiness, suffix: "" },
    { key: "health", label: "Health", value: scores.health, suffix: "" },
    { key: "investment", label: "Investment", value: scores.investment, suffix: "" },
    { key: "heat", label: "Heat", value: heat, suffix: "%" },
  ] as const;

  return (
    <div className="kpi-strip" aria-label="Live radar and heat readouts">
      {items.map((item) => (
        <div
          key={item.key}
          className={
            item.key === "heat"
              ? "kpi-chip tone-heat"
              : `kpi-chip tone-${scoreTone(item.value)}`
          }
        >
          <span className="kpi-label">{item.label}</span>
          <strong>
            {item.value}
            {item.suffix}
          </strong>
        </div>
      ))}
    </div>
  );
}
