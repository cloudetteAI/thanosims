import type {
  BorderPoint,
  ComputeId,
  DeckId,
  DeckModes,
  DomainId,
  DomainSelections,
  GlobalZoneId,
  HabitatChassis,
  NetworkId,
  RadarScores,
  RegionPresetId,
  WorldTypeId,
} from "../types";
import type { GlobeView } from "./geography";

export type WorldDrawState = {
  worldType: WorldTypeId;
  customWorldDesc: string;
  heat: number;
  computeId: ComputeId;
  networkId: NetworkId;
  domainSelections: DomainSelections;
  scores: RadarScores;
  selectedDomain: DomainId | null;
  hoverDomain: DomainId | null;
  closedZones: GlobalZoneId[];
  regionPreset: RegionPresetId;
  regionName: string;
  customBorder: BorderPoint[];
  borderClosed: boolean;
  showDistricts: boolean;
  showMapOverlay: boolean;
  draftBorder: BorderPoint[];
  habitatChassis: HabitatChassis;
  deckModes: DeckModes;
  habitatPopulation: number;
  globeSpin: number;
  hoverDeck: DeckId | null;
  solvedCount: number;
  stability: number;
  strained: boolean;
  crisis: boolean;
  thriving: boolean;
  wildcardActive: boolean;
};

export type WorldHit =
  | { kind: "domain"; domainId: DomainId; x: number; y: number; w: number; h: number }
  | { kind: "zone"; zoneId: GlobalZoneId; x: number; y: number; w: number; h: number }
  | { kind: "deck"; deckId: DeckId; x: number; y: number; w: number; h: number };

export type DrawResult = {
  hits: WorldHit[];
  globe: GlobeView | null;
};
