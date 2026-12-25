import type { DifficultyId, ResourcePool, WorldTypeId } from "../types";
import { defaultResourcePool } from "../sim/resources";

export const DIFFICULTY_IDS: DifficultyId[] = ["easy", "medium", "hard"];

export const DIFFICULTIES: Array<{
  id: DifficultyId;
  label: string;
  badge: string;
  summary: string;
}> = [
  {
    id: "easy",
    label: "Easy",
    badge: "Easy · Guided",
    summary:
      "Larger starting cushion, milder wildcards, and always-on advisor clues for every open constraint.",
  },
  {
    id: "medium",
    label: "Medium",
    badge: "Medium · Balanced",
    summary:
      "Standard resources and wildcard intensity. Ask for a clue when a constraint or wildcard is unclear.",
  },
  {
    id: "hard",
    label: "Hard",
    badge: "Hard · Expert",
    summary:
      "Tighter pool, tougher wildcards, and locked hints. Deduce the winning mix from telemetry and ripple previews.",
  },
];

export function isDifficultyId(value: unknown): value is DifficultyId {
  return value === "easy" || value === "medium" || value === "hard";
}

export function difficultyLabel(id: DifficultyId): string {
  return DIFFICULTIES.find((item) => item.id === id)?.badge ?? "Medium · Balanced";
}

export function difficultyPoolFactor(id: DifficultyId): number {
  if (id === "easy") return 1.25;
  if (id === "hard") return 0.8;
  return 1;
}

export function difficultyShockFactor(id: DifficultyId): number {
  if (id === "easy") return 0.7;
  if (id === "hard") return 1.35;
  return 1;
}

export function scaledDefaultPool(worldType: WorldTypeId, difficulty: DifficultyId): ResourcePool {
  const base = defaultResourcePool(worldType);
  const factor = difficultyPoolFactor(difficulty);
  return {
    compute: Math.round(base.compute * factor * 10) / 10,
    power: Math.round(base.power * factor * 10) / 10,
    capital: Math.round(base.capital * factor * 10) / 10,
    talent: Math.round(base.talent * factor * 10) / 10,
    future: [],
  };
}
