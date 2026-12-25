import { GLOBAL_ZONES } from "../data/catalog";
import { defaultResourcePool } from "./resources";
import type {
  DifficultyId,
  GlobalZoneId,
  HabitatChassis,
  HeatPresetId,
  MandateId,
  RegionPresetId,
  ResourcePool,
  WorldTypeId,
} from "../types";

export type SetupDraft = {
  step: 1 | 2 | 3;
  worldType: WorldTypeId | null;
  closedZones: GlobalZoneId[];
  regionsConfirmed: boolean;
  regionPreset: RegionPresetId | null;
  regionName: string;
  regionConfirmed: boolean;
  habitatChassis: HabitatChassis | null;
  habitatName: string;
  habitatConfirmed: boolean;
  charterName: string;
  mandate: MandateId | null;
  heatPreset: HeatPresetId | null;
  difficulty: DifficultyId | null;
  pool: ResourcePool;
  poolLocked: boolean;
  strategicBetId: string | null;
};

export function emptySetupDraft(): SetupDraft {
  return {
    step: 1,
    worldType: null,
    closedZones: [],
    regionsConfirmed: false,
    regionPreset: null,
    regionName: "",
    regionConfirmed: false,
    habitatChassis: null,
    habitatName: "",
    habitatConfirmed: false,
    charterName: "",
    mandate: null,
    heatPreset: null,
    difficulty: null,
    pool: defaultResourcePool("global"),
    poolLocked: false,
    strategicBetId: null,
  };
}

export function setupStepHints(draft: SetupDraft): string[] {
  const hints: string[] = [];
  if (draft.step === 1) {
    if (!draft.worldType) hints.push("Choose Global, Country, or Habitat.");
    if (draft.worldType === "global") {
      const open = GLOBAL_ZONES.length - draft.closedZones.length;
      if (open < 1) hints.push("Keep at least one starting region active.");
      if (!draft.regionsConfirmed) hints.push("Confirm the active starting regions.");
    }
    if (draft.worldType === "isolated") {
      if (!draft.regionPreset) hints.push("Pick a country or draw a border.");
      if (!draft.regionName.trim()) hints.push("Enter and confirm the country name.");
      if (!draft.regionConfirmed) hints.push("Confirm the country name.");
    }
    if (draft.worldType === "custom") {
      if (!draft.habitatChassis) hints.push("Pick a habitat chassis.");
      if (!draft.habitatName.trim()) hints.push("Enter and confirm the habitat name.");
      if (!draft.habitatConfirmed) hints.push("Confirm the habitat name.");
    }
  }
  if (draft.step === 2) {
    if (!draft.charterName.trim()) hints.push("Enter a charter name.");
    if (!draft.mandate) hints.push("Pick a primary mandate.");
    if (!draft.heatPreset) hints.push("Select starting decision heat.");
    if (!draft.difficulty) hints.push("Select Easy, Medium, or Hard difficulty.");
  }
  if (draft.step === 3) {
    if (!draft.poolLocked) hints.push("Lock the starting resource pool.");
    if (!draft.strategicBetId) hints.push("Pick one starting strategic bet.");
  }
  return hints;
}

export function canAdvanceSetup(draft: SetupDraft): boolean {
  return setupStepHints(draft).length === 0;
}
