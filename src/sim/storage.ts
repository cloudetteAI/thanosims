import {
  COMPUTE_IDS,
  DECK_IDS,
  DECK_MODES,
  DOMAIN_IDS,
  DOMAINS,
  GLOBAL_ZONE_IDS,
  HABITAT_CHASSIS_IDS,
  NETWORK_IDS,
  REGION_PRESET_IDS,
  REGION_PRESETS,
  WORLD_TYPE_IDS,
} from "../data/catalog";
import type {
  BorderPoint,
  ComputeId,
  DeckMode,
  DeckModes,
  DomainId,
  DomainSelections,
  BorderOpenness,
  GlobalZoneId,
  HabitatChassis,
  InfraToggles,
  NetworkId,
  RadarKey,
  RadarScores,
  RegionPresetId,
  RenditionSnapshot,
  SimState,
  WorldTypeId,
} from "../types";
import {
  cloneSimState,
  DEFAULT_DECK_MODES,
  DEFAULT_INFRA,
  DEFAULT_SIM_STATE,
} from "./defaults";
import { LIMITS, STORAGE_KEYS } from "./limits";
import { sanitizeText } from "./text";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isWorldType(value: unknown): value is WorldTypeId {
  return typeof value === "string" && WORLD_TYPE_IDS.includes(value as WorldTypeId);
}

function isComputeId(value: unknown): value is ComputeId {
  return typeof value === "string" && COMPUTE_IDS.includes(value as ComputeId);
}

function isNetworkId(value: unknown): value is NetworkId {
  return typeof value === "string" && NETWORK_IDS.includes(value as NetworkId);
}

function isRadarKey(value: unknown): value is RadarKey {
  return value === "happiness" || value === "health" || value === "investment";
}

function isScore(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function parseScores(value: unknown): RadarScores | null {
  if (!isRecord(value)) return null;
  if (!isScore(value.happiness) || !isScore(value.health) || !isScore(value.investment)) {
    return null;
  }
  return {
    happiness: value.happiness,
    health: value.health,
    investment: value.investment,
  };
}

function isGlobalZone(value: unknown): value is GlobalZoneId {
  return typeof value === "string" && GLOBAL_ZONE_IDS.includes(value as GlobalZoneId);
}

function isRegionPreset(value: unknown): value is RegionPresetId {
  return typeof value === "string" && REGION_PRESET_IDS.includes(value as RegionPresetId);
}

function isHabitatChassis(value: unknown): value is HabitatChassis {
  return typeof value === "string" && HABITAT_CHASSIS_IDS.includes(value as HabitatChassis);
}

function isDeckMode(value: unknown): value is DeckMode {
  return typeof value === "string" && (DECK_MODES as readonly string[]).includes(value);
}

function parseClosedZones(value: unknown): GlobalZoneId[] {
  if (value === undefined) return [];
  if (!Array.isArray(value)) return [];
  const next: GlobalZoneId[] = [];
  for (const item of value) {
    if (isGlobalZone(item) && !next.includes(item)) next.push(item);
  }
  return next;
}

function parseBorder(value: unknown): BorderPoint[] {
  if (!Array.isArray(value)) return [];
  const next: BorderPoint[] = [];
  for (const item of value) {
    if (!isRecord(item)) continue;
    if (typeof item.x !== "number" || typeof item.y !== "number") continue;
    if (!Number.isFinite(item.x) || !Number.isFinite(item.y)) continue;
    next.push({
      x: Math.max(0, Math.min(1, item.x)),
      y: Math.max(0, Math.min(1, item.y)),
    });
    if (next.length >= LIMITS.maxBorderPoints) break;
  }
  return next;
}

function parseDeckModes(value: unknown): DeckModes {
  const next = { ...DEFAULT_DECK_MODES };
  if (!isRecord(value)) return next;
  for (const deckId of DECK_IDS) {
    const mode = value[deckId];
    if (isDeckMode(mode)) next[deckId] = mode;
  }
  return next;
}

function parsePopulation(value: unknown): number {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return DEFAULT_SIM_STATE.habitatPopulation;
  }
  const stepped = Math.round(value / 5000) * 5000;
  return Math.max(LIMITS.minPopulation, Math.min(LIMITS.maxPopulation, stepped));
}

