import { SCENARIOS } from "../data/scenarios";
import type {
  DomainId,
  RadarScores,
  ResourceCost,
  ScenarioResponse,
  SimState,
  WorldScores,
} from "../types";
import {
  computeRedistributionUnlocked,
  hasPowerRegrid,
  inventionTotals,
} from "./inventions";
import { evaluateResources, findResponse, solvedCount } from "./resources";
import { computeScores, type ScoreOverlay } from "./scoring";
import { clamp } from "./text";

export const HEALTHY_ENVIRONMENT_THRESHOLD = 70;
export const CHARTER_SOLVED_THRESHOLD = 12;

export type LogicConflict = {
  id: string;
  title: string;
  detail: string;
};

export type LogicSynergy = {
  id: string;
  title: string;
  detail: string;
};

export type ConstraintCheck = {
  id: string;
  label: string;
  met: boolean;
  detail: string;
};

export type LogicEvaluation = {
  environment: number;
  conflicts: LogicConflict[];
  synergies: LogicSynergy[];
  constraints: ConstraintCheck[];
  healthy: boolean;
};

export type RipplePreview = {
  scores: WorldScores;
  remaining: ResourceCost;
  depleted: boolean;
  environment: number;
  conflicts: LogicConflict[];
  synergies: LogicSynergy[];
  newlyCleared: string[];
  newlyOpened: string[];
};

function solvedResponses(state: SimState): Array<{ domainId: DomainId; response: ScenarioResponse }> {
  const next: Array<{ domainId: DomainId; response: ScenarioResponse }> = [];
  for (const scenario of SCENARIOS) {
    const progress = state.scenarioProgress[scenario.id];
    if (!progress?.solved || !progress.responseId) continue;
    const response = findResponse(state, scenario.id, progress.responseId);
    if (!response) continue;
    next.push({ domainId: scenario.domainId, response });
  }
  return next;
}

function cleanPowerPolicy(state: SimState): boolean {
  return (
    state.domainSelections.power === "solar-micro" ||
    state.domainSelections.power === "thermal-reuse" ||
    hasPowerRegrid(state)
  );
}

export function computeEnvironment(state: SimState, scores: RadarScores): number {
  const resources = evaluateResources(state);
  const inventions = inventionTotals(state);
  const solved = solvedResponses(state);
  let environment = 46 + scores.health * 0.22 + scores.happiness * 0.08;

  if (state.domainSelections.power === "solar-micro") environment += 6;
  if (state.domainSelections.power === "thermal-reuse") environment += 5;
  if (state.domainSelections.power === "modular-nuclear") environment += 2;
  if (state.domainSelections.feeding === "vertical-kitchens") environment += 4;
  if (state.domainSelections.feeding === "regional-farms") environment += 6;
  if (state.infra.renewableBaseload) environment += 4;
  else environment -= 5;

  for (const item of solved) {
    if (item.domainId === "power" || item.domainId === "feeding") {
      environment += 1.4 + item.response.impact.health * 0.15;
    }
  }

  environment += inventions.environment;
  if (hasPowerRegrid(state)) environment += 4;
  if (state.heat >= 80) environment -= 8;
  else if (state.heat >= 65) environment -= 3;
  if (resources.depleted) environment -= 7;
  if (state.worldType === "global") environment -= state.closedZones.length * 1.6;
  if (state.worldType === "custom" && state.deckModes.bio === "sealed") environment -= 6;
  if (state.computeId === "ai-core" && !cleanPowerPolicy(state)) environment -= 5;

  return clamp(environment, 0, 100);
}

export function liveWorldScores(state: SimState, overlay?: ScoreOverlay): WorldScores {
  const radar = computeScores(state, overlay);
  const inventions = inventionTotals(state);
  const scores: RadarScores = {
    happiness: clamp(radar.happiness + inventions.happiness, 15, 99),
    health: clamp(radar.health + inventions.health, 15, 99),
    investment: clamp(radar.investment + inventions.investment, 15, 99),
  };
  return {
    ...scores,
    environment: computeEnvironment(state, scores),
  };
}

