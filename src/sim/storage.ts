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
import { DEFAULT_RESPONSE_IDS, SCENARIO_IDS, SCENARIOS } from "../data/scenarios";
import { HEAT_PRESET_IDS, MANDATE_IDS, STRATEGIC_BET_IDS } from "../data/charter";
import { DISPATCH_IDS } from "../data/dispatches";
import { isDifficultyId } from "../data/difficulty";
import { WILDCARD_IDS } from "../data/wildcards";
import {
  BLUEPRINT_IDS,
  GOVERNANCE_IDS,
  INVENTION_TARGET_IDS,
} from "../data/inventions";
import type {
  BorderPoint,
  ChronicleEntry,
  ChronicleKind,
  ComputeId,
  ComputeShares,
  DeckMode,
  DeckModes,
  DomainId,
  DomainSelections,
  GovernanceModel,
  Invention,
  InventionGains,
  InventionTarget,
  BorderOpenness,
  GameState,
  GlobalZoneId,
  HabitatChassis,
  FutureResource,
  HeatPresetId,
  InfraToggles,
  MandateId,
  NetworkId,
  QuarterIndex,
  RadarKey,
  RadarScores,
  RegionPresetId,
  RenditionSnapshot,
  ResourceCategory,
  ResourceCost,
  ResourcePool,
  ResourcePools,
  ResponseOverride,
  ScenarioProgress,
  ScenarioResponse,
  SimState,
  WorldTypeId,
} from "../types";
import {
  cloneSimState,
  DEFAULT_DECK_MODES,
  DEFAULT_INFRA,
  DEFAULT_COMPUTE_SHARES,
  DEFAULT_SIM_STATE,
  defaultScenarioProgress,
} from "./defaults";
import { cloneGameState, defaultGameState } from "./game";
import { LEGACY_STORAGE_KEYS, LIMITS, STORAGE_KEYS } from "./limits";
import { defaultResourcePool, defaultResourcePools } from "./resources";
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

function clampNumber(value: unknown, fallback: number, min: number, max: number): number {
  if (typeof value !== "number" || !Number.isFinite(value)) return fallback;
  return Math.max(min, Math.min(max, Math.round(value * 10) / 10));
}

function parseCost(value: unknown, fallback: ResourceCost): ResourceCost {
  if (!isRecord(value)) return { ...fallback };
  return {
    compute: clampNumber(value.compute, fallback.compute, LIMITS.minResourceCost, LIMITS.maxResourceCost),
    power: clampNumber(value.power, fallback.power, LIMITS.minResourceCost, LIMITS.maxResourceCost),
    capital: clampNumber(value.capital, fallback.capital, LIMITS.minResourceCost, LIMITS.maxResourceCost),
    talent: clampNumber(value.talent, fallback.talent, LIMITS.minResourceCost, LIMITS.maxResourceCost),
  };
}

function parseImpact(value: unknown, fallback: RadarScores): RadarScores {
  if (!isRecord(value)) return { ...fallback };
  return {
    happiness: clampNumber(value.happiness, fallback.happiness, LIMITS.minImpact, LIMITS.maxImpact),
    health: clampNumber(value.health, fallback.health, LIMITS.minImpact, LIMITS.maxImpact),
    investment: clampNumber(
      value.investment,
      fallback.investment,
      LIMITS.minImpact,
      LIMITS.maxImpact,
    ),
  };
}

function isResourceCategory(value: unknown): value is ResourceCategory {
  return (
    value === "compute" ||
    value === "power" ||
    value === "capital" ||
    value === "talent" ||
    value === "general"
  );
}

function parseFutureResources(value: unknown): FutureResource[] {
  if (!Array.isArray(value)) return [];
  const next: FutureResource[] = [];
  for (const item of value) {
    if (!isRecord(item)) continue;
    if (typeof item.id !== "string" || item.id.length === 0 || item.id.length > 64) continue;
    if (typeof item.name !== "string") continue;
    const name = sanitizeText(item.name, LIMITS.resourceName).trim();
    if (!name) continue;
    next.push({
      id: item.id,
      name,
      capacity: clampNumber(
        item.capacity,
        1,
        LIMITS.minResourceCapacity,
        LIMITS.maxResourceCapacity,
      ),
      unit:
        typeof item.unit === "string"
          ? sanitizeText(item.unit, LIMITS.resourceUnit)
          : "",
      category: isResourceCategory(item.category) ? item.category : "general",
    });
    if (next.length >= LIMITS.maxFutureResources) break;
  }
  return next;
}