function parsePercent(value: unknown, fallback: number, min: number, max: number): number {
  if (typeof value !== "number" || !Number.isFinite(value)) return fallback;
  return Math.max(min, Math.min(max, Math.round(value)));
}

function parseBoolean(value: unknown, fallback: boolean): boolean {
  return typeof value === "boolean" ? value : fallback;
}

function parseInfra(value: unknown): InfraToggles {
  if (!isRecord(value)) return { ...DEFAULT_INFRA };
  return {
    renewableBaseload: parseBoolean(value.renewableBaseload, DEFAULT_INFRA.renewableBaseload),
    edgeAutonomy: parseBoolean(value.edgeAutonomy, DEFAULT_INFRA.edgeAutonomy),
    privacyEnclaves: parseBoolean(value.privacyEnclaves, DEFAULT_INFRA.privacyEnclaves),
    orbitalPowerRelays: parseBoolean(
      value.orbitalPowerRelays,
      DEFAULT_INFRA.orbitalPowerRelays,
    ),
    openTradeCorridors: parseBoolean(
      value.openTradeCorridors,
      DEFAULT_INFRA.openTradeCorridors,
    ),
  };
}

function isBorderOpenness(value: unknown): value is BorderOpenness {
  return value === "closed" || value === "selective" || value === "open";
}

function defaultRegionName(preset: RegionPresetId): string {
  if (preset === "custom-drawn") return "Custom Drawn Border";
  return REGION_PRESETS.find((item) => item.id === preset)?.label ?? "United States";
}

function parseDomainSelections(value: unknown): DomainSelections | null {
  if (!isRecord(value)) return null;
  const next = { ...DEFAULT_SIM_STATE.domainSelections };
  for (const domain of DOMAINS) {
    const selected = value[domain.id];
    if (typeof selected !== "string") return null;
    const allowed = domain.options.some((option) => option.id === selected);
    if (!allowed) return null;
    next[domain.id] = selected;
  }
  for (const key of Object.keys(value)) {
    if (!DOMAIN_IDS.includes(key as DomainId)) return null;
  }
  return next;
}

export function parseSimState(value: unknown): SimState | null {
  if (!isRecord(value)) return null;
  if (!isWorldType(value.worldType)) return null;
  if (!isComputeId(value.computeId)) return null;
  if (!isNetworkId(value.networkId)) return null;
  if (!isRadarKey(value.twistBoost)) return null;
  if (typeof value.heat !== "number" || !Number.isFinite(value.heat)) return null;
  if (typeof value.customWorldDesc !== "string") return null;
  if (typeof value.customTwist !== "string") return null;
  const domainSelections = parseDomainSelections(value.domainSelections);
  if (!domainSelections) return null;

  const heat = parsePercent(value.heat, DEFAULT_SIM_STATE.heat, LIMITS.minHeat, LIMITS.maxHeat);
  const customBorder = parseBorder(value.customBorder);
  const borderClosed = value.borderClosed === true && customBorder.length >= 3;
  return {
    worldType: value.worldType,
    customWorldDesc: sanitizeText(value.customWorldDesc, LIMITS.customWorldDesc),
    heat,
    computeId: value.computeId,
    computeAllocation: parsePercent(
      value.computeAllocation,
      DEFAULT_SIM_STATE.computeAllocation,
      LIMITS.minComputeAllocation,
      LIMITS.maxComputeAllocation,
    ),
    networkId: value.networkId,
    domainSelections,
    customTwist: sanitizeText(value.customTwist, LIMITS.customTwist),
    twistBoost: value.twistBoost,
    closedZones: parseClosedZones(value.closedZones),
    regionPreset: isRegionPreset(value.regionPreset)
      ? value.regionPreset
      : DEFAULT_SIM_STATE.regionPreset,
    regionName:
      typeof value.regionName === "string"
        ? sanitizeText(value.regionName, LIMITS.regionName)
        : defaultRegionName(
            isRegionPreset(value.regionPreset)
              ? value.regionPreset
              : DEFAULT_SIM_STATE.regionPreset,
          ),
    borderOpenness: isBorderOpenness(value.borderOpenness)
      ? value.borderOpenness
      : DEFAULT_SIM_STATE.borderOpenness,
    customBorder,
    borderClosed,
    showDistricts: parseBoolean(value.showDistricts, DEFAULT_SIM_STATE.showDistricts),
    showMapOverlay: parseBoolean(value.showMapOverlay, DEFAULT_SIM_STATE.showMapOverlay),
    habitatChassis: isHabitatChassis(value.habitatChassis)
      ? value.habitatChassis
      : DEFAULT_SIM_STATE.habitatChassis,
    deckModes: parseDeckModes(value.deckModes),
    habitatPopulation: parsePopulation(value.habitatPopulation),
    infra: parseInfra(value.infra),
  };
}

