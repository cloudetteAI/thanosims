import { HABITAT_DECKS } from "../data/catalog";
import type { DeckId, HabitatChassis } from "../types";
import { drawBackdrop, drawScopeHud } from "./canvasChrome";
import { drawViewportStrain, thrivingGlow } from "./viewportFx";
import { drawCitizens, lifeFactor, makeCitizen, type CitizenSpec } from "./citizens";
import type { WorldDrawState, WorldHit } from "./worldTypes";

type DeckBox = {
  id: DeckId;
  x: number;
  y: number;
  w: number;
  h: number;
};

function deckLayout(
  chassis: HabitatChassis,
  width: number,
  height: number,
): DeckBox[] {
  const compact = width < 420;
  if (chassis === "silo") {
    const left = width * 0.28;
    const deckW = width * 0.44;
    const top = Math.max(height * 0.28, 96);
    const deckH = (height * 0.58) / 6;
    return HABITAT_DECKS.map((deck, index) => ({
      id: deck.id,
      x: left,
      y: top + index * deckH,
      w: deckW,
      h: deckH - 4,
    }));
  }
  if (chassis === "orbital") {
    const cx = width * 0.5;
    const cy = height * 0.6;
    const rx = width * (compact ? 0.34 : 0.32);
    const ry = height * 0.2;
    return HABITAT_DECKS.map((deck, index) => {
      const angle = -Math.PI / 2 + (index / HABITAT_DECKS.length) * Math.PI * 2;
      return {
        id: deck.id,
        x: cx + Math.cos(angle) * rx - 34,
        y: cy + Math.sin(angle) * ry - 16,
        w: 68,
        h: 32,
      };
    });
  }

  const left = width * 0.12;
  const right = width * 0.88;
  const top = Math.max(height * 0.38, 122);
  const deckH = (height * 0.46) / 3;
  const mid = (left + right) / 2;
  return [
    { id: "bridge", x: mid - width * 0.16, y: top - deckH * 0.72, w: width * 0.32, h: deckH * 0.7 },
    { id: "culture", x: left + 18, y: top, w: (right - left) * 0.46, h: deckH - 6 },
    { id: "care", x: mid + 8, y: top, w: (right - left) * 0.42, h: deckH - 6 },
    { id: "bio", x: left + 18, y: top + deckH, w: (right - left) * 0.46, h: deckH - 6 },
    { id: "compute", x: mid + 8, y: top + deckH, w: (right - left) * 0.42, h: deckH - 6 },
    { id: "power", x: left + 28, y: top + deckH * 2, w: right - left - 56, h: deckH - 4 },
  ];
}

