import { SCENARIOS } from "../data/scenarios";
import type { ComputeShares, DeckModes, InfraToggles, ScenarioProgress, SimState } from "../types";

import { defaultResourcePools } from "./resources";

export const DEFAULT_COMPUTE_SHARES: ComputeShares = {
  power: 17,
  health: 17,
  economy: 17,
  government: 16,
  feeding: 17,
  culture: 16,
};

export const DEFAULT_DECK_MODES: DeckModes = {
  bridge: "active",
  bio: "active",
  care: "active",
  culture: "active",
  compute: "active",
  power: "active",
};

export const DEFAULT_INFRA: InfraToggles = {
  renewableBaseload: true,
  edgeAutonomy: true,
  privacyEnclaves: true,
  orbitalPowerRelays: true,
  openTradeCorridors: true,
};

export function defaultScenarioProgress(): Record<string, ScenarioProgress> {
  const next: Record<string, ScenarioProgress> = {};
  for (const scenario of SCENARIOS) {
    next[scenario.id] = { solved: false, responseId: null };
  }
  return next;
}

export const DEFAULT_SIM_STATE: SimState = {
  worldType: "custom",
  customWorldDesc: "Orbital Silo Alpha — 50,000 residents on reclaimed compute",
  heat: 65,
  computeId: "remixed",
  computeAllocation: 60,
  networkId: "mesh",
  domainSelections: {
    power: "thermal-reuse",
    health: "home-biosensors",
    economy: "efficiency-dividend",
    government: "citizen-assemblies",
    feeding: "vertical-kitchens",
    culture: "wall-facetime",
  },
  customTwist:
    "Replace youth smartphones with built-in wall FaceTime screens and evening VR hangout labs",
  twistBoost: "happiness",
  closedZones: [],
  regionPreset: "united-states",
  regionName: "United States",
  borderOpenness: "selective",
  customBorder: [],
  borderClosed: false,
  showDistricts: true,
  showMapOverlay: true,
  habitatChassis: "spaceship",
  deckModes: { ...DEFAULT_DECK_MODES },
  habitatPopulation: 50000,
  infra: { ...DEFAULT_INFRA },
  scenarioProgress: defaultScenarioProgress(),
  responseOverrides: {},
  customResponses: {},
  resourcePools: defaultResourcePools(),
  inventions: [],
  computeShares: { ...DEFAULT_COMPUTE_SHARES },
};

export function cloneSimState(state: SimState): SimState {
  const scenarioProgress: Record<string, ScenarioProgress> = {};
  for (const [id, progress] of Object.entries(state.scenarioProgress)) {
    scenarioProgress[id] = { ...progress };
  }
  const responseOverrides: SimState["responseOverrides"] = {};
  for (const [id, override] of Object.entries(state.responseOverrides)) {
    responseOverrides[id] = {
      ...override,
      cost: override.cost ? { ...override.cost } : undefined,
      impact: override.impact ? { ...override.impact } : undefined,
    };
  }
  const customResponses: SimState["customResponses"] = {};
  for (const [id, responses] of Object.entries(state.customResponses)) {
    customResponses[id] = responses.map((item) => ({
      ...item,
      cost: { ...item.cost },
      impact: { ...item.impact },
    }));
  }
  return {
    ...state,
    domainSelections: { ...state.domainSelections },
    closedZones: [...state.closedZones],
    customBorder: state.customBorder.map((point) => ({ ...point })),
    deckModes: { ...state.deckModes },
    infra: { ...state.infra },
    scenarioProgress,
    responseOverrides,
    customResponses,
    resourcePools: {
      global: {
        ...state.resourcePools.global,
        future: state.resourcePools.global.future.map((item) => ({ ...item })),
      },
      isolated: {
        ...state.resourcePools.isolated,
        future: state.resourcePools.isolated.future.map((item) => ({ ...item })),
      },
      custom: {
        ...state.resourcePools.custom,
        future: state.resourcePools.custom.future.map((item) => ({ ...item })),
      },
    },
    inventions: state.inventions.map((item) => ({
      ...item,
      rdCost: { ...item.rdCost },
      gains: {
        ...item.gains,
        capacity: { ...item.gains.capacity },
      },
    })),
    computeShares: { ...state.computeShares },
  };
}
