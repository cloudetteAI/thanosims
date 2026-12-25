import type { RadarScores } from "../types";

export function drawBackdrop(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  frame: number,
  heat: number,
): void {
  const pace = 0.4 + heat / 120;
  ctx.clearRect(0, 0, width, height);

  const sky = ctx.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, "#030712");
  sky.addColorStop(1, "#06101c");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);

  ctx.strokeStyle = "rgba(56, 189, 248, 0.08)";
  ctx.lineWidth = 1;
  for (let x = 0; x < width; x += 22) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  for (let y = 0; y < height; y += 22) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  for (let i = 0; i < 28; i += 1) {
    const sx = ((i * 97) % (width - 16)) + 8;
    const sy = ((i * 53) % (height * 0.5)) + 6;
    const twinkle = 0.25 + 0.7 * Math.abs(Math.sin(frame * 0.02 * pace + i));
    ctx.fillStyle = `rgba(186, 230, 253, ${twinkle.toFixed(2)})`;
    ctx.fillRect(sx, sy, 1.4, 1.4);
  }
}

export function ellipsize(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string {
  if (ctx.measureText(text).width <= maxWidth) return text;
  let next = text;
  while (next.length > 0 && ctx.measureText(`${next}…`).width > maxWidth) {
    next = next.slice(0, -1);
  }
  return `${next}…`;
}

export function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function drawScopeHud(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  title: string,
  scores: RadarScores,
  population: number,
  frame: number,
  heat: number,
  extras?: {
    solvedCount?: number;
    stability?: number;
    strained?: boolean;
    crisis?: boolean;
  },
): void {
  const compact = width < 420;
  const pace = 0.4 + heat / 120;
  const scanY = ((frame * 1.4 * pace) % (height + 40)) - 20;
  const scan = ctx.createLinearGradient(0, scanY - 16, 0, scanY + 16);
  scan.addColorStop(0, "rgba(0, 229, 255, 0)");
  scan.addColorStop(0.5, "rgba(0, 229, 255, 0.12)");
  scan.addColorStop(1, "rgba(0, 229, 255, 0)");
  ctx.fillStyle = scan;
  ctx.fillRect(0, scanY - 16, width, 32);

  const hudWidth = Math.min(width - 24, compact ? width - 24 : 380);
  const lifeSigns = extras?.crisis
    ? "LIFE SIGNS // CRISIS"
    : extras?.strained
      ? "LIFE SIGNS // STRAIN"
      : scores.happiness >= 70 && scores.health >= 70
        ? "LIFE SIGNS // NOMINAL"
        : "LIFE SIGNS // WATCH";
  const hudHeight = extras?.solvedCount !== undefined ? 78 : 64;
  ctx.fillStyle = "rgba(8, 20, 38, 0.78)";
  roundRect(ctx, 12, 12, hudWidth, hudHeight, 2);
  ctx.fill();
  ctx.strokeStyle = extras?.crisis
    ? "rgba(251, 113, 133, 0.85)"
    : extras?.strained
      ? "rgba(245, 185, 66, 0.85)"
      : "rgba(0, 229, 255, 0.55)";
  ctx.stroke();
  ctx.fillStyle = "#00e5ff";
  ctx.font = "700 11px ui-monospace, monospace";
  ctx.textAlign = "left";
  ctx.fillText(ellipsize(ctx, title, hudWidth - 20), 22, 28);
  ctx.fillStyle = "#fbbf24";
  ctx.font = "600 10px ui-monospace, monospace";
  ctx.fillText(
    ellipsize(ctx, `POPULATION // ACTIVE  ${population.toLocaleString("en-US")}`, hudWidth - 20),
    22,
    44,
  );
  ctx.fillStyle = extras?.crisis ? "#fb7185" : extras?.strained ? "#f5b942" : "#86efac";
  ctx.fillText(ellipsize(ctx, lifeSigns, hudWidth - 20), 22, 60);
  if (extras?.solvedCount !== undefined) {
    ctx.fillStyle = "#7dd3fc";
    ctx.fillText(
      ellipsize(
        ctx,
        `SOLVED ${extras.solvedCount} / 15  ·  STABILITY ${Math.round(extras.stability ?? 0)}`,
        hudWidth - 20,
      ),
      22,
      74,
    );
  }

  ctx.fillStyle = "rgba(0, 229, 255, 0.7)";
  ctx.font = "600 9px ui-monospace, monospace";
  ctx.textAlign = "right";
  ctx.fillText(`X:${Math.round(width)}  Y:${Math.round(height)}`, width - 14, height - 12);
}