function drawHull(
  ctx: CanvasRenderingContext2D,
  chassis: HabitatChassis,
  width: number,
  height: number,
  frame: number,
): void {
  ctx.strokeStyle = "rgba(125, 211, 252, 0.9)";
  ctx.fillStyle = "rgba(8, 24, 40, 0.72)";
  ctx.lineWidth = 2;
  if (chassis === "silo") {
    const x = width * 0.24;
    const y = Math.max(height * 0.24, 88);
    const w = width * 0.52;
    const h = height * 0.66;
    ctx.beginPath();
    ctx.moveTo(x, y + 18);
    ctx.lineTo(x + w * 0.5, y);
    ctx.lineTo(x + w, y + 18);
    ctx.lineTo(x + w, y + h);
    ctx.lineTo(x, y + h);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    return;
  }
  if (chassis === "orbital") {
    ctx.beginPath();
    ctx.ellipse(width * 0.5, height * 0.6, width * 0.38, height * 0.26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(width * 0.5, height * 0.6, width * 0.16, height * 0.1, 0, 0, Math.PI * 2);
    ctx.stroke();
    return;
  }

  const left = width * 0.08;
  const right = width * 0.92;
  const top = Math.max(height * 0.26, 92);
  const bottom = height * 0.88;
  ctx.beginPath();
  ctx.moveTo(left + 28, top);
  ctx.lineTo(right - 70, top);
  ctx.quadraticCurveTo(right - 18, top + 8, right - 8, height * 0.5);
  ctx.quadraticCurveTo(right - 18, bottom - 8, right - 70, bottom);
  ctx.lineTo(left + 36, bottom);
  ctx.quadraticCurveTo(left, height * 0.52, left + 28, top);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  const glow = 0.45 + 0.35 * Math.abs(Math.sin(frame * 0.07));
  ctx.fillStyle = `rgba(251, 191, 36, ${glow.toFixed(2)})`;
  ctx.beginPath();
  ctx.moveTo(right - 18, height * 0.46);
  ctx.lineTo(right + 6, height * 0.5);
  ctx.lineTo(right - 18, height * 0.54);
  ctx.closePath();
  ctx.fill();
}

export function drawHabitat(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  frame: number,
  state: WorldDrawState,
): WorldHit[] {
  const compact = width < 420;
  drawBackdrop(ctx, width, height, frame, state.heat);
  drawHull(ctx, state.habitatChassis, width, height, frame);

  const decks = deckLayout(state.habitatChassis, width, height);
  const hits: WorldHit[] = [];
  const people: CitizenSpec[] = [];
  const vitality = lifeFactor(state.scores.happiness, state.scores.health) * (state.crisis ? 0.45 : state.strained ? 0.7 : 1);

  decks.forEach((deck, index) => {
    const mode = state.deckModes[deck.id];
    const selected = state.hoverDeck === deck.id;
    const sealed = mode === "sealed";
    ctx.fillStyle = sealed
      ? "rgba(40, 16, 16, 0.78)"
      : mode === "expanded"
        ? "rgba(0, 229, 255, 0.16)"
        : "rgba(8, 28, 48, 0.78)";
    ctx.strokeStyle = sealed ? "#fb7185" : selected ? "#eef7ff" : thrivingGlow(state);
    ctx.lineWidth = sealed || selected ? 2 : 1.2;
    ctx.beginPath();
    ctx.rect(deck.x, deck.y, deck.w, deck.h);
    ctx.fill();
    ctx.stroke();

    if (sealed) {
      ctx.strokeStyle = "rgba(245, 185, 66, 0.9)";
      ctx.setLineDash([5, 4]);
      ctx.strokeRect(deck.x + 3, deck.y + 3, deck.w - 6, deck.h - 6);
      ctx.setLineDash([]);
    }

    const label = HABITAT_DECKS.find((item) => item.id === deck.id)?.short ?? deck.id;
    ctx.fillStyle = sealed ? "#fb7185" : "#eef7ff";
    ctx.font = compact ? "700 8px ui-monospace, monospace" : "700 9px ui-monospace, monospace";
    ctx.textAlign = "left";
    ctx.fillText(`${label} // ${mode.toUpperCase()}`, deck.x + 6, deck.y + 12);

    hits.push({
      kind: "deck",
      deckId: deck.id,
      x: deck.x,
      y: deck.y,
      w: deck.w,
      h: deck.h,
    });

    if (sealed) return;
    const count = Math.round((mode === "expanded" ? 4 : 3) + vitality * 2);
    for (let i = 0; i < count; i += 1) {
      const travel = (frame * (0.01 + vitality * 0.008) + i * 0.23 + index * 0.11) % 1;
      const goingRight = i % 2 === 0;
      const px = deck.x + 14 + (goingRight ? travel : 1 - travel) * (deck.w - 28);
      const py = deck.y + deck.h - 6;
      people.push(
        makeCitizen(
          index * 10 + i,
          px,
          py,
          compact ? 0.78 : 0.92,
          goingRight ? 1 : -1,
          frame * 0.2 + i,
          i === 0 ? "stand" : "walk",
        ),
      );
    }
  });

  drawCitizens(ctx, people);

  const chassisLabel =
    state.habitatChassis === "silo"
      ? "HOLO // LUNAR SILO"
      : state.habitatChassis === "orbital"
        ? "HOLO // ORBITAL STATION"
        : "HOLO // ARCOLOGY CUTAWAY";
  drawViewportStrain(ctx, width, height, frame, state);
  drawScopeHud(
    ctx,
    width,
    height,
    chassisLabel,
    state.scores,
    state.habitatPopulation,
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