function parseResourcePool(value: unknown, worldType: WorldTypeId): ResourcePool {
  const fallback = defaultResourcePool(worldType);
  if (!isRecord(value)) return fallback;
  return {
    compute: clampNumber(
      value.compute,
      fallback.compute,
      LIMITS.minResourceCapacity,
      LIMITS.maxResourceCapacity,
    ),
    power: clampNumber(
      value.power,
      fallback.power,
      LIMITS.minResourceCapacity,
      LIMITS.maxResourceCapacity,
    ),
    capital: clampNumber(
      value.capital,
      fallback.capital,
      LIMITS.minResourceCapacity,
      LIMITS.maxResourceCapacity,
    ),
    talent: clampNumber(
      value.talent,
      fallback.talent,
      LIMITS.minResourceCapacity,
      LIMITS.maxResourceCapacity,
    ),
    future: parseFutureResources(value.future),
  };
}

function parseResourcePools(value: unknown): ResourcePools {
  const fallback = defaultResourcePools();
  if (!isRecord(value)) return fallback;
  return {
    global: parseResourcePool(value.global, "global"),
    isolated: parseResourcePool(value.isolated, "isolated"),
    custom: parseResourcePool(value.custom, "custom"),
  };
}

function parseCustomResponses(value: unknown): Record<string, ScenarioResponse[]> {
  const next: Record<string, ScenarioResponse[]> = {};
  if (!isRecord(value)) return next;
  for (const scenario of SCENARIOS) {
    const list = value[scenario.id];
    if (!Array.isArray(list)) continue;
    const parsed: ScenarioResponse[] = [];
    for (const item of list) {
      if (!isRecord(item)) continue;
      if (typeof item.id !== "string" || item.id.length === 0 || item.id.length > 80) continue;
      if (DEFAULT_RESPONSE_IDS.includes(item.id)) continue;
      if (typeof item.label !== "string" || typeof item.summary !== "string") continue;
      const label =
        sanitizeText(item.label, LIMITS.responseLabel).trim() || "Custom response";
      parsed.push({
        id: item.id,
        label,
        summary: sanitizeText(item.summary, LIMITS.responseSummary),
        stance: "custom",
        cost: parseCost(item.cost, scenario.responses[1].cost),
        impact: parseImpact(item.impact, scenario.responses[1].impact),
      });
      if (parsed.length >= LIMITS.maxCustomResponses) break;
    }
    if (parsed.length > 0) next[scenario.id] = parsed;
  }
  return next;
}

function allowedResponseIds(
  customResponses: Record<string, ScenarioResponse[]>,
  scenarioId: string,
): string[] {
  const scenario = SCENARIOS.find((item) => item.id === scenarioId);
  const defaults = scenario ? scenario.responses.map((item) => item.id) : [];
  const extras = (customResponses[scenarioId] ?? []).map((item) => item.id);
  return [...defaults, ...extras];
}

function parseScenarioProgress(
  value: unknown,
  customResponses: Record<string, ScenarioResponse[]>,
): Record<string, ScenarioProgress> {
  const next = defaultScenarioProgress();
  if (!isRecord(value)) return next;
  for (const scenarioId of SCENARIO_IDS) {
    const item = value[scenarioId];
    if (!isRecord(item)) continue;
    const allowed = allowedResponseIds(customResponses, scenarioId);
    const responseId =
      typeof item.responseId === "string" && allowed.includes(item.responseId)
        ? item.responseId
        : null;
    next[scenarioId] = {
      solved: item.solved === true && responseId !== null,
      responseId,
    };
  }
  return next;
}

