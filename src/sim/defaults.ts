import type { DeckModes, InfraToggles, SimState } from "../types";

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
};

export function cloneSimState(state: SimState): SimState {
  return {
    ...state,
    domainSelections: { ...state.domainSelections },
    closedZones: [...state.closedZones],
    customBorder: state.customBorder.map((point) => ({ ...point })),
    deckModes: { ...state.deckModes },
    infra: { ...state.infra },
  };
}

