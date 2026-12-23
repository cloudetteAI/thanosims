import { formatDelta } from "../sim/text";
import { scoreTone } from "../sim/scoring";
import type { RadarScores } from "../types";

type MetricCardsProps = {
  scores: RadarScores;
  baseline: RadarScores | null;
  heat: number;
  heatDetail: string;
};

export function MetricCards({ scores, baseline, heat, heatDetail }: MetricCardsProps) {
  const cards = [
    {
      key: "happiness",
      kicker: "RADAR LOCK",
      label: "Happiness",
      value: scores.happiness,
      delta: formatDelta(scores.happiness, baseline?.happiness ?? null),
    },
    {
      key: "health",
      kicker: "BIO TELEMETRY",
      label: "Health",
      value: scores.health,
      delta: formatDelta(scores.health, baseline?.health ?? null),
    },
    {
      key: "investment",
      kicker: "YIELD TRACE",
      label: "Investment",
      value: scores.investment,
      delta: formatDelta(scores.investment, baseline?.investment ?? null),
    },
  ] as const;

  return (
    <div className="metric-grid">
      {cards.map((card) => (
        <article key={card.key} className={`metric-card tone-${scoreTone(card.value)}`}>
          <p className="metric-kicker">{card.kicker}</p>
          <p className="metric-label">{card.label}</p>
          <p className="metric-value">
            {card.value}
            <span>/100</span>
          </p>
          <p className="delta-pill">{card.delta}</p>
        </article>
      ))}
      <article className="metric-card tone-heat">
        <p className="metric-kicker">REACTOR</p>
        <p className="metric-label">Decision Heat</p>
        <p className="metric-value">
          {heat}
          <span>%</span>
        </p>
        <p className="delta-pill">{heatDetail}</p>
      </article>
    </div>
  );
}