function parseRendition(value: unknown): RenditionSnapshot | null {
  if (!isRecord(value)) return null;
  if (typeof value.id !== "string" || value.id.length === 0 || value.id.length > 64) {
    return null;
  }
  if (typeof value.name !== "string") return null;
  if (typeof value.createdAt !== "number" || !Number.isFinite(value.createdAt)) {
    return null;
  }
  if (typeof value.worldLabel !== "string") return null;
  if (typeof value.cultureChoice !== "string") return null;
  const state = parseSimState(value.state);
  const scores = parseScores(value.scores);
  if (!state || !scores) return null;
  return {
    id: value.id,
    name: sanitizeText(value.name, LIMITS.renditionName) || "Untitled rendition",
    createdAt: value.createdAt,
    state,
    worldLabel: sanitizeText(value.worldLabel, 64),
    cultureChoice: sanitizeText(value.cultureChoice, 80),
    scores,
  };
}

function readJson(key: string): unknown {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as unknown;
  } catch {
    return null;
  }
}

function writeJson(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Quota or private-mode failures should not crash the simulator.
  }
}

export function loadSession(): SimState {
  const parsed = parseSimState(readJson(STORAGE_KEYS.session));
  return parsed ?? cloneSimState(DEFAULT_SIM_STATE);
}

export function saveSession(state: SimState): void {
  writeJson(STORAGE_KEYS.session, state);
}

export function loadRenditions(): RenditionSnapshot[] {
  const raw = readJson(STORAGE_KEYS.renditions);
  if (!Array.isArray(raw)) return [];
  const parsed: RenditionSnapshot[] = [];
  for (const item of raw) {
    const rendition = parseRendition(item);
    if (rendition) parsed.push(rendition);
    if (parsed.length >= LIMITS.maxRenditions) break;
  }
  return parsed;
}

export function saveRenditions(renditions: RenditionSnapshot[]): void {
  writeJson(STORAGE_KEYS.renditions, renditions.slice(0, LIMITS.maxRenditions));
}

export function loadBaselineId(): string | null {
  const raw = readJson(STORAGE_KEYS.baselineId);
  return typeof raw === "string" && raw.length > 0 && raw.length <= 64 ? raw : null;
}

export function saveBaselineId(id: string | null): void {
  if (!id) {
    try {
      window.localStorage.removeItem(STORAGE_KEYS.baselineId);
    } catch {
      // Ignore storage failures.
    }
    return;
  }
  writeJson(STORAGE_KEYS.baselineId, id);
}

export function clearAllLocalData(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEYS.session);
    window.localStorage.removeItem(STORAGE_KEYS.renditions);
    window.localStorage.removeItem(STORAGE_KEYS.baselineId);
  } catch {
    // Ignore storage failures.
  }
}

export function createRenditionId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `rendition-${Date.now()}-${Math.floor(Math.random() * 100000)}`;
}
