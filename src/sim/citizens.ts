export type CitizenStyle = "coat" | "fitted" | "tailored";
export type CitizenPose = "walk" | "stand" | "converse";

export type CitizenSpec = {
  x: number;
  y: number;
  scale: number;
  facing: 1 | -1;
  phase: number;
  height: number;
  style: CitizenStyle;
  pose: CitizenPose;
  cloth: string;
  pants: string;
  skin: string;
  hair: string;
};

const SKIN_TONES = ["#f0d2b6", "#ddb08a", "#c48a5a", "#8d5a38", "#e8c4a4", "#a56b45"];
const HAIR_TONES = ["#1c1917", "#2c2118", "#111827", "#3f3a36", "#292524"];
const COAT_TONES = ["#3e4c5e", "#35485c", "#4a433c", "#2f4254", "#3f4654"];
const FITTED_TONES = ["#2f5c58", "#3a5270", "#4a3d52", "#3d5348", "#345066"];
const TAILORED_TONES = ["#6d7a8a", "#7a7368", "#5d6b7c", "#6a645c", "#738090"];
const PANT_TONES = ["#4a5564", "#52483f", "#3f5164", "#4a463f"];
const CITIZEN_STYLES: CitizenStyle[] = ["coat", "fitted", "tailored"];

function citizenStyle(index: number): CitizenStyle {
  return CITIZEN_STYLES[index % CITIZEN_STYLES.length];
}

function citizenCloth(style: CitizenStyle, index: number): string {
  if (style === "coat") return COAT_TONES[index % COAT_TONES.length];
  if (style === "fitted") return FITTED_TONES[index % FITTED_TONES.length];
  return TAILORED_TONES[index % TAILORED_TONES.length];
}

export function makeCitizen(
  index: number,
  x: number,
  y: number,
  scale: number,
  facing: 1 | -1,
  phase: number,
  pose: CitizenPose,
): CitizenSpec {
  const style = citizenStyle(index);
  return {
    x,
    y,
    scale,
    facing,
    phase,
    height: 0.9 + ((index * 17) % 11) * 0.02,
    style,
    pose,
    cloth: citizenCloth(style, index),
    pants: PANT_TONES[index % PANT_TONES.length],
    skin: SKIN_TONES[index % SKIN_TONES.length],
    hair: HAIR_TONES[(index * 3) % HAIR_TONES.length],
  };
}

function fillLimb(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  thickness: number,
  color: string,
): void {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.max(0.001, Math.hypot(dx, dy));
  const nx = (-dy / len) * (thickness / 2);
  const ny = (dx / len) * (thickness / 2);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x1 + nx, y1 + ny);
  ctx.lineTo(x2 + nx, y2 + ny);
  ctx.lineTo(x2 - nx, y2 - ny);
  ctx.lineTo(x1 - nx, y1 - ny);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x1, y1, thickness / 2, 0, Math.PI * 2);
  ctx.arc(x2, y2, thickness / 2, 0, Math.PI * 2);
  ctx.fill();
}

function torsoPath(
  ctx: CanvasRenderingContext2D,
  s: number,
  shoulder: number,
  waist: number,
  hip: number,
  hem: number,
): void {
  ctx.beginPath();
  ctx.moveTo(-shoulder * 0.92 * s, -13.35 * s);
  ctx.quadraticCurveTo(-shoulder * 1.02 * s, -13.85 * s, -shoulder * 0.42 * s, -14.05 * s);
  ctx.quadraticCurveTo(0.05 * s, -14.18 * s, shoulder * 0.48 * s, -14.02 * s);
  ctx.quadraticCurveTo(shoulder * 1.04 * s, -13.82 * s, shoulder * 0.96 * s, -13.28 * s);
  ctx.quadraticCurveTo(shoulder * 0.78 * s, -11.7 * s, waist * s, -10.15 * s);
  ctx.quadraticCurveTo(hip * 1.04 * s, -8.85 * s, hip * 0.88 * s, hem * s);
  ctx.quadraticCurveTo(0, hem * s - 0.18 * s, -hip * 0.88 * s, hem * s);
  ctx.quadraticCurveTo(-hip * 1.04 * s, -8.85 * s, -waist * s, -10.15 * s);
  ctx.quadraticCurveTo(-shoulder * 0.78 * s, -11.7 * s, -shoulder * 0.92 * s, -13.35 * s);
  ctx.closePath();
}