function parseResponseOverrides(
  value: unknown,
  customResponses: Record<string, ScenarioResponse[]>,
): Record<string, ResponseOverride> {
  const next: Record<string, ResponseOverride> = {};
  if (!isRecord(value)) return next;
  const allowed = new Set(DEFAULT_RESPONSE_IDS);
  for (const list of Object.values(customResponses)) {
    for (const item of list) allowed.add(item.id);
  }
  for (const [id, raw] of Object.entries(value)) {
    if (!allowed.has(id) || !isRecord(raw)) continue;
    const override: ResponseOverride = {};
    if (typeof raw.label === "string") {
      override.label = sanitizeText(raw.label, LIMITS.responseLabel);
    }
    if (typeof raw.summary === "string") {
      override.summary = sanitizeText(raw.summary, LIMITS.responseSummary);
    }
    if (isRecord(raw.cost)) {
      override.cost = parseCost(raw.cost, {
        compute: 0,
        power: 0,
        capital: 0,
        talent: 0,
      });
    }
    if (isRecord(raw.impact)) {
      override.impact = parseImpact(raw.impact, {
        happiness: 0,
        health: 0,
        investment: 0,
      });
    }
    if (override.label || override.summary || override.cost || override.impact) {
      next[id] = override;
    }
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
  const customResponses = parseCustomResponses(value.customResponses);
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
    customResponses,
    scenarioProgress: parseScenarioProgress(value.scenarioProgress, customResponses),
    responseOverrides: parseResponseOverrides(value.responseOverrides, customResponses),
    resourcePools: parseResourcePools(value.resourcePools),
    inventions: parseInventions(value.inventions),
    computeShares: parseComputeShares(value.computeShares),
  };
}

function isGovernance(value: unknown): value is GovernanceModel {
  return typeof value === "string" && GOVERNANCE_IDS.includes(value as GovernanceModel);
}

function isInventionTarget(value: unknown): value is InventionTarget {
  return typeof value === "string" && INVENTION_TARGET_IDS.includes(value as InventionTarget);
}

function parseGains(value: unknown): InventionGains {
  const fallback: InventionGains = {
    powerEfficiency: 0,
    computeEfficiency: 0,
    capacity: { compute: 0, power: 0, capital: 0, talent: 0 },
    environment: 0,
    happiness: 0,
    health: 0,
    investment: 0,
  };
  if (!isRecord(value)) return fallback;
  const capacity = isRecord(value.capacity) ? value.capacity : {};
  return {
    powerEfficiency: clampNumber(value.powerEfficiency, 0, 0, 0.4),
    computeEfficiency: clampNumber(value.computeEfficiency, 0, 0, 0.3),
    capacity: {
      compute: clampNumber(capacity.compute, 0, 0, LIMITS.maxResourceCapacity),
      power: clampNumber(capacity.power, 0, 0, LIMITS.maxResourceCapacity),
      capital: clampNumber(capacity.capital, 0, 0, LIMITS.maxResourceCapacity),
      talent: clampNumber(capacity.talent, 0, 0, LIMITS.maxResourceCapacity),
    },
    environment: clampNumber(value.environment, 0, -20, 30),
    happiness: clampNumber(value.happiness, 0, -20, 20),
    health: clampNumber(value.health, 0, -20, 20),
    investment: clampNumber(value.investment, 0, -20, 20),
  };
}

function parseInventions(value: unknown): Invention[] {
  if (!Array.isArray(value)) return [];
  const next: Invention[] = [];
  for (const item of value) {
    if (!isRecord(item)) continue;
    if (typeof item.id !== "string" || item.id.length === 0 || item.id.length > 80) continue;
    if (typeof item.name !== "string" || !isGovernance(item.governance) || !isInventionTarget(item.target)) {
      continue;
    }
    const name = sanitizeText(item.name, LIMITS.inventionName).trim();
    if (!name) continue;
    const blueprintId =
      typeof item.blueprintId === "string" && BLUEPRINT_IDS.includes(item.blueprintId)
        ? item.blueprintId
        : null;
    next.push({
      id: item.id,
      name,
      description:
        typeof item.description === "string"
          ? sanitizeText(item.description, LIMITS.inventionDesc)
          : "",
      governance: item.governance,
      target: item.target,
      rdCost: parseCost(item.rdCost, { compute: 0, power: 0, capital: 0, talent: 0 }),
      gains: parseGains(item.gains),
      blueprintId,
      custom: item.custom === true || blueprintId === null,
    });
    if (next.length >= LIMITS.maxInventions) break;
  }
  return next;
}

