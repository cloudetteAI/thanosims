import {
  defaultCustomCost,
  defaultCustomGains,
  getBlueprint,
  governanceTradeoff,
} from "../data/inventions";
import type {
  GovernanceModel,
  Invention,
  InventionGains,
  InventionTarget,
  ResourceCost,
  SimState,
} from "../types";
import { LIMITS } from "./limits";

function cloneForInvention(state: SimState): SimState {
  return {
    ...state,
    inventions: state.inventions.map((item) => ({
      ...item,
      rdCost: { ...item.rdCost },
      gains: { ...item.gains, capacity: { ...item.gains.capacity } },
    })),
    resourcePools: {
      global: { ...state.resourcePools.global, future: state.resourcePools.global.future.map((item) => ({ ...item })) },
      isolated: { ...state.resourcePools.isolated, future: state.resourcePools.isolated.future.map((item) => ({ ...item })) },
      custom: { ...state.resourcePools.custom, future: state.resourcePools.custom.future.map((item) => ({ ...item })) },
    },
  };
}
import { sanitizeText } from "./text";

function clonePool(state: SimState) {
  const pool = state.resourcePools[state.worldType];
  return {
    ...pool,
    future: pool.future.map((item) => ({ ...item })),
  };
}

export const EMPTY_GAINS: InventionGains = {
  powerEfficiency: 0,
  computeEfficiency: 0,
  capacity: { compute: 0, power: 0, capital: 0, talent: 0 },
  environment: 0,
  happiness: 0,
  health: 0,
  investment: 0,
};

export function createInventionId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `invention-${Date.now()}`;
}

export function inventionTotals(state: SimState): InventionGains {
  const total = {
    ...EMPTY_GAINS,
    capacity: { ...EMPTY_GAINS.capacity },
  };
  for (const invention of state.inventions ?? []) {
    total.powerEfficiency += invention.gains.powerEfficiency;
    total.computeEfficiency += invention.gains.computeEfficiency;
    total.capacity.compute += invention.gains.capacity.compute;
    total.capacity.power += invention.gains.capacity.power;
    total.capacity.capital += invention.gains.capacity.capital;
    total.capacity.talent += invention.gains.capacity.talent;
    total.environment += invention.gains.environment;
    total.happiness += invention.gains.happiness;
    total.health += invention.gains.health;
    total.investment += invention.gains.investment;
  }
  total.powerEfficiency = Math.min(0.4, total.powerEfficiency);
  total.computeEfficiency = Math.min(0.3, total.computeEfficiency);
  return total;
}

export function hasPowerRegrid(state: SimState): boolean {
  return state.inventions.some((item) => item.target === "power-regrid");
}

export function computeRedistributionUnlocked(state: SimState): boolean {
  return state.inventions.some((item) => item.target === "compute-redistribution");
}

export function blueprintAlreadyBuilt(state: SimState, blueprintId: string): boolean {
  return state.inventions.some((item) => item.blueprintId === blueprintId);
}

function applyCapacity(state: SimState, capacity: ResourceCost): void {
  const pool = clonePool(state);
  pool.compute = Math.min(LIMITS.maxResourceCapacity, pool.compute + capacity.compute);
  pool.power = Math.min(LIMITS.maxResourceCapacity, pool.power + capacity.power);
  pool.capital = Math.min(LIMITS.maxResourceCapacity, pool.capital + capacity.capital);
  pool.talent = Math.min(LIMITS.maxResourceCapacity, pool.talent + capacity.talent);
  state.resourcePools[state.worldType] = pool;
}

function mergeGains(base: InventionGains, extra: InventionGains): InventionGains {
  return {
    powerEfficiency: base.powerEfficiency + extra.powerEfficiency,
    computeEfficiency: base.computeEfficiency + extra.computeEfficiency,
    capacity: {
      compute: base.capacity.compute + extra.capacity.compute,
      power: base.capacity.power + extra.capacity.power,
      capital: base.capacity.capital + extra.capacity.capital,
      talent: base.capacity.talent + extra.capacity.talent,
    },
    environment: base.environment + extra.environment,
    happiness: base.happiness + extra.happiness,
    health: base.health + extra.health,
    investment: base.investment + extra.investment,
  };
}

export function buildBlueprint(state: SimState, blueprintId: string): SimState | null {
  const blueprint = getBlueprint(blueprintId);
  if (!blueprint || blueprintAlreadyBuilt(state, blueprintId)) return null;
  if (state.inventions.length >= LIMITS.maxInventions) return null;
  const next = cloneForInvention(state);
  const tradeoff = governanceTradeoff(blueprint.governance);
  const invention: Invention = {
    id: createInventionId(),
    name: blueprint.name,
    description: blueprint.description,
    governance: blueprint.governance,
    target: blueprint.target,
    rdCost: { ...blueprint.rdCost },
    gains: mergeGains(blueprint.gains, tradeoff),
    blueprintId: blueprint.id,
    custom: false,
  };
  if (blueprint.governance === "state-owned" && next.domainSelections.government === "citizen-assemblies") {
    invention.gains.happiness += 1;
    invention.gains.environment += 1;
  }
  if (blueprint.governance === "public-private") {
    invention.rdCost.capital = Math.round(invention.rdCost.capital * 1.15 * 10) / 10;
  }
  if (blueprint.governance === "state-owned") {
    invention.rdCost.capital = Math.round(invention.rdCost.capital * 0.85 * 10) / 10;
  }
  next.inventions = [...next.inventions, invention];
  applyCapacity(next, invention.gains.capacity);
  return next;
}

export function buildCustomInvention(
  state: SimState,
  input: {
    name: string;
    description: string;
    governance: GovernanceModel;
    target: InventionTarget;
    rdCost: ResourceCost;
  },
): SimState | null {
  if (state.inventions.length >= LIMITS.maxInventions) return null;
  const name = sanitizeText(input.name, LIMITS.inventionName).trim();
  if (!name) return null;
  const next = cloneForInvention(state);
  const tradeoff = governanceTradeoff(input.governance);
  const invention: Invention = {
    id: createInventionId(),
    name,
    description:
      sanitizeText(input.description, LIMITS.inventionDesc).trim() ||
      "Operator-defined societal invention.",
    governance: input.governance,
    target: input.target,
    rdCost: {
      compute: input.rdCost.compute,
      power: input.rdCost.power,
      capital:
        input.governance === "state-owned"
          ? Math.round(input.rdCost.capital * 0.85 * 10) / 10
          : input.governance === "public-private"
            ? Math.round(input.rdCost.capital * 1.15 * 10) / 10
            : input.rdCost.capital,
      talent: input.rdCost.talent,
    },
    gains: mergeGains(defaultCustomGains(input.target), tradeoff),
    blueprintId: null,
    custom: true,
  };
  next.inventions = [...next.inventions, invention];
  applyCapacity(next, invention.gains.capacity);
  return next;
}

export function defaultCustomDraft(target: InventionTarget = "environment") {
  return {
    name: "",
    description: "",
    governance: "municipal-coop" as GovernanceModel,
    target,
    rdCost: defaultCustomCost(target),
  };
}