export function drawCitizen(ctx: CanvasRenderingContext2D, spec: CitizenSpec): void {
  const s = spec.scale * spec.height;
  const walk = spec.pose === "walk";
  const converse = spec.pose === "converse";
  const stride = walk ? Math.sin(spec.phase) : converse ? 0.1 : 0.03;
  const frontLift = walk ? Math.max(0, Math.sin(spec.phase)) * 1.45 : 0;
  const backLift = walk ? Math.max(0, Math.sin(spec.phase + Math.PI)) * 1.45 : 0;
  const armSwing = walk ? Math.sin(spec.phase) * 1.85 : converse ? 0.95 : 0.18;
  const bob = walk ? Math.abs(Math.sin(spec.phase)) * 0.42 : Math.sin(spec.phase * 0.65) * 0.06;
  const shoulder = spec.style === "coat" ? 2.62 : spec.style === "fitted" ? 2.28 : 2.48;
  const waist = spec.style === "coat" ? 1.78 : spec.style === "fitted" ? 1.42 : 1.58;
  const hip = spec.style === "coat" ? 2.05 : spec.style === "fitted" ? 1.68 : 1.82;
  const hem = spec.style === "coat" ? -5.35 : spec.style === "fitted" ? -8.05 : -7.55;
  const rim = spec.style === "tailored" ? "rgba(248, 250, 252, 0.82)" : "rgba(125, 211, 252, 0.86)";
  const legW = 1.22 * s;
  const armW = 0.92 * s;

  ctx.save();
  ctx.translate(spec.x, spec.y - bob * s);
  ctx.scale(spec.facing, 1);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  ctx.fillStyle = "rgba(2, 8, 18, 0.48)";
  ctx.beginPath();
  ctx.ellipse(0.15 * s, 0.55 * s, 4.3 * s, 1.15 * s, 0, 0, Math.PI * 2);
  ctx.fill();

  const backHipX = -0.38 * s;
  const frontHipX = 0.5 * s;
  const hipY = -8.15 * s;
  const backKneeX = (-0.42 - stride * 0.85) * s;
  const backKneeY = (-4.35 - backLift * 0.25) * s;
  const backFootX = (-0.18 - stride * 3.05) * s;
  const backFootY = -backLift * s;
  const frontKneeX = (0.62 + stride * 0.9) * s;
  const frontKneeY = (-4.35 - frontLift * 0.25) * s;
  const frontFootX = (0.78 + stride * 3.15) * s;
  const frontFootY = -frontLift * s;

  fillLimb(
    ctx,
    -shoulder * 0.92 * s,
    -12.85 * s,
    (-shoulder * 0.78 - armSwing * 1.15) * s,
    -8.35 * s,
    armW,
    spec.cloth,
  );
  fillLimb(ctx, backHipX, hipY, backKneeX, backKneeY, legW, spec.pants);
  fillLimb(ctx, backKneeX, backKneeY, backFootX, backFootY, legW * 0.9, spec.pants);
  fillLimb(ctx, frontHipX, hipY, frontKneeX, frontKneeY, legW, spec.pants);
  fillLimb(ctx, frontKneeX, frontKneeY, frontFootX, frontFootY, legW * 0.9, spec.pants);

  ctx.fillStyle = "#1b2430";
  ctx.beginPath();
  ctx.ellipse(backFootX, backFootY + 0.12 * s, 0.82 * s, 0.3 * s, 0.12, 0, Math.PI * 2);
  ctx.ellipse(frontFootX, frontFootY + 0.12 * s, 0.82 * s, 0.3 * s, -0.12, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = spec.cloth;
  torsoPath(ctx, s, shoulder, waist, hip, hem);
  ctx.fill();

  ctx.fillStyle = "rgba(2, 8, 18, 0.2)";
  ctx.beginPath();
  ctx.moveTo(-0.08 * s, -13.9 * s);
  ctx.lineTo(-shoulder * s, -13.55 * s);
  ctx.quadraticCurveTo(-shoulder * 0.86 * s, -11.85 * s, -waist * s, -10.05 * s);
  ctx.quadraticCurveTo(-hip * 0.98 * s, -8.7 * s, -hip * 0.92 * s, hem * s);
  ctx.lineTo(-0.04 * s, hem * s);
  ctx.closePath();
  ctx.fill();

  if (spec.style === "coat") {
    ctx.strokeStyle = "rgba(226, 232, 240, 0.4)";
    ctx.lineWidth = 0.38 * s;
    ctx.beginPath();
    ctx.moveTo(0.08 * s, -13.35 * s);
    ctx.lineTo(0.16 * s, hem * s + 0.15 * s);
    ctx.stroke();
  }

  const gesture = converse ? 1.45 : 0;
  const handX = (shoulder * 0.72 + armSwing * 1.2) * s;
  const handY = (-8.2 - gesture) * s;
  fillLimb(ctx, shoulder * 0.9 * s, -12.8 * s, handX, handY, armW, spec.cloth);
  ctx.fillStyle = spec.skin;
  ctx.beginPath();
  ctx.arc(handX, handY, 0.42 * s, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = spec.skin;
  ctx.fillRect(-0.34 * s, -14.55 * s, 0.72 * s, 1.05 * s);
  ctx.beginPath();
  ctx.ellipse(0.16 * s, -15.85 * s, 1.38 * s, 1.68 * s, 0.02, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = spec.hair;
  ctx.beginPath();
  ctx.ellipse(0.02 * s, -16.55 * s, 1.42 * s, 1.02 * s, -0.06, Math.PI * 1.05, Math.PI * 2.02);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(-0.82 * s, -15.9 * s, 0.5 * s, 1.05 * s, 0.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = rim;
  ctx.lineWidth = Math.max(0.65, 0.38 * s);
  torsoPath(ctx, s, shoulder, waist, hip, hem);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(0.16 * s, -15.85 * s, 1.38 * s, 1.68 * s, 0.02, -0.15, 1.25);
  ctx.stroke();

  ctx.restore();
}

export function drawCitizens(ctx: CanvasRenderingContext2D, people: CitizenSpec[]): void {
  people
    .slice()
    .sort((a, b) => a.y - b.y)
    .forEach((person) => drawCitizen(ctx, person));
}

export function lifeFactor(happiness: number, health: number): number {
  return Math.max(0.35, Math.min(1, (happiness + health) / 180));
}
