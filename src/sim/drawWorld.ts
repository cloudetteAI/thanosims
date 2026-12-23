import { drawGlobe } from "./drawGlobe";
import { drawHabitat } from "./drawHabitat";
import { drawRegion } from "./drawRegion";
import { unprojectGlobe, zoneAt } from "./geography";
import type { DrawResult, WorldDrawState, WorldHit } from "./worldTypes";
import type { DomainId, GlobalZoneId } from "../types";

export type { DrawResult, WorldDrawState, WorldHit } from "./worldTypes";
export { canvasToBorderPoint } from "./drawRegion";

export function drawWorld(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  frame: number,
  state: WorldDrawState,
): DrawResult {
  if (state.worldType === "global") {
    return drawGlobe(ctx, width, height, frame, state);
  }
  if (state.worldType === "isolated") {
    return { hits: drawRegion(ctx, width, height, frame, state), globe: null };
  }
  return { hits: drawHabitat(ctx, width, height, frame, state), globe: null };
}

export function hitTestWorld(
  result: DrawResult,
  x: number,
  y: number,
): WorldHit | null {
  if (result.globe) {
    const geo = unprojectGlobe(x, y, result.globe);
    if (geo) {
      return {
        kind: "zone",
        zoneId: zoneAt(geo.lon, geo.lat),
        x,
        y,
        w: 1,
        h: 1,
      };
    }
  }

  for (let i = result.hits.length - 1; i >= 0; i -= 1) {
    const hit = result.hits[i];
    if (hit.kind === "zone") continue;
    if (x >= hit.x && x <= hit.x + hit.w && y >= hit.y && y <= hit.y + hit.h) {
      return hit;
    }
  }
  return null;
}

export function hitDomain(hit: WorldHit | null): DomainId | null {
  return hit?.kind === "domain" ? hit.domainId : null;
}

export function hitZone(hit: WorldHit | null): GlobalZoneId | null {
  return hit?.kind === "zone" ? hit.zoneId : null;
}
