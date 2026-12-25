import type {
  GovernanceModel,
  Invention,
  InventionGains,
  InventionTarget,
  ResourceCost,
} from "../types";

export const GOVERNANCE_MODELS: Array<{
  id: GovernanceModel;
  label: string;
  summary: string;
}> = [
  {
    id: "state-owned",
    label: "State-Owned Public Utility",
    summary:
      "Higher coordination and equity when paired with open governance. Lower private capital drain, slower private upside.",
  },
  {
    id: "municipal-coop",
    label: "Municipal Co-op",
    summary: "Neighborhood ownership with strong Happiness returns and moderate capital cost.",
  },
  {
    id: "public-private",
    label: "Public-Private Charter",
    summary: "Faster Investment lift, higher capital draw, thinner ecological margin.",
  },
  {
    id: "open-commons",
    label: "Open Commons",
    summary: "Strongest Environment gain and shared access, with a slower Investment return.",
  },
];

export const INVENTION_TARGETS: Array<{
  id: InventionTarget;
  label: string;
  summary: string;
}> = [
  {
    id: "power-regrid",
    label: "Power Regrid",
    summary: "Rebuild routing, storage, and transmission so civic load wastes less generation.",
  },
  {
    id: "compute-redistribution",
    label: "Compute Redistribution",
    summary: "Unlock domain-level compute shifting to clear bottlenecks without new silicon.",
  },
  {
    id: "environment",
    label: "Environment / Ecological",
    summary: "Restore air, water, soil, and habitat margins that civic systems depend on.",
  },
  {
    id: "health-care",
    label: "Health & Care",
    summary: "Expand preventive and clinical capacity without exhausting talent.",
  },
  {
    id: "food-water",
    label: "Food & Water",
    summary: "Stabilize calories and basin health under heat and logistics stress.",
  },
];

export const GOVERNANCE_IDS = GOVERNANCE_MODELS.map((item) => item.id);
export const INVENTION_TARGET_IDS = INVENTION_TARGETS.map((item) => item.id);

function cost(compute: number, power: number, capital: number, talent: number): ResourceCost {
  return { compute, power, capital, talent };
}

function gains(partial: Partial<InventionGains>): InventionGains {
  return {
    powerEfficiency: partial.powerEfficiency ?? 0,
    computeEfficiency: partial.computeEfficiency ?? 0,
    capacity: partial.capacity ?? { compute: 0, power: 0, capital: 0, talent: 0 },
    environment: partial.environment ?? 0,
    happiness: partial.happiness ?? 0,
    health: partial.health ?? 0,
    investment: partial.investment ?? 0,
  };
}

export type InventionBlueprint = Omit<Invention, "id" | "custom" | "blueprintId"> & {
  id: string;
};