export function evaluateConflicts(state: SimState, environment: number): LogicConflict[] {
  const resources = evaluateResources(state);
  const computeLine = resources.lines.find((line) => line.id === "compute");
  const powerLine = resources.lines.find((line) => line.id === "power");
  const solved = solvedResponses(state);
  const computeHeavy = solved.filter((item) => item.response.cost.compute >= 8).length;
  const conflicts: LogicConflict[] = [];

  if (computeHeavy >= 2 && !cleanPowerPolicy(state)) {
    conflicts.push({
      id: "compute-without-clean-power",
      title: "Compute-heavy solutions without a clean power regrid",
      detail:
        "Two or more high-compute responses are active while the grid is neither clean nor regridded. Switch power policy, invent the Power Regrid, or retune those responses.",
    });
  }

  if (state.heat >= 80 && environment < HEALTHY_ENVIRONMENT_THRESHOLD) {
    conflicts.push({
      id: "heat-ecology",
      title: "High decision heat is straining ecological balance",
      detail:
        "Aggressive heat is pulling Environment Health below the healthy threshold. Lower heat or add an ecological invention.",
    });
  }

  if (
    computeLine &&
    computeLine.remaining / Math.max(computeLine.total, 1) < 0.12 &&
    !computeRedistributionUnlocked(state)
  ) {
    conflicts.push({
      id: "compute-bottleneck",
      title: "Compute bottleneck without redistribution",
      detail:
        "Compute remaining is below 12% of capacity. Invent a Compute Redistribution solution, then rebalance domain shares.",
    });
  }

  if (computeRedistributionUnlocked(state)) {
    const shares = state.computeShares;
    const tight = (Object.keys(shares) as DomainId[]).filter((domainId) => {
      const drain = solved
        .filter((item) => item.domainId === domainId)
        .reduce((sum, item) => sum + item.response.cost.compute, 0);
      return drain >= 8 && shares[domainId] < 12;
    });
    if (tight.length > 0) {
      conflicts.push({
        id: "uneven-compute-shares",
        title: "Domain compute shares leave a bottleneck",
        detail:
          "A high-compute domain is below a 12% share. Raise that domain on the Compute Redistribution panel.",
      });
    }
  }

  const feedingSolved = solved.some((item) => item.domainId === "feeding");
  if (feedingSolved && powerLine && powerLine.remaining <= 0) {
    conflicts.push({
      id: "food-without-power",
      title: "Food and water systems lack grid margin",
      detail:
        "Feeding responses are active while Power / Grid is depleted. Restore power capacity or retune the food response.",
    });
  }

  return conflicts;
}

export function evaluateSynergies(state: SimState): LogicSynergy[] {
  const solved = solvedResponses(state);
  const synergies: LogicSynergy[] = [];
  if (hasPowerRegrid(state) && solved.some((item) => item.response.cost.compute >= 8)) {
    synergies.push({
      id: "regrid-compute",
      title: "Power Regrid supports compute-heavy civic work",
      detail: "The regrid absorbs high-compute responses without opening the clean-power conflict.",
    });
  }
  if (
    solved.some((item) => item.domainId === "feeding") &&
    solved.some((item) => item.domainId === "health")
  ) {
    synergies.push({
      id: "food-health",
      title: "Food security reinforces preventive health",
      detail: "Solved feeding and health scenarios compound Environment and Health together.",
    });
  }
  if (computeRedistributionUnlocked(state) && state.computeAllocation >= 50) {
    synergies.push({
      id: "redistribution-civic-share",
      title: "Compute Redistribution is online",
      detail: "Domain shares can now clear bottlenecks that a single civic allocation cannot.",
    });
  }
  if (state.inventions.some((item) => item.target === "environment") && state.infra.renewableBaseload) {
    synergies.push({
      id: "eco-renewable",
      title: "Ecological invention pairs with renewable baseload",
      detail: "Restoration work holds more Environment Health when clean generation stays online.",
    });
  }
  return synergies;
}

