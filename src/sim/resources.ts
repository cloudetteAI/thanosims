import { CORE_RESOURCES, SCENARIOS, getScenario } from "../data/scenarios";
import { inventionTotals } from "./inventions";
import type {
  CoreResourceId,
  FutureResource,
  RadarScores,
  ResourceCost,
  ResourcePool,
  ResourcePools,
  ScenarioResponse,
  SimState,
  WorldTypeId,
} from "../types";

export const DEFAULT_RESOURCE_POOLS: ResourcePools = {
  global: {
    compute: 640,
    power: 1280,
    capital: 960,
    talent: 800,
    future: [],
  },
  isolated: {
    compute: 160,
    power: 320,
    capital: 240,
    talent: 200,
    future: [],
  },
  custom: {
    compute: 36,
    power: 72,
    capital: 54,
    talent: 42,
    future: [],
  },
};

export const EMPTY_COST: ResourceCost = {
  compute: 0,
  power: 0,
  capital: 0,
  talent: 0,
};

export const EMPTY_IMPACT: RadarScores = {
  happiness: 0,
  health: 0,
  investment: 0,
};

export type ResourceLine = {
  id: CoreResourceId;
  label: string;
  short: string;
  unit: string;
  base: number;
  bonus: number;
  total: number;
  used: number;
  remaining: number;
  depleted: boolean;
};

export type OverdrawnResource = {
  id: CoreResourceId;
  label: string;
  unit: string;
  deficit: number;
};

export type DrainTarget = {
  scenarioId: string;
  title: string;
  drain: number;
};

export type ResourceEvaluation = {
  lines: ResourceLine[];
  utilization: number;
  depleted: boolean;
  overdrawn: OverdrawnResource[];
  highestDrain: DrainTarget[];
  generalReserve: number;
};

export function cloneCost(cost: ResourceCost): ResourceCost {
  return { ...cost };
}

export function cloneImpact(impact: RadarScores): RadarScores {
  return { ...impact };
}

export function cloneFutureResource(item: FutureResource): FutureResource {
  return { ...item };
}

export function cloneResourcePool(pool: ResourcePool): ResourcePool {
  return {
    compute: pool.compute,
    power: pool.power,
    capital: pool.capital,
    talent: pool.talent,
    future: pool.future.map(cloneFutureResource),
  };
}

export function cloneResourcePools(pools: ResourcePools): ResourcePools {
  return {
    global: cloneResourcePool(pools.global),
    isolated: cloneResourcePool(pools.isolated),
    custom: cloneResourcePool(pools.custom),
  };
}

export function defaultResourcePool(worldType: WorldTypeId): ResourcePool {
  return cloneResourcePool(DEFAULT_RESOURCE_POOLS[worldType]);
}

export function defaultResourcePools(): ResourcePools {
  return cloneResourcePools(DEFAULT_RESOURCE_POOLS);
}

export function activePool(state: SimState): ResourcePool {
  return state.resourcePools[state.worldType] ?? defaultResourcePool(state.worldType);
}

export function responsesForScenario(
  state: SimState,
  scenarioId: string,
): ScenarioResponse[] {
  const scenario = getScenario(scenarioId);
  if (!scenario) return [];
  const extras = state.customResponses[scenarioId] ?? [];
  return [...scenario.responses, ...extras].map((item) => resolveResponse(state, item));
}

export function resolveResponse(state: SimState, response: ScenarioResponse): ScenarioResponse {
  const override = state.responseOverrides[response.id];
  if (!override) return { ...response, cost: cloneCost(response.cost), impact: cloneImpact(response.impact) };
  return {
    ...response,
    label: override.label ?? response.label,
    summary: override.summary ?? response.summary,
    cost: override.cost ? cloneCost(override.cost) : cloneCost(response.cost),
    impact: override.impact ? cloneImpact(override.impact) : cloneImpact(response.impact),
  };
}

export function findResponse(
  state: SimState,
  scenarioId: string,
  responseId: string,
): ScenarioResponse | null {
  return responsesForScenario(state, scenarioId).find((item) => item.id === responseId) ?? null;
}

export function isResponseCustomized(state: SimState, response: ScenarioResponse): boolean {
  if (response.stance === "custom") return true;
  const override = state.responseOverrides[response.id];
  if (!override) return false;
  return Boolean(override.cost || override.impact || override.label || override.summary);
}

export function solvedCount(state: SimState): number {
  return SCENARIOS.filter((scenario) => state.scenarioProgress[scenario.id]?.solved).length;
}

export function scenarioImpactTotal(state: SimState): RadarScores {
  const total = { ...EMPTY_IMPACT };
  for (const scenario of SCENARIOS) {
    const progress = state.scenarioProgress[scenario.id];
    if (!progress?.solved || !progress.responseId) continue;
    const response = findResponse(state, scenario.id, progress.responseId);
    if (!response) continue;
    total.happiness += response.impact.happiness;
    total.health += response.impact.health;
    total.investment += response.impact.investment;
  }
  return total;
}

