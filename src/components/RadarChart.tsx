import { useMemo } from "react";
import type { RadarScores } from "../types";

export type RadarSeries = {
  id: string;
  label: string;
  scores: RadarScores;
  kind: "current" | "baseline" | "compare";
};

type RadarChartProps = {
  series: RadarSeries[];
};

const ANGLES = [-Math.PI / 2, Math.PI / 6, (5 * Math.PI) / 6] as const;

function pointAt(cx: number, cy: number, radius: number, angle: number, pct: number) {
  return {
    x: cx + Math.cos(angle) * radius * (pct / 100),
    y: cy + Math.sin(angle) * radius * (pct / 100),
  };
}

function toPoly(points: Array<{ x: number; y: number }>): string {
  return points.map((point) => `${point.x.toFixed(1)},${point.y.toFixed(1)}`).join(" ");
}

export function RadarChart({ series }: RadarChartProps) {
  const geometry = useMemo(() => {
    const cx = 170;
    const cy = 150;
    const radius = 88;
    const rings = [25, 50, 75, 100].map((pct) =>
      toPoly(ANGLES.map((angle) => pointAt(cx, cy, radius, angle, pct))),
    );
    const axes = ANGLES.map((angle) => pointAt(cx, cy, radius, angle, 100));
    const ticks = Array.from({ length: 36 }, (_, index) => {
      const angle = (index / 36) * Math.PI * 2 - Math.PI / 2;
      const outer = pointAt(cx, cy, radius + 8, angle, 100);
      const inner = pointAt(cx, cy, radius + (index % 3 === 0 ? 1 : 4), angle, 100);
      return { outer, inner, major: index % 3 === 0 };
    });
    const plotted = series.map((item) => {
      const points = [
        pointAt(cx, cy, radius, ANGLES[0], item.scores.happiness),
        pointAt(cx, cy, radius, ANGLES[1], item.scores.health),
        pointAt(cx, cy, radius, ANGLES[2], item.scores.investment),
      ];
      return { ...item, points, poly: toPoly(points) };
    });
    const sweepEnd = pointAt(cx, cy, radius, -Math.PI / 2 + 0.55, 100);
    return { cx, cy, radius, rings, axes, ticks, plotted, sweepEnd };
  }, [series]);

  const current = series.find((item) => item.kind === "current") ?? series[0];

  return (
    <svg
      className="radar-chart"
      viewBox="0 0 340 280"
      role="img"
      aria-label={`Three-axis radar. Happiness ${current?.scores.happiness ?? 0}, Health ${current?.scores.health ?? 0}, Investment ${current?.scores.investment ?? 0}.`}
    >
      {[0.25, 0.5, 0.75, 1].map((scale) => (
        <circle
          key={scale}
          cx={geometry.cx}
          cy={geometry.cy}
          r={geometry.radius * scale}
          className="radar-circle"
        />
      ))}
      {geometry.rings.map((poly) => (
        <polygon key={poly} points={poly} className="radar-ring" />
      ))}
      {geometry.ticks.map((tick, index) => (
        <line
          key={`tick-${index}`}
          x1={tick.inner.x}
          y1={tick.inner.y}
          x2={tick.outer.x}
          y2={tick.outer.y}
          className="radar-tick"
          opacity={tick.major ? 0.95 : 0.45}
        />
      ))}
      {geometry.axes.map((point) => (
        <line
          key={`${point.x}-${point.y}`}
          x1={geometry.cx}
          y1={geometry.cy}
          x2={point.x}
          y2={point.y}
          className="radar-axis"
        />
      ))}
      <g className="radar-sweep">
        <path
          d={`M ${geometry.cx} ${geometry.cy} L ${geometry.cx} ${geometry.cy - geometry.radius} A ${geometry.radius} ${geometry.radius} 0 0 1 ${geometry.sweepEnd.x.toFixed(1)} ${geometry.sweepEnd.y.toFixed(1)} Z`}
          className="radar-sweep-wedge"
        />
      </g>
      {geometry.plotted
        .filter((item) => item.kind !== "current")
        .map((item) => (
          <polygon
            key={item.id}
            points={item.poly}
            className={item.kind === "baseline" ? "radar-poly baseline" : "radar-poly compare"}
          />
        ))}
      {geometry.plotted
        .filter((item) => item.kind === "current")
        .map((item) => (
          <g key={item.id}>
            <polygon points={item.poly} className="radar-poly current" />
            {item.points.map((point, index) => (
              <g key={`${item.id}-${index}`}>
                <circle
                  cx={point.x}
                  cy={point.y}
                  r={8}
                  className="radar-circle"
                />
                <circle
                  cx={point.x}
                  cy={point.y}
                  r={4.5}
                  className={`radar-dot radar-dot-${index}`}
                />
              </g>
            ))}
          </g>
        ))}
      <text x={geometry.cx} y={22} textAnchor="middle" className="radar-label">
        HAPPINESS {current?.scores.happiness ?? 0}
      </text>
      <text x={268} y={246} textAnchor="middle" className="radar-label">
        HEALTH {current?.scores.health ?? 0}
      </text>
      <text x={74} y={246} textAnchor="middle" className="radar-label">
        INVEST {current?.scores.investment ?? 0}
      </text>
    </svg>
  );
}