export function evaluateLogic(state: SimState, overlay?: ScoreOverlay): LogicEvaluation {
  const scores = liveWorldScores(state, overlay);
  const resources = evaluateResources(state);
  const solved = solvedCount(state);
  const conflicts = evaluateConflicts(state, scores.environment);
  const synergies = evaluateSynergies(state);
  const scenarioMet = solved === 15 || solved >= CHARTER_SOLVED_THRESHOLD;
  const constraints: ConstraintCheck[] = [
    {
      id: "scenarios",
      label: "Domain scenarios solved",
      met: scenarioMet,
      detail:
        solved === 15
          ? "All 15 scenarios are solved."
          : `${solved} / 15 solved. Charter threshold is ${CHARTER_SOLVED_THRESHOLD} if the full set is still open.`,
    },
    {
      id: "resources",
      label: "Zero depleted resources",
      met: !resources.depleted,
      detail: resources.depleted
        ? "Compute, Power / Grid, Capital, or Talent is depleted or overdrawn."
        : "All four core resource lines remain at or above zero.",
    },
    {
      id: "environment",
      label: `Environment Health ≥ ${HEALTHY_ENVIRONMENT_THRESHOLD}`,
      met: scores.environment >= HEALTHY_ENVIRONMENT_THRESHOLD,
      detail: `Environment Health is ${scores.environment}.`,
    },
    {
      id: "conflicts",
      label: "Zero unresolved logic conflicts",
      met: conflicts.length === 0,
      detail:
        conflicts.length === 0
          ? "No cross-domain conflicts are open."
          : `${conflicts.length} conflict${conflicts.length === 1 ? "" : "s"} still open.`,
    },
  ];
  return {
    environment: scores.environment,
    conflicts,
    synergies,
    constraints,
    healthy: constraints.every((item) => item.met),
  };
}

export function previewResponse(
  state: SimState,
  scenarioId: string,
  responseId: string,
  overlay?: ScoreOverlay,
): RipplePreview | null {
  const response = findResponse(state, scenarioId, responseId);
  if (!response) return null;
  const before = evaluateLogic(state, overlay);
  const next: SimState = {
    ...state,
    scenarioProgress: {
      ...state.scenarioProgress,
      [scenarioId]: { solved: true, responseId },
    },
  };
  const after = evaluateLogic(next, overlay);
  const resources = evaluateResources(next);
  const remaining: ResourceCost = {
    compute: resources.lines.find((line) => line.id === "compute")?.remaining ?? 0,
    power: resources.lines.find((line) => line.id === "power")?.remaining ?? 0,
    capital: resources.lines.find((line) => line.id === "capital")?.remaining ?? 0,
    talent: resources.lines.find((line) => line.id === "talent")?.remaining ?? 0,
  };
  const beforeIds = new Set(before.conflicts.map((item) => item.id));
  const afterIds = new Set(after.conflicts.map((item) => item.id));
  return {
    scores: liveWorldScores(next, overlay),
    remaining,
    depleted: resources.depleted,
    environment: after.environment,
    conflicts: after.conflicts,
    synergies: after.synergies,
    newlyCleared: before.conflicts.filter((item) => !afterIds.has(item.id)).map((item) => item.title),
    newlyOpened: after.conflicts.filter((item) => !beforeIds.has(item.id)).map((item) => item.title),
  };
}

export function scenarioLogicNotes(scenarioId: string): string[] {
  const scenario = SCENARIOS.find((item) => item.id === scenarioId);
  if (!scenario) return [];
  const notes: string[] = [];
  if (scenario.domainId === "power") {
    notes.push("Power responses change Environment Health and can clear the clean-grid conflict.");
  }
  if (scenario.responses.some((item) => item.cost.compute >= 8)) {
    notes.push("High-compute responses conflict with an unregridded, unclean power mix.");
  }
  if (scenario.domainId === "feeding") {
    notes.push("Feeding solutions need Power / Grid margin or the food-without-power conflict opens.");
  }
  if (scenario.domainId === "health") {
    notes.push("Health solutions raise both Health and Environment when food systems are also solved.");
  }
  return notes;
}