function addCost(target: ResourceCost, cost: ResourceCost): void {
  target.compute += cost.compute;
  target.power += cost.power;
  target.capital += cost.capital;
  target.talent += cost.talent;
}

export function usedResources(state: SimState): ResourceCost {
  const used = { ...EMPTY_COST };
  for (const scenario of SCENARIOS) {
    const progress = state.scenarioProgress[scenario.id];
    if (!progress?.solved || !progress.responseId) continue;
    const response = findResponse(state, scenario.id, progress.responseId);
    if (!response) continue;
    addCost(used, response.cost);
  }
  for (const invention of state.inventions ?? []) {
    addCost(used, invention.rdCost);
  }
  const totals = inventionTotals(state);
  used.power = Math.round(used.power * (1 - totals.powerEfficiency) * 10) / 10;
  used.compute = Math.round(used.compute * (1 - totals.computeEfficiency) * 10) / 10;
  return used;
}

function futureBonus(pool: ResourcePool, category: CoreResourceId): number {
  return pool.future
    .filter((item) => item.category === category)
    .reduce((sum, item) => sum + item.capacity, 0);
}

function generalReserve(pool: ResourcePool): number {
  return pool.future
    .filter((item) => item.category === "general")
    .reduce((sum, item) => sum + item.capacity, 0);
}

export function evaluateResources(state: SimState): ResourceEvaluation {
  const pool = activePool(state);
  const used = usedResources(state);
  let reserve = generalReserve(pool);

  const lines: ResourceLine[] = CORE_RESOURCES.map((resource) => {
    const bonus = futureBonus(pool, resource.id);
    const total = pool[resource.id] + bonus;
    return {
      id: resource.id,
      label: resource.label,
      short: resource.short,
      unit: resource.unit,
      base: pool[resource.id],
      bonus,
      total,
      used: used[resource.id],
      remaining: total - used[resource.id],
      depleted: false,
    };
  });

  const deficits = lines
    .filter((line) => line.remaining < 0)
    .sort((a, b) => a.remaining - b.remaining);

  for (const line of deficits) {
    if (reserve <= 0) break;
    const cover = Math.min(reserve, -line.remaining);
    line.remaining += cover;
    line.total += cover;
    reserve -= cover;
  }

  for (const line of lines) {
    line.depleted = line.remaining <= 0 && line.used > 0;
  }

  const overdrawn = lines
    .filter((line) => line.remaining < 0 || (line.remaining <= 0 && line.used > 0))
    .map((line) => ({
      id: line.id,
      label: line.label,
      unit: line.unit,
      deficit: Math.max(0, -line.remaining) || (line.remaining <= 0 ? 0 : 0),
    }));

  const depleted = lines.some((line) => line.depleted) || overdrawn.some((item) => item.deficit > 0);

  const capacity = lines.reduce((sum, line) => sum + Math.max(line.total, 0), 0);
  const spent = lines.reduce((sum, line) => sum + line.used, 0);
  const utilization = capacity <= 0 ? (spent > 0 ? 1 : 0) : spent / capacity;

  const highestDrain = SCENARIOS.flatMap((scenario) => {
    const progress = state.scenarioProgress[scenario.id];
    if (!progress?.solved || !progress.responseId) return [];
    const response = findResponse(state, scenario.id, progress.responseId);
    if (!response) return [];
    const drain =
      response.cost.compute + response.cost.power + response.cost.capital + response.cost.talent;
    return [{ scenarioId: scenario.id, title: scenario.title, drain }];
  })
    .sort((a, b) => b.drain - a.drain)
    .slice(0, 3);

  return {
    lines,
    utilization,
    depleted,
    overdrawn: overdrawn.map((item) => {
      const line = lines.find((entry) => entry.id === item.id);
      return {
        ...item,
        deficit: line ? Math.max(0, Math.round((-line.remaining) * 10) / 10) : item.deficit,
      };
    }),
    highestDrain,
    generalReserve: generalReserve(pool),
  };
}

export function formatResource(value: number): string {
  const rounded = Math.round(value * 10) / 10;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
}

export function formatCost(cost: ResourceCost): string {
  return CORE_RESOURCES.map(
    (resource) => `${resource.short} ${formatResource(cost[resource.id])}`,
  ).join(" · ");
}

export function formatImpact(impact: RadarScores): string {
  const signed = (value: number) => (value > 0 ? `+${value}` : `${value}`);
  return `HAP ${signed(impact.happiness)} · HLT ${signed(impact.health)} · INV ${signed(impact.investment)}`;
}

export function scopePoolLabel(worldType: WorldTypeId): string {
  if (worldType === "global") return "Global pool";
  if (worldType === "isolated") return "Country pool";
  return "Habitat pool";
}
