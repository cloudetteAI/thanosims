import type { DifficultyId, SimState } from "../types";
import { getWildcard } from "../data/wildcards";
import { computeRedistributionUnlocked, hasPowerRegrid } from "./inventions";
import { evaluateLogic } from "./logic";
import { evaluateResources, solvedCount } from "./resources";

export function cluesAvailable(difficulty: DifficultyId, requested: boolean): boolean {
  if (difficulty === "easy") return true;
  if (difficulty === "medium") return requested;
  return false;
}

export function logicClues(sim: SimState): string[] {
  const logic = evaluateLogic(sim);
  const clues: string[] = [];
  const resources = evaluateResources(sim);
  if (solvedCount(sim) < 12) {
    clues.push("Solve more domain scenarios. The charter threshold is 12, and a full clear is 15.");
  }
  if (resources.depleted) {
    clues.push("A resource line is depleted. Unsolve a high-drain response, retune its cost, or add future capacity.");
  }
  if (logic.environment < 70) {
    clues.push(
      hasPowerRegrid(sim)
        ? "Environment Health is still below 70. Solve feeding or power scenarios, lower heat, or invent an ecological blueprint."
        : "Environment Health is below 70. Invent the State-Owned High-Efficiency Power Regrid, restore renewable baseload, or lower decision heat.",
    );
  }
  for (const conflict of logic.conflicts) {
    if (conflict.id === "compute-without-clean-power") {
      clues.push("Clear the clean-power conflict by switching to solar or thermal-reuse power, or by inventing the Power Regrid.");
    } else if (conflict.id === "heat-ecology") {
      clues.push("High heat is straining ecology. Drop heat below 80 or raise Environment Health above 70.");
    } else if (conflict.id === "compute-bottleneck") {
      clues.push("Invent a Compute Redistribution solution in the Invention Lab, then rebalance domain shares.");
    } else if (conflict.id === "uneven-compute-shares") {
      clues.push("Raise the starved domain above a 12% compute share on the Redistribution panel.");
    } else if (conflict.id === "food-without-power") {
      clues.push("Restore Power / Grid margin before keeping feeding solutions active.");
    }
  }
  if (!computeRedistributionUnlocked(sim) && resources.lines.find((line) => line.id === "compute")!.remaining < 20) {
    clues.push("Compute is tightening. A Compute Redistribution invention will unlock domain-level shifting.");
  }
  if (clues.length === 0) {
    clues.push("No open bottleneck is obvious. Check ripple previews before the next commit.");
  }
  return clues;
}

export function wildcardClue(wildcardId: string, difficulty: DifficultyId, sim: SimState): string {
  const wildcard = getWildcard(wildcardId);
  if (!wildcard) return "Read the telemetry and compare the resource cost of each choice.";
  if (difficulty === "hard") return wildcard.hardClue;
  if (wildcard.id === "cyberattack" || wildcard.id === "unknown-attack" || wildcard.id === "solar-storm") {
    if (hasPowerRegrid(sim)) {
      return `${wildcard.clue} The Power Regrid counter-move is available.`;
    }
  }
  if (wildcard.id === "cyberattack" || wildcard.id === "fiber-severance") {
    if (computeRedistributionUnlocked(sim)) {
      return `${wildcard.clue} Compute Redistribution is online.`;
    }
  }
  return wildcard.clue;
}