export const INVENTION_BLUEPRINTS: InventionBlueprint[] = [
  {
    id: "power-regrid-state",
    name: "State-Owned High-Efficiency Power Regrid",
    description:
      "Regrid the power network under state-owned public governance with HVDC trunks and smart-grid routing. Transmission waste falls, Power efficiency rises, and Environment Health improves.",
    governance: "state-owned",
    target: "power-regrid",
    rdCost: cost(6, 8, 10, 5),
    gains: gains({
      powerEfficiency: 0.22,
      capacity: { compute: 0, power: 18, capital: 0, talent: 0 },
      environment: 12,
      happiness: 2,
      health: 3,
      investment: 4,
    }),
  },
  {
    id: "compute-sovereign-exchange",
    name: "Sovereign Compute Exchange",
    description:
      "A public exchange that reallocates civic compute across domains under published priority rules.",
    governance: "state-owned",
    target: "compute-redistribution",
    rdCost: cost(5, 3, 6, 4),
    gains: gains({
      computeEfficiency: 0.1,
      capacity: { compute: 8, power: 0, capital: 0, talent: 0 },
      environment: 2,
      investment: 3,
    }),
  },
  {
    id: "compute-photonic-mesh",
    name: "Federated Photonic Compute Mesh",
    description:
      "Link regional photonic clusters so spare cycles move to the tightest civic bottleneck.",
    governance: "public-private",
    target: "compute-redistribution",
    rdCost: cost(7, 4, 8, 3),
    gains: gains({
      computeEfficiency: 0.14,
      capacity: { compute: 12, power: 0, capital: 0, talent: 0 },
      investment: 5,
      environment: 1,
    }),
  },
  {
    id: "compute-public-commons",
    name: "Public Compute Commons",
    description:
      "Treat surplus civic compute as a shared commons with transparent domain quotas.",
    governance: "open-commons",
    target: "compute-redistribution",
    rdCost: cost(4, 2, 4, 5),
    gains: gains({
      computeEfficiency: 0.08,
      capacity: { compute: 6, power: 0, capital: 0, talent: 2 },
      happiness: 3,
      environment: 3,
    }),
  },
  {
    id: "eco-watershed-compact",
    name: "Municipal Watershed Compact",
    description:
      "Bind cities, farms, and habitats to measured basin limits with shared restoration crews.",
    governance: "municipal-coop",
    target: "environment",
    rdCost: cost(3, 4, 6, 4),
    gains: gains({
      environment: 10,
      health: 3,
      happiness: 2,
      capacity: { compute: 0, power: 4, capital: 0, talent: 0 },
    }),
  },
  {
    id: "care-neighborhood-lattice",
    name: "Neighborhood Care Lattice",
    description:
      "Staff walkable prevention and recovery nodes so acute wards stop absorbing avoidable load.",
    governance: "municipal-coop",
    target: "health-care",
    rdCost: cost(3, 2, 5, 6),
    gains: gains({
      health: 6,
      happiness: 3,
      capacity: { compute: 0, power: 0, capital: 0, talent: 4 },
    }),
  },
  {
    id: "food-closed-loop",
    name: "Closed-Loop Food and Water Grid",
    description:
      "Pair reclaimed water, controlled-environment calories, and cold-chain recovery into one civic loop.",
    governance: "state-owned",
    target: "food-water",
    rdCost: cost(4, 6, 7, 4),
    gains: gains({
      environment: 7,
      health: 4,
      happiness: 2,
      capacity: { compute: 0, power: 2, capital: 0, talent: 0 },
    }),
  },
];

export const BLUEPRINT_IDS = INVENTION_BLUEPRINTS.map((item) => item.id);

export function getBlueprint(id: string): InventionBlueprint | undefined {
  return INVENTION_BLUEPRINTS.find((item) => item.id === id);
}

export function governanceLabel(id: GovernanceModel): string {
  return GOVERNANCE_MODELS.find((item) => item.id === id)?.label ?? id;
}

export function targetLabel(id: InventionTarget): string {
  return INVENTION_TARGETS.find((item) => item.id === id)?.label ?? id;
}

export function governanceTradeoff(model: GovernanceModel): InventionGains {
  if (model === "state-owned") {
    return gains({ environment: 3, happiness: 2, investment: 1, powerEfficiency: 0.03 });
  }
  if (model === "municipal-coop") {
    return gains({ happiness: 3, health: 2, environment: 2 });
  }
  if (model === "public-private") {
    return gains({ investment: 4, environment: -1 });
  }
  return gains({ environment: 5, happiness: 2, investment: -1 });
}

export function defaultCustomCost(target: InventionTarget): ResourceCost {
  if (target === "power-regrid") return cost(5, 7, 8, 4);
  if (target === "compute-redistribution") return cost(5, 3, 5, 4);
  if (target === "environment") return cost(3, 4, 5, 3);
  if (target === "health-care") return cost(3, 2, 5, 5);
  return cost(3, 5, 6, 4);
}

export function defaultCustomGains(target: InventionTarget): InventionGains {
  if (target === "power-regrid") {
    return gains({ powerEfficiency: 0.16, environment: 8, capacity: { compute: 0, power: 10, capital: 0, talent: 0 } });
  }
  if (target === "compute-redistribution") {
    return gains({ computeEfficiency: 0.09, capacity: { compute: 6, power: 0, capital: 0, talent: 0 } });
  }
  if (target === "environment") return gains({ environment: 8, health: 2 });
  if (target === "health-care") return gains({ health: 5, happiness: 2 });
  return gains({ environment: 5, health: 3, happiness: 2 });
}
