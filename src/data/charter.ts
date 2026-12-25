import type { HeatPresetId, MandateId, WorldTypeId } from "../types";
import type { FutureResource, ResourceCategory, ResourceCost } from "../types";

export const CHARTER_NAME_LIMIT = 48;

export const MANDATES: Array<{
  id: MandateId;
  label: string;
  summary: string;
}> = [
  {
    id: "happiness",
    label: "Maximize Happiness",
    summary: "Prioritize daily quality of life, civic trust, and time returned to households.",
  },
  {
    id: "health",
    label: "Peak Human Health",
    summary: "Prioritize prevention, care access, nutrition, and long-horizon population health.",
  },
  {
    id: "investment",
    label: "Long-Term Investment",
    summary: "Prioritize durable infrastructure, research capacity, and compounding public returns.",
  },
];

export const HEAT_PRESETS: Array<{
  id: HeatPresetId;
  label: string;
  heat: number;
  summary: string;
}> = [
  {
    id: "measured",
    label: "Measured",
    heat: 35,
    summary: "Low-disruption pacing. Smaller radar swings, steadier resource burn.",
  },
  {
    id: "bold",
    label: "Bold",
    heat: 65,
    summary: "Assertive remix. Stronger domain impact with manageable transition cost.",
  },
  {
    id: "aggressive",
    label: "Aggressive",
    heat: 85,
    summary: "Clean-slate force. Faster civic change, higher investment and stability risk.",
  },
];

export type StrategicBet = {
  id: string;
  label: string;
  summary: string;
  kind: "future" | "efficiency";
  future?: {
    name: string;
    capacity: number;
    unit: string;
    category: ResourceCategory;
  };
  efficiencyShare?: number;
};

export const STRATEGIC_BETS: StrategicBet[] = [
  {
    id: "photonic-cluster",
    label: "Photonic Compute Cluster",
    summary: "Add a future compute reserve for civic models, logistics, and preventive triage.",
    kind: "future",
    future: {
      name: "Photonic Compute Cluster",
      capacity: 18,
      unit: "EFLOPS",
      category: "compute",
    },
  },
  {
    id: "fusion-baseload",
    label: "Fusion Baseload Compact",
    summary: "Stand up a future power reserve so peak grid events do not stall civic work.",
    kind: "future",
    future: {
      name: "Fusion Baseload",
      capacity: 48,
      unit: "GW",
      category: "power",
    },
  },
  {
    id: "orbital-solar",
    label: "Orbital Solar Array",
    summary: "Add orbital generation capacity to keep habitat and regional grids above the floor.",
    kind: "future",
    future: {
      name: "Orbital Solar Array",
      capacity: 36,
      unit: "GW",
      category: "power",
    },
  },
  {
    id: "med-fab",
    label: "Autonomous Med-Fab",
    summary: "Add talent-equivalent clinical capacity for longevity and preventive programs.",
    kind: "future",
    future: {
      name: "Autonomous Med-Fab",
      capacity: 12,
      unit: "k FTE",
      category: "talent",
    },
  },
  {
    id: "grid-efficiency",
    label: "Grid Efficiency Compact",
    summary: "Raise every core resource line through demand shaping and shared maintenance.",
    kind: "efficiency",
    efficiencyShare: 0.08,
  },
  {
    id: "capital-reserve",
    label: "Civic Capital Reserve",
    summary: "Hold a general funding reserve that can cover the tightest resource line.",
    kind: "future",
    future: {
      name: "Civic Capital Reserve",
      capacity: 24,
      unit: "$B",
      category: "general",
    },
  },
];

export const MANDATE_IDS: MandateId[] = MANDATES.map((item) => item.id);
export const HEAT_PRESET_IDS: HeatPresetId[] = HEAT_PRESETS.map((item) => item.id);
export const STRATEGIC_BET_IDS = STRATEGIC_BETS.map((item) => item.id);

export function heatForPreset(preset: HeatPresetId): number {
  return HEAT_PRESETS.find((item) => item.id === preset)?.heat ?? 65;
}

export function mandateLabel(id: MandateId): string {
  return MANDATES.find((item) => item.id === id)?.label ?? "Charter mandate";
}

export function heatPresetLabel(id: HeatPresetId): string {
  return HEAT_PRESETS.find((item) => item.id === id)?.label ?? "Bold";
}

export function strategicBetById(id: string): StrategicBet | undefined {
  return STRATEGIC_BETS.find((item) => item.id === id);
}

export function scaledBetCapacity(capacity: number, worldType: WorldTypeId): number {
  if (worldType === "global") return capacity;
  if (worldType === "isolated") return Math.max(4, Math.round(capacity * 0.35 * 10) / 10);
  return Math.max(2, Math.round(capacity * 0.12 * 10) / 10);
}

export function betAsFutureResource(bet: StrategicBet, worldType: WorldTypeId): FutureResource | null {
  if (!bet.future) return null;
  return {
    id: `bet-${bet.id}`,
    name: bet.future.name,
    capacity: scaledBetCapacity(bet.future.capacity, worldType),
    unit: bet.future.unit,
    category: bet.future.category,
  };
}

export function efficiencyBoost(pool: ResourceCost, share: number): ResourceCost {
  return {
    compute: Math.round(pool.compute * share * 10) / 10,
    power: Math.round(pool.power * share * 10) / 10,
    capital: Math.round(pool.capital * share * 10) / 10,
    talent: Math.round(pool.talent * share * 10) / 10,
  };
}
