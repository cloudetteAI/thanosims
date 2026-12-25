import type { WorldDrawState } from "./worldTypes";

export function drawViewportStrain(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  frame: number,
  state: WorldDrawState,
): void {
  if (!state.strained && !state.crisis && !state.wildcardActive) return;
  const pulse = 0.12 + 0.16 * Math.abs(Math.sin(frame * (state.wildcardActive ? 0.16 : state.crisis ? 0.12 : 0.07)));
  ctx.fillStyle = state.wildcardActive
    ? `rgba(244, 114, 182, ${pulse.toFixed(2)})`
    : state.crisis
      ? `rgba(251, 113, 133, ${pulse.toFixed(2)})`
      : `rgba(245, 185, 66, ${pulse.toFixed(2)})`;
  ctx.fillRect(0, 0, width, height);

  if (state.crisis && Math.floor(frame / 8) % 2 === 0) {
    ctx.fillStyle = "rgba(2, 8, 18, 0.18)";
    ctx.fillRect(0, 0, width, height);
  }
}

export function thrivingGlow(state: WorldDrawState): string {
  if (state.crisis) return "rgba(251, 113, 133, 0.55)";
  if (state.strained) return "rgba(245, 185, 66, 0.5)";
  if (state.thriving) return "rgba(52, 211, 153, 0.55)";
  return "rgba(125, 211, 252, 0.35)";
}
