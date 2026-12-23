export type RadarKey = "happiness" | "health" | "investment";

export type RadarScores = {
  happiness: number;
  health: number;
  investment: number;
};

export type OptionItem = {
  id: string;
  label: string;
  summary: string;
  impact: RadarScores;
};

export type DomainId =
  | "power"
  | "health"
  | "economy"
  | "government"
  | "feeding"
  | "culture";

export type DomainConfig = {
  id: DomainId;
  name: string;
  prompt: string;
  options: [OptionItem, OptionItem, OptionItem];
};

export type WorldTypeId = "global" | "isolated" | "custom";
export type ComputeId = "edge" | "remixed" | "ai-core";
export type NetworkId = "mesh" | "optical" | "cloud";

export type GlobalZoneId =
  | "north-america"
  | "south-america"
  | "europe"
  | "africa"
  | "asia-pacific"
  | "polar-maritime";

export type RegionPresetId =
  | "united-states"
  | "european-union"
  | "japan"
  | "nordic-bloc"
  | "singapore"
  | "brazil"
  | "island-nation"
  | "custom-corridor"
  | "custom-drawn";

export type BorderOpenness = "closed" | "selective" | "open";

export type HabitatChassis = "spaceship" | "silo" | "orbital";

export type DeckId = "bridge" | "bio" | "care" | "culture" | "compute" | "power";
export type DeckMode = "active" | "expanded" | "sealed";

export type BorderPoint = {
  x: number;
  y: number;
};

export type DomainSelections = Record<DomainId, string>;
export type DeckModes = Record<DeckId, DeckMode>;

export type InfraToggles = {
  renewableBaseload: boolean;
  edgeAutonomy: boolean;
  privacyEnclaves: boolean;
  orbitalPowerRelays: boolean;
  openTradeCorridors: boolean;
};

export type SimState = {
  worldType: WorldTypeId;
  customWorldDesc: string;
  heat: number;
  computeId: ComputeId;
  computeAllocation: number;
  networkId: NetworkId;
  domainSelections: DomainSelections;
  customTwist: string;
  twistBoost: RadarKey;
  closedZones: GlobalZoneId[];
  regionPreset: RegionPresetId;
  regionName: string;
  borderOpenness: BorderOpenness;
  customBorder: BorderPoint[];
  borderClosed: boolean;
  showDistricts: boolean;
  showMapOverlay: boolean;
  habitatChassis: HabitatChassis;
  deckModes: DeckModes;
  habitatPopulation: number;
  infra: InfraToggles;
};

export type RenditionSnapshot = {
  id: string;
  name: string;
  createdAt: number;
  state: SimState;
  worldLabel: string;
  cultureChoice: string;
  scores: RadarScores;
};

export type ScoreTone = "success" | "warning" | "danger" | "neutral";