function parseComputeShares(value: unknown): ComputeShares {
  const next = { ...DEFAULT_COMPUTE_SHARES };
  if (!isRecord(value)) return next;
  for (const domainId of DOMAIN_IDS) {
    next[domainId] = parsePercent(value[domainId], next[domainId], 0, 100);
  }
  return next;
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

function readStored(key: string, legacyKey: string): unknown {
  const current = readJson(key);
  if (current !== null) return current;
  const legacy = readJson(legacyKey);
  if (legacy === null) return null;
  writeJson(key, legacy);
  return legacy;
}

function removeStored(key: string, legacyKey: string): void {
  try {
    window.localStorage.removeItem(key);
    window.localStorage.removeItem(legacyKey);
  } catch {
    // Ignore storage failures.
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
  const parsed = parseSimState(readStored(STORAGE_KEYS.session, LEGACY_STORAGE_KEYS.session));
  return parsed ?? cloneSimState(DEFAULT_SIM_STATE);
}

export function saveSession(state: SimState): void {
  writeJson(STORAGE_KEYS.session, state);
}

export function loadRenditions(): RenditionSnapshot[] {
  const raw = readStored(STORAGE_KEYS.renditions, LEGACY_STORAGE_KEYS.renditions);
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
  const raw = readStored(STORAGE_KEYS.baselineId, LEGACY_STORAGE_KEYS.baselineId);
  return typeof raw === "string" && raw.length > 0 && raw.length <= 64 ? raw : null;
}

export function saveBaselineId(id: string | null): void {
  if (!id) {
    removeStored(STORAGE_KEYS.baselineId, LEGACY_STORAGE_KEYS.baselineId);
    return;
  }
  writeJson(STORAGE_KEYS.baselineId, id);
}

function isMandate(value: unknown): value is MandateId {
  return typeof value === "string" && MANDATE_IDS.includes(value as MandateId);
}

function isHeatPreset(value: unknown): value is HeatPresetId {
  return typeof value === "string" && HEAT_PRESET_IDS.includes(value as HeatPresetId);
}

function isQuarter(value: unknown): value is QuarterIndex {
  return value === 1 || value === 2 || value === 3 || value === 4;
}

function isChronicleKind(value: unknown): value is ChronicleKind {
  return (
    value === "launch" ||
    value === "quarter" ||
    value === "scenario" ||
    value === "dispatch" ||
    value === "crisis" ||
    value === "review" ||
    value === "invention" ||
    value === "wildcard"
  );
}

function parseChronicle(value: unknown): ChronicleEntry[] {
  if (!Array.isArray(value)) return [];
  const next: ChronicleEntry[] = [];
  for (const item of value) {
    if (!isRecord(item)) continue;
    if (typeof item.id !== "string" || item.id.length === 0 || item.id.length > 80) continue;
    if (typeof item.at !== "number" || !Number.isFinite(item.at)) continue;
    if (typeof item.quarterLabel !== "string" || typeof item.title !== "string") continue;
    if (typeof item.detail !== "string" || !isChronicleKind(item.kind)) continue;
    next.push({
      id: item.id,
      at: item.at,
      quarterLabel: sanitizeText(item.quarterLabel, 16),
      kind: item.kind,
      title: sanitizeText(item.title, 80),
      detail: sanitizeText(item.detail, 220),
    });
    if (next.length >= LIMITS.maxChronicle) break;
  }
  return next;
}

export function parseGameState(value: unknown): GameState | null {
  if (!isRecord(value)) return null;
  if (value.launched !== true) return null;
  if (typeof value.charterName !== "string") return null;
  const charterName = sanitizeText(value.charterName, LIMITS.charterName).trim();
  if (!charterName) return null;
  if (!isMandate(value.mandate) || !isHeatPreset(value.heatPreset)) return null;
  const difficulty = isDifficultyId(value.difficulty) ? value.difficulty : "medium";
  if (typeof value.strategicBetId !== "string" || !STRATEGIC_BET_IDS.includes(value.strategicBetId)) {
    return null;
  }
  if (typeof value.year !== "number" || !Number.isFinite(value.year)) return null;
  if (!isQuarter(value.quarter)) return null;

  const fallback = defaultGameState();
  const radarDelta = parseScores(value.radarDelta) ?? { ...fallback.radarDelta };
  const usedDispatchIds = Array.isArray(value.usedDispatchIds)
    ? value.usedDispatchIds.filter(
        (item): item is string => typeof item === "string" && DISPATCH_IDS.includes(item),
      )
    : [];
  const pendingDispatchId =
    typeof value.pendingDispatchId === "string" && DISPATCH_IDS.includes(value.pendingDispatchId)
      ? value.pendingDispatchId
      : null;
  const usedWildcardIds = Array.isArray(value.usedWildcardIds)
    ? value.usedWildcardIds.filter(
        (item): item is string => typeof item === "string" && WILDCARD_IDS.includes(item),
      )
    : [];
  const pendingWildcardId =
    typeof value.pendingWildcardId === "string" && WILDCARD_IDS.includes(value.pendingWildcardId)
      ? value.pendingWildcardId
      : null;

  return {
    launched: true,
    charterName,
    mandate: value.mandate,
    heatPreset: value.heatPreset,
    difficulty,
    strategicBetId: value.strategicBetId,
    year: Math.max(2030, Math.min(2040, Math.round(value.year))),
    quarter: value.quarter,
    quartersElapsed: parsePercent(value.quartersElapsed, 0, 0, 80),
    playing: false,
    stability: parsePercent(value.stability, fallback.stability, 0, 100),
    charterScore: parsePercent(value.charterScore, fallback.charterScore, 0, 100),
    depletedStreak: parsePercent(value.depletedStreak, 0, 0, 40),
    pendingDispatchId,
    usedDispatchIds,
    pendingWildcardId,
    usedWildcardIds,
    chronicle: parseChronicle(value.chronicle),
    radarDelta: {
      happiness: clampNumber(radarDelta.happiness, 0, -40, 40),
      health: clampNumber(radarDelta.health, 0, -40, 40),
      investment: clampNumber(radarDelta.investment, 0, -40, 40),
    },
    sandbox: value.sandbox === true,
    reportOpen: value.reportOpen === true,
    termReviewed: value.termReviewed === true,
    clueRequested: value.clueRequested === true,
    outageActive: value.outageActive === true,
  };
}

export function loadGame(): GameState {
  const parsed = parseGameState(readStored(STORAGE_KEYS.game, LEGACY_STORAGE_KEYS.game));
  return parsed ?? defaultGameState();
}

export function saveGame(state: GameState): void {
  if (!state.launched) {
    removeStored(STORAGE_KEYS.game, LEGACY_STORAGE_KEYS.game);
    return;
  }
  writeJson(STORAGE_KEYS.game, { ...cloneGameState(state), playing: false });
}

export function clearGame(): void {
  removeStored(STORAGE_KEYS.game, LEGACY_STORAGE_KEYS.game);
}

export function clearAllLocalData(): void {
  removeStored(STORAGE_KEYS.session, LEGACY_STORAGE_KEYS.session);
  removeStored(STORAGE_KEYS.renditions, LEGACY_STORAGE_KEYS.renditions);
  removeStored(STORAGE_KEYS.baselineId, LEGACY_STORAGE_KEYS.baselineId);
  removeStored(STORAGE_KEYS.game, LEGACY_STORAGE_KEYS.game);
}

export function createRenditionId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `rendition-${Date.now()}-${Math.floor(Math.random() * 100000)}`;
}
