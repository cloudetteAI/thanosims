export type RadarKey = "happiness" | "health" | "investment";

export type RadarScores = {
  happiness: number;
  health: number;
  investment: number;
};

export type WorldScores = RadarScores & {
  environment: number;
};

export type CoreResourceId = "compute" | "power" | "capital" | "talent";

export type ResourceCategory = CoreResourceId | "general";

export type ResourceCost = Record<CoreResourceId, number>;

export type FutureResource = {
  id: string;
  name: string;
  capacity: number;
  unit: string;
  category: ResourceCategory;
};

export type ResourcePool = {
  compute: number;
  power: number;
  capital: number;
  talent: number;
  future: FutureResource[];
};

export type WorldTypeId = "global" | "isolated" | "custom";

export type ResourcePools = Record<WorldTypeId, ResourcePool>;

export type ResponseStance = "lean" | "balanced" | "transformative" | "custom";

export type ScenarioResponse = {
  id: string;
  label: string;
  summary: string;
  stance: ResponseStance;
  cost: ResourceCost;
  impact: RadarScores;
};

export type DomainId =
  | "power"
  | "health"
  | "economy"
  | "government"
  | "feeding"
  | "culture";

export type DomainScenario = {
  id: string;
  domainId: DomainId;
  title: string;
  problem: string;
  responses: [ScenarioResponse, ScenarioResponse, ScenarioResponse];
};

export type ScenarioProgress = {
  solved: boolean;
  responseId: string | null;
};

export type ResponseOverride = {
  label?: string;
  summary?: string;
  cost?: ResourceCost;
  impact?: RadarScores;
};

export type OptionItem = {
  id: string;
  label: string;
  summary: string;
  impact: RadarScores;
};

export type DomainConfig = {
  id: DomainId;
  name: string;
  prompt: string;
  options: [OptionItem, OptionItem, OptionItem];
};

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

export type GovernanceModel =
  | "state-owned"
  | "municipal-coop"
  | "public-private"
  | "open-commons";

export type InventionTarget =
  | "power-regrid"
  | "compute-redistribution"
  | "environment"
  | "health-care"
  | "food-water";

export type InventionGains = {
  powerEfficiency: number;
  computeEfficiency: number;
  capacity: ResourceCost;
  environment: number;
  happiness: number;
  health: number;
  investment: number;
};

export type Invention = {
  id: string;
  name: string;
  description: string;
  governance: GovernanceModel;
  target: InventionTarget;
  rdCost: ResourceCost;
  gains: InventionGains;
  blueprintId: string | null;
  custom: boolean;
};

export type ComputeShares = Record<DomainId, number>;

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
  scenarioProgress: Record<string, ScenarioProgress>;
  responseOverrides: Record<string, ResponseOverride>;
  customResponses: Record<string, ScenarioResponse[]>;
  resourcePools: ResourcePools;
  inventions: Invention[];
  computeShares: ComputeShares;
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

export type DifficultyId = "easy" | "medium" | "hard";

export type MandateId = "happiness" | "health" | "investment";

export type HeatPresetId = "measured" | "bold" | "aggressive";

export type CharterRating = "S" | "A" | "B" | "C" | "D";

export type QuarterIndex = 1 | 2 | 3 | 4;

export type ChronicleKind =
  | "launch"
  | "quarter"
  | "scenario"
  | "dispatch"
  | "crisis"
  | "review"
  | "invention"
  | "wildcard";

export type ChronicleEntry = {
  id: string;
  at: number;
  quarterLabel: string;
  kind: ChronicleKind;
  title: string;
  detail: string;
};

export type GameState = {
  launched: boolean;
  charterName: string;
  mandate: MandateId;
  heatPreset: HeatPresetId;
  difficulty: DifficultyId;
  strategicBetId: string;
  year: number;
  quarter: QuarterIndex;
  quartersElapsed: number;
  playing: boolean;
  stability: number;
  charterScore: number;
  depletedStreak: number;
  pendingDispatchId: string | null;
  usedDispatchIds: string[];
  pendingWildcardId: string | null;
  usedWildcardIds: string[];
  chronicle: ChronicleEntry[];
  radarDelta: RadarScores;
  sandbox: boolean;
  reportOpen: boolean;
  termReviewed: boolean;
  clueRequested: boolean;
  outageActive: boolean;
};
