import { GLOBAL_ZONES } from "../data/catalog";
import type { GlobalZoneId } from "../types";
import { drawBackdrop, drawScopeHud } from "./canvasChrome";
import { drawViewportStrain, thrivingGlow } from "./viewportFx";
import { drawCitizens, lifeFactor, makeCitizen, type CitizenSpec } from "./citizens";
import {
  LANDMASSES,
  ZONE_ANCHORS,
  ZONE_HUBS,
  projectGlobe,
  type GlobeView,
} from "./geography";
import type { WorldDrawState, WorldHit } from "./worldTypes";

function drawProjectedRing(
  ctx: CanvasRenderingContext2D,
  ring: Array<{ lon: number; lat: number }>,
  view: GlobeView,
  fill: string | null,
  stroke: string,
  lineWidth: number,
): void {
  const projected = ring.map((point) => projectGlobe(point.lon, point.lat, view));
  const visible = projected.filter((point) => point.visible);
  if (visible.length < 2) return;

  ctx.beginPath();
  let started = false;
  for (const point of projected) {
    if (!point.visible) {
      started = false;
      continue;
    }
    if (!started) {
      ctx.moveTo(point.x, point.y);
      started = true;
    } else {
      ctx.lineTo(point.x, point.y);
    }
  }
  if (fill && visible.length >= 3) {
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
  }
  ctx.strokeStyle = stroke;
  ctx.lineWidth = lineWidth;
  ctx.stroke();
}

export function drawGlobe(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  frame: number,
  state: WorldDrawState,
): { hits: WorldHit[]; globe: GlobeView } {
  const compact = width < 420;
  drawBackdrop(ctx, width, height, frame, state.heat);

  const view: GlobeView = {
    cx: width * 0.5,
    cy: height * (compact ? 0.6 : 0.56),
    r: Math.min(width * 0.42, (height - 92) * 0.46),
    rotLon: state.globeSpin,
    rotLat: 18,
  };

  ctx.save();
  ctx.translate(view.cx, view.cy);
  ctx.rotate(frame * 0.002);
  ctx.strokeStyle = "rgba(56, 189, 248, 0.22)";
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.ellipse(0, 0, view.r * 1.28, view.r * 0.42, 0.35, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = "rgba(245, 185, 66, 0.28)";
  ctx.beginPath();
  ctx.ellipse(0, 0, view.r * 1.46, view.r * 0.5, -0.4, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  const ocean = ctx.createRadialGradient(
    view.cx - view.r * 0.28,
    view.cy - view.r * 0.32,
    view.r * 0.1,
    view.cx,
    view.cy,
    view.r,
  );
  ocean.addColorStop(0, "#12324c");
  ocean.addColorStop(0.55, "#0a2236");
  ocean.addColorStop(1, "#06101c");
  ctx.fillStyle = ocean;
  ctx.beginPath();
  ctx.arc(view.cx, view.cy, view.r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(0, 229, 255, 0.7)";
  ctx.lineWidth = 1.6;
  ctx.stroke();

  ctx.save();
  ctx.beginPath();
  ctx.arc(view.cx, view.cy, view.r - 0.5, 0, Math.PI * 2);
  ctx.clip();

  ctx.strokeStyle = "rgba(125, 211, 252, 0.22)";
  ctx.lineWidth = 1;
  for (let lat = -60; lat <= 60; lat += 30) {
    ctx.beginPath();
    let started = false;
    for (let lon = -180; lon <= 180; lon += 6) {
      const point = projectGlobe(lon, lat, view);
      if (!point.visible) {
        started = false;
        continue;
      }
      if (!started) {
        ctx.moveTo(point.x, point.y);
        started = true;
      } else {
        ctx.lineTo(point.x, point.y);
      }
    }
    ctx.stroke();
  }
  for (let lon = -180; lon < 180; lon += 30) {
    ctx.beginPath();
    let started = false;
    for (let lat = -80; lat <= 80; lat += 4) {
      const point = projectGlobe(lon, lat, view);
      if (!point.visible) {
        started = false;
        continue;
      }
      if (!started) {
        ctx.moveTo(point.x, point.y);
        started = true;
      } else {
        ctx.lineTo(point.x, point.y);
      }
    }
    ctx.stroke();
  }

  for (const land of LANDMASSES) {
    const closed = state.closedZones.includes(land.zone);
    drawProjectedRing(
      ctx,
      land.ring,
      view,
      closed ? "rgba(40, 18, 16, 0.72)" : state.thriving ? "rgba(22, 110, 88, 0.86)" : "rgba(34, 92, 78, 0.78)",
      closed ? "rgba(251, 113, 133, 0.95)" : thrivingGlow(state),
      closed ? 1.8 : 1.2,
    );
  }

  for (const zone of GLOBAL_ZONES) {
    if (!state.closedZones.includes(zone.id)) continue;
    const anchor = ZONE_ANCHORS[zone.id];
    const point = projectGlobe(anchor.lon, anchor.lat, view);
    if (!point.visible) continue;
    const pulse = 10 + 3 * Math.abs(Math.sin(frame * 0.06));
    ctx.strokeStyle = "rgba(245, 185, 66, 0.95)";
    ctx.lineWidth = 1.6;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.arc(point.x, point.y, pulse + 8, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = "#fb7185";
    ctx.font = compact ? "700 8px ui-monospace, monospace" : "700 9px ui-monospace, monospace";
    ctx.textAlign = "center";
    ctx.fillText("SEALED", point.x, point.y - pulse - 12);
  }

  const vitality = lifeFactor(state.scores.happiness, state.scores.health) * (state.crisis ? 0.45 : state.strained ? 0.7 : 1);
  const people: CitizenSpec[] = [];
  ZONE_HUBS.forEach((hub, index) => {
    if (state.closedZones.includes(hub.zone)) return;
    const point = projectGlobe(hub.lon, hub.lat, view);
    if (!point.visible) return;
    const pulse = 0.45 + 0.4 * Math.abs(Math.sin(frame * 0.07 + index));
    ctx.fillStyle = `rgba(251, 191, 36, ${pulse.toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(point.x, point.y, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(238, 247, 255, 0.7)";
    ctx.beginPath();
    ctx.arc(point.x, point.y, 6.5, 0, Math.PI * 2);
    ctx.stroke();
    if (!compact || index % 2 === 0) {
      people.push(
        makeCitizen(
          index,
          point.x + 8,
          point.y + 10,
          compact ? 0.78 : 0.9,
          index % 2 === 0 ? 1 : -1,
          frame * (0.16 + vitality * 0.06) + index,
          "walk",
        ),
      );
    }
  });
  drawCitizens(ctx, people);
  ctx.restore();

  const hits: WorldHit[] = GLOBAL_ZONES.map((zone) => {
    const anchor = ZONE_ANCHORS[zone.id];
    const point = projectGlobe(anchor.lon, anchor.lat, view);
    return {
      kind: "zone" as const,
      zoneId: zone.id as GlobalZoneId,
      x: point.x - 16,
      y: point.y - 16,
      w: 32,
      h: 32,
    };
  });

  const open = 6 - state.closedZones.length;
  const population = Math.round(
    (820 + state.scores.happiness * 9 + state.scores.health * 7) * (open / 6) * 18,
  );
  drawViewportStrain(ctx, width, height, frame, state);
  drawScopeHud(
    ctx,
    width,
    height,
    "HOLO // GLOBAL ORBIT",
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

  return { hits, globe: view };
}
