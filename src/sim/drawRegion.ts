import { REGION_PRESETS } from "../data/catalog";
import type { BorderPoint, DomainId } from "../types";
import { drawBackdrop, drawScopeHud } from "./canvasChrome";
import { drawViewportStrain, thrivingGlow } from "./viewportFx";
import { drawCitizens, lifeFactor, makeCitizen, type CitizenSpec } from "./citizens";
import { activeRegionPolygon, pointInPolygon, polygonCentroid } from "./geography";
import type { WorldDrawState, WorldHit } from "./worldTypes";

const DISTRICT_NODES: Array<{ id: DomainId; label: string; ox: number; oy: number; glow: string }> = [
  { id: "power", label: "PWR", ox: -0.16, oy: -0.1, glow: "#f5b942" },
  { id: "health", label: "MED", ox: 0.12, oy: -0.12, glow: "#34d399" },
  { id: "economy", label: "ECON", ox: 0.18, oy: 0.04, glow: "#38bdf8" },
  { id: "government", label: "GOV", ox: 0.02, oy: 0.02, glow: "#a78bfa" },
  { id: "feeding", label: "FOOD", ox: -0.14, oy: 0.12, glow: "#4ade80" },
  { id: "culture", label: "CULT", ox: 0.08, oy: 0.14, glow: "#f472b6" },
];

function toCanvas(point: BorderPoint, width: number, height: number): { x: number; y: number } {
  return {
    x: 18 + point.x * (width - 36),
    y: 78 + point.y * (height - 108),
  };
}

function drawPolygon(
  ctx: CanvasRenderingContext2D,
  polygon: BorderPoint[],
  width: number,
  height: number,
  close: boolean,
): void {
  if (polygon.length === 0) return;
  ctx.beginPath();
  polygon.forEach((point, index) => {
    const canvasPoint = toCanvas(point, width, height);
    if (index === 0) ctx.moveTo(canvasPoint.x, canvasPoint.y);
    else ctx.lineTo(canvasPoint.x, canvasPoint.y);
  });
  if (close) ctx.closePath();
}

export function drawRegion(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  frame: number,
  state: WorldDrawState,
): WorldHit[] {
  const compact = width < 420;
  drawBackdrop(ctx, width, height, frame, state.heat);

  if (state.showMapOverlay) {
    ctx.strokeStyle = "rgba(56, 189, 248, 0.16)";
    ctx.lineWidth = 1;
    for (let i = 1; i < 8; i += 1) {
      const x = 18 + ((width - 36) * i) / 8;
      const y = 78 + ((height - 108) * i) / 8;
      ctx.beginPath();
      ctx.moveTo(x, 78);
      ctx.lineTo(x, height - 30);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(18, y);
      ctx.lineTo(width - 18, y);
      ctx.stroke();
    }
  }

  const polygon = activeRegionPolygon(state.regionPreset, state.customBorder, state.borderClosed);
  const closed = state.regionPreset !== "custom-drawn" || state.borderClosed;
  drawPolygon(ctx, polygon, width, height, closed);
  ctx.fillStyle = state.thriving ? "rgba(16, 78, 68, 0.62)" : "rgba(14, 48, 62, 0.55)";
  if (closed) ctx.fill();
  ctx.strokeStyle = thrivingGlow(state);
  ctx.lineWidth = 2;
  ctx.stroke();

  const draft = state.draftBorder;
  if (draft.length > 0) {
    drawPolygon(ctx, draft, width, height, false);
    ctx.strokeStyle = "#f5b942";
    ctx.lineWidth = 1.8;
    ctx.setLineDash([6, 4]);
    ctx.stroke();
    ctx.setLineDash([]);
    draft.forEach((point) => {
      const canvasPoint = toCanvas(point, width, height);
      ctx.fillStyle = "#fbbf24";
      ctx.beginPath();
      ctx.arc(canvasPoint.x, canvasPoint.y, 3.4, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  const hits: WorldHit[] = [];
  const vitality = lifeFactor(state.scores.happiness, state.scores.health) * (state.crisis ? 0.45 : state.strained ? 0.7 : 1);
  const people: CitizenSpec[] = [];
  const centroid = polygonCentroid(polygon);

  DISTRICT_NODES.forEach((node, index) => {
    let nx = centroid.x + node.ox;
    let ny = centroid.y + node.oy;
    if (!pointInPolygon(nx, ny, polygon)) {
      nx = centroid.x + node.ox * 0.45;
      ny = centroid.y + node.oy * 0.45;
    }
    const point = toCanvas({ x: nx, y: ny }, width, height);
    if (state.showDistricts) {
      const selected = state.selectedDomain === node.id || state.hoverDomain === node.id;
      ctx.fillStyle = selected ? "rgba(0, 229, 255, 0.28)" : "rgba(8, 28, 48, 0.8)";
      ctx.strokeStyle = selected ? "#eef7ff" : node.glow;
      ctx.lineWidth = selected ? 2 : 1.3;
      ctx.beginPath();
      ctx.rect(point.x - 16, point.y - 12, 32, 22);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#eef7ff";
      ctx.font = compact ? "700 8px ui-monospace, monospace" : "700 9px ui-monospace, monospace";
      ctx.textAlign = "center";
      ctx.fillText(node.label, point.x, point.y + 3);
      hits.push({
        kind: "domain",
        domainId: node.id,
        x: point.x - 18,
        y: point.y - 16,
        w: 36,
        h: 30,
      });
    }

    const count = Math.round(2 + vitality * 2);
    for (let i = 0; i < count; i += 1) {
      const travel = (frame * (0.008 + vitality * 0.006) + i * 0.27 + index * 0.1) % 1;
      const px = point.x + Math.cos(travel * Math.PI * 2) * (compact ? 16 : 20);
      const py = point.y + 18 + Math.sin(travel * Math.PI * 2) * 6;
      people.push(
        makeCitizen(
          index * 8 + i,
          px,
          py,
          compact ? 0.92 : 1.08,
          Math.cos(travel * Math.PI * 2) >= 0 ? 1 : -1,
          frame * 0.2 + i,
          i % 3 === 0 ? "converse" : "walk",
        ),
      );
    }
  });

  drawCitizens(ctx, people);

  const presetLabel = (
    state.regionName.trim() ||
    (state.regionPreset === "custom-drawn"
      ? "CUSTOM BORDER"
      : (REGION_PRESETS.find((preset) => preset.id === state.regionPreset)?.label ?? "REGION"))
  ).toUpperCase();
  const population = Math.round(180000 + state.scores.happiness * 1200 + state.scores.health * 900);
  drawViewportStrain(ctx, width, height, frame, state);
  drawScopeHud(
    ctx,
    width,
    height,
    `HOLO // ${presetLabel}`,
    state.scores,
    population,
    frame,
    state.heat,
    {
      solvedCount: state.solvedCount,
      stability: state.stability,
      strained: state.strained,
      crisis: state.crisis,
    },
  );

  return hits;
}

export function canvasToBorderPoint(
  x: number,
  y: number,
  width: number,
  height: number,
): BorderPoint {
  return {
    x: Math.max(0, Math.min(1, (x - 18) / Math.max(1, width - 36))),
    y: Math.max(0, Math.min(1, (y - 78) / Math.max(1, height - 108))),
  };
}
