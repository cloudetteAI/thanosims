import { useEffect, useMemo, useRef, useState } from "react";
import { CharterSetup } from "./components/CharterSetup";
import { IntroBriefing } from "./components/IntroBriefing";
import { WarRoomBackdrop } from "./components/WarRoomBackdrop";
import { LogicPanel } from "./components/LogicPanel";
import { WildcardModal } from "./components/WildcardModal";
import { CharterReport } from "./components/CharterReport";
import { ChroniclePanel } from "./components/ChroniclePanel";
import { CommandDeck, type CommandTabId } from "./components/CommandDeck";
import { CrisisBanner } from "./components/CrisisBanner";
import { CustomizeDrawer } from "./components/CustomizeDrawer";
import { DepletionBanner } from "./components/DepletionBanner";
import { DispatchModal } from "./components/DispatchModal";
import { EmulationBar } from "./components/EmulationBar";
import { HeatDrawer } from "./components/HeatDrawer";
import { KpiStrip } from "./components/KpiStrip";
import { RadarChart, type RadarSeries } from "./components/RadarChart";
import { ResourceDrawer } from "./components/ResourceDrawer";
import { ResourceMeter } from "./components/ResourceMeter";
import { ResponseDrawer, type ResponseEditorTarget } from "./components/ResponseDrawer";
import type { ScenarioStatusFilter } from "./components/ScenarioBoard";
import { ScopeSelector } from "./components/ScopeSelector";
import { TerraNovaLogo } from "./components/TerraNovaLogo";
import { TimeHud } from "./components/TimeHud";
import { WorldCanvas, type BorderTool } from "./components/WorldCanvas";
import {
  COMPUTE_OPTIONS,
  GLOBAL_ZONE_IDS,
  NETWORK_OPTIONS,
  NORTHERN_BLOC_ZONES,
  REGION_PRESETS,
  getOption,
} from "./data/catalog";
import { getScenario } from "./data/scenarios";
import { cloneSimState, DEFAULT_SIM_STATE } from "./sim/defaults";
import {
  advanceQuarter,
  appendChronicle,
  chronicleEntry,
  crisisActive,
  defaultGameState,
  launchGame,
  liveEnvironment,
  liveScores,
  PLAY_CADENCE_MS,
  refreshGameReadouts,
  resetToSetup,
  resolveDispatch,
  resolveWildcard,
  shouldOpenReport,
  triggerWildcard,
} from "./sim/game";
import { buildBlueprint, buildCustomInvention, computeRedistributionUnlocked } from "./sim/inventions";
import { evaluateLogic } from "./sim/logic";
import { canAdvanceSetup, emptySetupDraft, type SetupDraft } from "./sim/setup";
import { LIMITS } from "./sim/limits";
import {
  defaultResourcePool,
  evaluateResources,
  solvedCount,
} from "./sim/resources";
import {
  cultureChoiceLabel,
  customizationHint,
  emulationBanner,
  worldLabel,
} from "./sim/scoring";
import {
  clearAllLocalData,
  clearGame,
  createRenditionId,
  loadBaselineId,
  loadGame,
  loadRenditions,
  loadSession,
  saveBaselineId,
  saveGame,
  saveRenditions,
  saveSession,
} from "./sim/storage";
import { sanitizeText } from "./sim/text";
import type {
  BorderOpenness,
  BorderPoint,
  ComputeId,
  DeckId,
  DeckMode,
  DomainId,
  FutureResource,
  GameState,
  GlobalZoneId,
  HabitatChassis,
  NetworkId,
  RadarKey,
  RegionPresetId,
  RenditionSnapshot,
  ResourceCost,
  ScenarioResponse,
  SimState,
  WorldTypeId,
} from "./types";
import type { CoreResourceId } from "./types";

export default function App() {
  const [game, setGame] = useState<GameState>(() => loadGame());
  const [sim, setSim] = useState<SimState>(() =>
    loadGame().launched ? loadSession() : cloneSimState(DEFAULT_SIM_STATE),
  );
  const [setup, setSetup] = useState<SetupDraft>(() => emptySetupDraft());
  const [renditions, setRenditions] = useState<RenditionSnapshot[]>(() => loadRenditions());
  const [baselineId, setBaselineId] = useState<string | null>(() => loadBaselineId());
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [renditionName, setRenditionName] = useState("");
  const [selectedDomain, setSelectedDomain] = useState<DomainId | null>(null);
  const [domainFilter, setDomainFilter] = useState<DomainId | "all">("all");
  const [statusFilter, setStatusFilter] = useState<ScenarioStatusFilter>("all");
  const [activeTab, setActiveTab] = useState<CommandTabId>("scope");
  const [borderTool, setBorderTool] = useState<BorderTool>("idle");
  const [draftBorder, setDraftBorder] = useState<BorderPoint[]>([]);
  const [customizeOpen, setCustomizeOpen] = useState(false);
  const [heatOpen, setHeatOpen] = useState(false);
  const [resourcesOpen, setResourcesOpen] = useState(false);
  const [responseEditor, setResponseEditor] = useState<ResponseEditorTarget | null>(null);
  const [status, setStatus] = useState("Complete the World Charter to launch TerraNova.");
  const [compactBrand, setCompactBrand] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(max-width: 759px)").matches,
  );
  const [briefingOpen, setBriefingOpen] = useState(() => !loadGame().launched);
  const gameRef = useRef(game);
  const simRef = useRef(sim);

  const liveGame = useMemo(
    () => (game.launched ? refreshGameReadouts(sim, game) : game),
    [game, sim],
  );
  const scores = useMemo(() => liveScores(sim, liveGame), [sim, liveGame]);
  const environment = useMemo(() => liveEnvironment(sim, liveGame), [sim, liveGame]);
  const logic = useMemo(() => evaluateLogic(sim), [sim]);
  const resources = useMemo(() => evaluateResources(sim), [sim]);
  const solved = solvedCount(sim);
  const inSetup = !liveGame.launched;
  const turnBlocked =
    Boolean(liveGame.pendingDispatchId) || Boolean(liveGame.pendingWildcardId) || liveGame.reportOpen;
  const selectedCompute = getOption(COMPUTE_OPTIONS, sim.computeId);
  const selectedNetwork = getOption(NETWORK_OPTIONS, sim.networkId);
  const baseline = renditions.find((item) => item.id === baselineId) ?? renditions[0] ?? null;
  const banner = emulationBanner(sim);
  const hint = customizationHint(sim);

  useEffect(() => {
    gameRef.current = liveGame;
    simRef.current = sim;
  }, [liveGame, sim]);

  useEffect(() => {
    saveSession(sim);
  }, [sim]);

  useEffect(() => {
    saveGame(liveGame);
  }, [liveGame]);

  useEffect(() => {
    saveRenditions(renditions);
  }, [renditions]);

  useEffect(() => {
    saveBaselineId(baselineId);
  }, [baselineId]);

  const radarSeries = useMemo<RadarSeries[]>(() => {
    const series: RadarSeries[] = [
      { id: "current", label: "Current mix", scores, kind: "current" },
    ];
    if (baseline) {
      series.push({
        id: baseline.id,
        label: baseline.name,
        scores: baseline.scores,
        kind: "baseline",
      });
    }
    for (const id of compareIds) {
      const match = renditions.find((item) => item.id === id);
      if (match && match.id !== baseline?.id) {
        series.push({
          id: match.id,
          label: match.name,
          scores: match.scores,
          kind: "compare",
        });
      }
    }
    return series;
  }, [baseline, compareIds, renditions, scores]);

  const updateSim = (patch: Partial<SimState>) => {
    setSim((prev) => ({ ...prev, ...patch }));
  };

  const handleWorldType = (worldType: WorldTypeId) => {
    setSim((prev) => ({ ...prev, worldType }));
    setBorderTool("idle");
    setActiveTab("scope");
    closeDrawers();
    setStatus(`Switched emulation scope to ${worldType === "global" ? "Global World" : worldType === "isolated" ? "Isolated Country / Region" : "Custom Habitat"}.`);
  };

  const handleSelectDomain = (domainId: DomainId, optionId: string) => {
    setSim((prev) => ({
      ...prev,
      domainSelections: { ...prev.domainSelections, [domainId]: optionId },
    }));
    setSelectedDomain(domainId);
  };

  const closeDrawers = () => {
    setCustomizeOpen(false);
    setHeatOpen(false);
    setResourcesOpen(false);
    setResponseEditor(null);
  };

  const jumpToDomain = (domainId: DomainId) => {
    setSelectedDomain(domainId);
    setDomainFilter(domainId);
    setActiveTab("domains");
  };

  const jumpToScenario = (scenarioId: string) => {
    const scenario = getScenario(scenarioId);
    setActiveTab("domains");
    setStatusFilter("all");
    setDomainFilter("all");
    if (scenario) setSelectedDomain(scenario.domainId);
    window.setTimeout(() => {
      document.getElementById(`scenario-${scenarioId}`)?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 40);
  };

  const openResources = () => {
    closeDrawers();
    setResourcesOpen(true);
  };

  const clampCostValue = (value: number) => {
    if (!Number.isFinite(value)) return 0;
    return Math.max(LIMITS.minResourceCost, Math.min(LIMITS.maxResourceCost, Math.round(value * 10) / 10));
  };

  const clampImpactValue = (value: number) => {
    if (!Number.isFinite(value)) return 0;
    return Math.max(LIMITS.minImpact, Math.min(LIMITS.maxImpact, Math.round(value * 10) / 10));
  };

  const clampCapacity = (value: number) => {
    if (!Number.isFinite(value)) return 0;
    return Math.max(
      LIMITS.minResourceCapacity,
      Math.min(LIMITS.maxResourceCapacity, Math.round(value * 10) / 10),
    );
  };

  const handleSolveScenario = (scenarioId: string, responseId: string) => {
    setSim((prev) => {
      const next = {
        ...prev,
        scenarioProgress: {
          ...prev.scenarioProgress,
          [scenarioId]: { solved: true, responseId },
        },
      };
      setGame((current) => {
        const scenario = getScenario(scenarioId);
        let updated = appendChronicle(
          current,
          chronicleEntry(current, "scenario", "Scenario solved", scenario?.title ?? "Scenario"),
        );
        updated = refreshGameReadouts(next, updated);
        if (shouldOpenReport(next, updated)) {
          updated = { ...updated, reportOpen: true, playing: false };
        }
        return updated;
      });
      return next;
    });
    const scenario = getScenario(scenarioId);
    if (scenario) setSelectedDomain(scenario.domainId);
    setStatus(`Marked “${scenario?.title ?? "scenario"}” solved. Resources and radars updated.`);
  };

  const handleUnsolveScenario = (scenarioId: string) => {
    setSim((prev) => ({
      ...prev,
      scenarioProgress: {
        ...prev.scenarioProgress,
        [scenarioId]: {
          solved: false,
          responseId: prev.scenarioProgress[scenarioId]?.responseId ?? null,
        },
      },
    }));
    setStatus("Scenario cleared. Its resource cost returned to the pool.");
  };

  const handleSaveResponse = (scenarioId: string, response: ScenarioResponse) => {
    const cost: ResourceCost = {
      compute: clampCostValue(response.cost.compute),
      power: clampCostValue(response.cost.power),
      capital: clampCostValue(response.cost.capital),
      talent: clampCostValue(response.cost.talent),
    };
    const impact = {
      happiness: clampImpactValue(response.impact.happiness),
      health: clampImpactValue(response.impact.health),
      investment: clampImpactValue(response.impact.investment),
    };
    const label =
      sanitizeText(response.label, LIMITS.responseLabel).trim() ||
      (response.stance === "custom" ? "Custom response" : response.label);
    const summary = sanitizeText(response.summary, LIMITS.responseSummary);

    setSim((prev) => {
      if (response.stance === "custom") {
        const current = prev.customResponses[scenarioId] ?? [];
        const nextCustom = current.some((item) => item.id === response.id)
          ? current.map((item) =>
              item.id === response.id ? { ...item, label, summary, cost, impact } : item,
            )
          : [...current, { ...response, label, summary, cost, impact, stance: "custom" as const }];
        return {
          ...prev,
          customResponses: { ...prev.customResponses, [scenarioId]: nextCustom },
        };
      }
      return {
        ...prev,
        responseOverrides: {
          ...prev.responseOverrides,
          [response.id]: { label, summary, cost, impact },
        },
      };
    });
  };

  const handleResetResponse = (_scenarioId: string, responseId: string) => {
    setSim((prev) => {
      const next = { ...prev.responseOverrides };
      delete next[responseId];
      return { ...prev, responseOverrides: next };
    });
    setStatus("Response restored to its default cost and impact.");
  };

  const handleAddCustomResponse = (scenarioId: string) => {
    const scenario = getScenario(scenarioId);
    if (!scenario) return;
    const existing = sim.customResponses[scenarioId] ?? [];
    if (existing.length >= LIMITS.maxCustomResponses) {
      setStatus(`You can add up to ${LIMITS.maxCustomResponses} custom responses per scenario.`);
      return;
    }
    const balanced = scenario.responses[1];
    const created: ScenarioResponse = {
      id: `custom-${scenarioId}-${Date.now()}`,
      label: "Custom response",
      summary: "Operator-defined response with custom resource cost and radar impact.",
      stance: "custom",
      cost: { ...balanced.cost },
      impact: { ...balanced.impact },
    };
    setSim((prev) => ({
      ...prev,
      customResponses: {
        ...prev.customResponses,
        [scenarioId]: [...(prev.customResponses[scenarioId] ?? []), created],
      },
    }));
    closeDrawers();
    setResponseEditor({ scenarioId, responseId: created.id });
    setStatus("Custom response added. Tune its cost and impact, then select it to solve.");
  };

  const handleDeleteCustomResponse = (scenarioId: string, responseId: string) => {
    setSim((prev) => {
      const remaining = (prev.customResponses[scenarioId] ?? []).filter(
        (item) => item.id !== responseId,
      );
      const progress = prev.scenarioProgress[scenarioId];
      return {
        ...prev,
        customResponses: { ...prev.customResponses, [scenarioId]: remaining },
        scenarioProgress: {
          ...prev.scenarioProgress,
          [scenarioId]:
            progress?.responseId === responseId
              ? { solved: false, responseId: null }
              : progress ?? { solved: false, responseId: null },
        },
      };
    });
    setResponseEditor(null);
    setStatus("Custom response removed.");
  };

  const updateActivePool = (updater: (pool: SimState["resourcePools"][WorldTypeId]) => SimState["resourcePools"][WorldTypeId]) => {
    setSim((prev) => ({
      ...prev,
      resourcePools: {
        ...prev.resourcePools,
        [prev.worldType]: updater(prev.resourcePools[prev.worldType]),
      },
    }));
  };

  const handleCapacity = (resourceId: CoreResourceId, value: number) => {
    updateActivePool((pool) => ({ ...pool, [resourceId]: clampCapacity(value) }));
  };

  const handleAddFuture = (resource: FutureResource) => {
    const pool = sim.resourcePools[sim.worldType];
    if (pool.future.length >= LIMITS.maxFutureResources) {
      setStatus(`You can add up to ${LIMITS.maxFutureResources} future resources per scope.`);
      return;
    }
    updateActivePool((current) => ({
      ...current,
      future: [
        ...current.future,
        {
          ...resource,
          name: sanitizeText(resource.name, LIMITS.resourceName).trim() || "Future resource",
          unit: sanitizeText(resource.unit, LIMITS.resourceUnit),
          capacity: clampCapacity(resource.capacity),
        },
      ],
    }));
    setStatus(`Added future resource “${resource.name}” to the ${sim.worldType} pool.`);
  };

  const handleUpdateFuture = (resource: FutureResource) => {
    updateActivePool((pool) => ({
      ...pool,
      future: pool.future.map((item) =>
        item.id === resource.id
          ? {
              ...resource,
              name: sanitizeText(resource.name, LIMITS.resourceName),
              unit: sanitizeText(resource.unit, LIMITS.resourceUnit),
              capacity: clampCapacity(resource.capacity),
            }
          : item,
      ),
    }));
  };

  const handleRemoveFuture = (id: string) => {
    updateActivePool((pool) => ({
      ...pool,
      future: pool.future.filter((item) => item.id !== id),
    }));
  };

  const handleResetResources = () => {
    updateActivePool(() => defaultResourcePool(sim.worldType));
    setStatus("Resource pool restored to the defaults for this emulation scope.");
  };

  const handleSaveRendition = () => {
    if (renditions.length >= LIMITS.maxRenditions) {
      setStatus(`You can keep up to ${LIMITS.maxRenditions} renditions in this browser.`);
      return;
    }
    const name =
      sanitizeText(renditionName, LIMITS.renditionName).trim() ||
      `Rendition ${renditions.length + 1}`;
    const snapshot: RenditionSnapshot = {
      id: createRenditionId(),
      name,
      createdAt: Date.now(),
      state: cloneSimState(sim),
      worldLabel: worldLabel(sim),
      cultureChoice: cultureChoiceLabel(sim),
      scores: { ...scores },
    };
    setRenditions((prev) => [...prev, snapshot]);
    if (!baselineId) setBaselineId(snapshot.id);
    setRenditionName("");
    setActiveTab("telemetry");
    setStatus(`Saved “${name}” locally in this browser.`);
  };

  const returnToSetup = (message: string) => {
    const reset = resetToSetup();
    clearGame();
    setSim(reset.sim);
    setGame(reset.game);
    setSetup(emptySetupDraft());
    setSelectedDomain(null);
    setBorderTool("idle");
    setDraftBorder([]);
    setActiveTab("scope");
    setDomainFilter("all");
    setStatusFilter("all");
    closeDrawers();
    setBriefingOpen(true);
    setStatus(message);
  };

  const handleNewGame = () => {
    returnToSetup("New Game started. Complete the World Charter to launch again.");
  };

  const handleLaunch = () => {
    if (!canAdvanceSetup(setup) || setup.step !== 3) return;
    if (!setup.worldType || !setup.mandate || !setup.heatPreset || !setup.difficulty || !setup.strategicBetId) return;
    const charterName = sanitizeText(setup.charterName, LIMITS.charterName).trim();
    if (!charterName) return;

    const nextSim = cloneSimState(DEFAULT_SIM_STATE);
    nextSim.worldType = setup.worldType;
    nextSim.closedZones = [...setup.closedZones];
    nextSim.regionPreset = setup.regionPreset ?? "united-states";
    nextSim.regionName = sanitizeText(setup.regionName, LIMITS.regionName).trim() || nextSim.regionName;
    nextSim.habitatChassis = setup.habitatChassis ?? "spaceship";
    nextSim.customWorldDesc =
      sanitizeText(setup.habitatName, LIMITS.customWorldDesc).trim() || nextSim.customWorldDesc;
    nextSim.resourcePools = {
      ...nextSim.resourcePools,
      [setup.worldType]: {
        ...setup.pool,
        future: setup.pool.future.map((item) => ({ ...item })),
      },
    };

    const launched = launchGame(nextSim, {
      charterName,
      mandate: setup.mandate,
      heatPreset: setup.heatPreset,
      difficulty: setup.difficulty,
      strategicBetId: setup.strategicBetId,
    });
    setSim(launched.sim);
    setGame(launched.game);
    setActiveTab("domains");
    setBriefingOpen(false);
    setStatus(`Launched “${charterName}” at 2030 Q1.`);
  };

  const handleNextQuarter = () => {
    const result = advanceQuarter(simRef.current, gameRef.current);
    if (result.blocked) {
      setStatus(
        gameRef.current.pendingWildcardId
          ? "Resolve the unexpected wildcard before advancing another quarter."
          : gameRef.current.pendingDispatchId
            ? "Resolve the 2030 Dispatch before advancing another quarter."
            : "The charter cannot advance right now.",
      );
      return;
    }
    setSim(result.sim);
    setGame(result.game);
    setStatus(`Advanced to ${result.game.year} Q${result.game.quarter}.`);
  };

  const handlePlayPause = () => {
    if (turnBlocked) {
      setStatus("Resolve the open dispatch or charter review before playing.");
      return;
    }
    setGame((prev) => ({ ...prev, playing: !prev.playing }));
  };

  const handleDispatchChoice = (choiceId: string) => {
    const result = resolveDispatch(simRef.current, gameRef.current, choiceId);
    setSim(result.sim);
    setGame(result.game);
    setStatus("Dispatch resolved. The charter can advance again.");
  };

  const handleTriggerWildcard = () => {
    const result = triggerWildcard(simRef.current, gameRef.current);
    if (result.blocked) {
      setStatus("Resolve the open event before triggering another wildcard.");
      return;
    }
    setGame(result.game);
    setStatus("Unexpected wildcard triggered.");
  };

  const handleWildcardChoice = (choiceId: string) => {
    const result = resolveWildcard(simRef.current, gameRef.current, choiceId);
    setSim(result.sim);
    setGame(result.game);
    setStatus("Wildcard resolved. The charter can advance again.");
  };

  const handleBuildBlueprint = (blueprintId: string) => {
    const next = buildBlueprint(sim, blueprintId);
    if (!next) {
      setStatus("That invention is already built or the lab is at capacity.");
      return;
    }
    setSim(next);
    setGame((prev) =>
      appendChronicle(
        prev,
        chronicleEntry(prev, "invention", "Invention built", blueprintId),
      ),
    );
    setStatus("Invention built. Standing gains are now live.");
  };

  const handleBuildCustom = (draft: {
    name: string;
    description: string;
    governance: import("./types").GovernanceModel;
    target: import("./types").InventionTarget;
    rdCost: ResourceCost;
  }) => {
    const next = buildCustomInvention(sim, draft);
    if (!next) {
      setStatus("Enter an invention name before building.");
      return;
    }
    setSim(next);
    setGame((prev) =>
      appendChronicle(prev, chronicleEntry(prev, "invention", "Custom invention built", draft.name)),
    );
    setStatus(`Built “${draft.name}”.`);
  };

  const toggleZone = (zoneId: GlobalZoneId) => {
    setSim((prev) => {
      const closed = prev.closedZones.includes(zoneId)
        ? prev.closedZones.filter((id) => id !== zoneId)
        : [...prev.closedZones, zoneId];
      return { ...prev, closedZones: closed };
    });
  };

  const setZoneOpen = (zoneId: GlobalZoneId, open: boolean) => {
    setSim((prev) => {
      const currentlyClosed = prev.closedZones.includes(zoneId);
      if (open && currentlyClosed) {
        return { ...prev, closedZones: prev.closedZones.filter((id) => id !== zoneId) };
      }
      if (!open && !currentlyClosed) {
        return { ...prev, closedZones: [...prev.closedZones, zoneId] };
      }
      return prev;
    });
  };

  const openAllZones = () => {
    setSim((prev) => ({ ...prev, closedZones: [] }));
    setStatus("All six world regions are open.");
  };

  const closePolar = () => {
    setSim((prev) => ({
      ...prev,
      closedZones: prev.closedZones.includes("polar-maritime")
        ? prev.closedZones
        : [...prev.closedZones, "polar-maritime"],
    }));
    setStatus("Polar region sealed.");
  };

  const applyNorthernBloc = () => {
    setSim((prev) => ({
      ...prev,
      closedZones: GLOBAL_ZONE_IDS.filter((zoneId) => !NORTHERN_BLOC_ZONES.includes(zoneId)),
    }));
    setStatus("Northern Bloc active: North America, Europe, and Polar remain open.");
  };

  const regionNameForPreset = (preset: RegionPresetId): string => {
    if (preset === "custom-drawn") return "Custom Drawn Border";
    return REGION_PRESETS.find((item) => item.id === preset)?.label ?? "United States";
  };

  const handleRegionPreset = (preset: RegionPresetId) => {
    setSim((prev) => ({
      ...prev,
      regionPreset: preset,
      regionName: regionNameForPreset(preset),
    }));
    if (preset === "custom-drawn" && !sim.borderClosed) {
      setBorderTool("vertex");
      setCustomizeOpen(false);
      setStatus("Draw a custom border on the live map.");
      document.getElementById("world-viewport")?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
      return;
    }
    setBorderTool("idle");
  };

  const handleBorderTool = (tool: BorderTool) => {
    setBorderTool(tool);
    if (tool !== "idle") {
      setCustomizeOpen(false);
      setStatus(
        tool === "freehand"
          ? "Freehand border drawing is live on the map."
          : "Tap the map to place border vertices.",
      );
      document.getElementById("world-viewport")?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  };

  const cycleDeck = (deckId: DeckId) => {
    setSim((prev) => {
      const current = prev.deckModes[deckId];
      const next: DeckMode =
        current === "active" ? "expanded" : current === "expanded" ? "sealed" : "active";
      return { ...prev, deckModes: { ...prev.deckModes, [deckId]: next } };
    });
  };

  const setDeckMode = (deckId: DeckId, mode: DeckMode) => {
    setSim((prev) => ({
      ...prev,
      deckModes: { ...prev.deckModes, [deckId]: mode },
    }));
  };

  const addBorderPoint = (point: BorderPoint) => {
    setDraftBorder((prev) => {
      if (prev.length >= LIMITS.maxBorderPoints) return prev;
      const last = prev[prev.length - 1];
      if (last && Math.hypot(last.x - point.x, last.y - point.y) < 0.012) return prev;
      return [...prev, point];
    });
  };

  const closeBorder = () => {
    if (draftBorder.length < 3) {
      setStatus("Close Shape needs at least three border points.");
      return;
    }
    setSim((prev) => ({
      ...prev,
      regionPreset: "custom-drawn",
      regionName: prev.regionName.trim() ? prev.regionName : "Custom Drawn Border",
      customBorder: draftBorder.map((point) => ({ ...point })),
      borderClosed: true,
    }));
    setBorderTool("idle");
    setStatus("Custom region border closed and populated.");
  };

  const clearBorder = () => {
    setDraftBorder([]);
    setBorderTool("idle");
    setSim((prev) => ({
      ...prev,
      regionPreset: prev.regionPreset === "custom-drawn" ? "united-states" : prev.regionPreset,
      regionName:
        prev.regionPreset === "custom-drawn" ? "United States" : prev.regionName,
      customBorder: [],
      borderClosed: false,
    }));
    setStatus("Region border cleared.");
  };

  const handleClearEverything = () => {
    clearAllLocalData();
    setSim(cloneSimState(DEFAULT_SIM_STATE));
    setGame(defaultGameState());
    setSetup(emptySetupDraft());
    setRenditions([]);
    setBaselineId(null);
    setCompareIds([]);
    setRenditionName("");
    setSelectedDomain(null);
    setBorderTool("idle");
    setDraftBorder([]);
    setActiveTab("scope");
    setDomainFilter("all");
    setStatusFilter("all");
    closeDrawers();
    setBriefingOpen(true);
    setStatus("Reset complete. Local renditions and session data were cleared.");
  };

  useEffect(() => {
    const media = window.matchMedia("(max-width: 759px)");
    const syncBrand = () => setCompactBrand(media.matches);
    syncBrand();
    media.addEventListener("change", syncBrand);
    return () => media.removeEventListener("change", syncBrand);
  }, []);

  useEffect(() => {
    if (!liveGame.launched || !liveGame.playing || turnBlocked) return;
    const timer = window.setInterval(() => {
      handleNextQuarter();
    }, PLAY_CADENCE_MS);
    return () => window.clearInterval(timer);
  }, [liveGame.launched, liveGame.playing, turnBlocked]);

  return (
    <div className={inSetup ? "app-shell setup-mode" : "app-shell"}>
      {inSetup ? <WarRoomBackdrop /> : null}
      <header className="topbar">
        <div className="topbar-main">
          <div className="brand-lockup">
            <TerraNovaLogo theme="dark" compact={compactBrand} />
            <div className="brand-copy">
              <p className="eyebrow">SYS // TERRANOVA BRIDGE</p>
              <h1 className={compactBrand ? undefined : "brand-title-lockup"}>TerraNova</h1>
              <p className="brand-subtitle">2030 WORLD STRATEGY SIMULATOR</p>
            </div>
          </div>
          <div className="topbar-actions">
            {liveGame.launched ? (
              <button type="button" className="btn primary" onClick={handleSaveRendition}>
                Save rendition
              </button>
            ) : null}
            <button type="button" className="btn ghost" onClick={handleNewGame}>
              New Game
            </button>
          </div>
        </div>
        <div className="telemetry-strip" aria-label="Bridge telemetry">
          <span className="telemetry-pill">
            <span className="status-light" /> SYS // ONLINE
          </span>
          <span className="telemetry-pill">
            <span className="status-light amber" /> HEAT // {sim.heat}%
          </span>
          <span className="telemetry-pill">
            {liveGame.launched ? `${liveGame.year} Q${liveGame.quarter}` : "SETUP // REQUIRED"}
          </span>
          <span className="telemetry-pill">SOLVED // {solved}/15</span>
          {liveGame.launched ? (
            <span className="telemetry-pill">SCORE // {liveGame.charterScore}</span>
          ) : null}
          <span className={resources.depleted ? "telemetry-pill danger" : "telemetry-pill"}>
            {resources.depleted ? "RESOURCES // DEPLETED" : "RESOURCES // LIVE"}
          </span>
          <span className="telemetry-pill">LOCAL // ONLY</span>
        </div>
      </header>

      <main className="page">
        {inSetup ? (
          briefingOpen ? (
            <IntroBriefing onComplete={() => setBriefingOpen(false)} />
          ) : (
            <CharterSetup
              draft={setup}
              onChange={setSetup}
              onLaunch={handleLaunch}
              onWatchBriefing={() => setBriefingOpen(true)}
            />
          )
        ) : (
          <>
        <DepletionBanner
          evaluation={resources}
          onOpenResources={openResources}
          onJumpToScenario={jumpToScenario}
        />
        <CrisisBanner
          active={crisisActive(liveGame)}
          streak={liveGame.depletedStreak}
          onOpenResources={openResources}
        />

        <TimeHud
          game={liveGame}
          solved={solved}
          blocked={turnBlocked}
          onPlayPause={handlePlayPause}
          onNextQuarter={handleNextQuarter}
          onTriggerWildcard={handleTriggerWildcard}
          onOpenLab={() => setActiveTab("inventions")}
        />

        <ScopeSelector worldType={sim.worldType} onChange={handleWorldType} />

        <EmulationBar
          banner={banner}
          hint={hint}
          onCustomize={() => {
            closeDrawers();
            setCustomizeOpen(true);
          }}
        />

        <KpiStrip
          scores={scores}
          environment={environment}
          heat={sim.heat}
          strained={resources.depleted}
          onOpenHeat={() => {
            closeDrawers();
            setHeatOpen(true);
          }}
        />

        <ResourceMeter
          evaluation={resources}
          compact
          onCustomize={openResources}
          computeLocked={!computeRedistributionUnlocked(sim)}
        />

        <LogicPanel
          logic={logic}
          sim={sim}
          difficulty={liveGame.difficulty}
          clueRequested={liveGame.clueRequested}
          onClue={() => setGame((prev) => ({ ...prev, clueRequested: true }))}
        />

        <section className="live-grid">
          <article className="panel viewport-panel" id="world-viewport">
            <div className="panel-head compact-head">
              <p className="section-kicker">HOLO TABLE // LIVE</p>
              <h2>World emulation view</h2>
            </div>
            <WorldCanvas
              state={{
                worldType: sim.worldType,
                customWorldDesc: sim.customWorldDesc,
                heat: sim.heat,
                computeId: sim.computeId,
                networkId: sim.networkId,
                domainSelections: sim.domainSelections,
                scores,
                selectedDomain,
                closedZones: sim.closedZones,
                regionPreset: sim.regionPreset,
                regionName: sim.regionName,
                customBorder: sim.customBorder,
                borderClosed: sim.borderClosed,
                showDistricts: sim.showDistricts,
                showMapOverlay: sim.showMapOverlay,
                habitatChassis: sim.habitatChassis,
                deckModes: sim.deckModes,
                habitatPopulation: sim.habitatPopulation,
                solvedCount: solved,
                stability: liveGame.stability,
                strained: resources.depleted,
                crisis: crisisActive(liveGame) || liveGame.outageActive,
                wildcardActive: Boolean(liveGame.pendingWildcardId) || liveGame.outageActive,
                thriving:
                  !resources.depleted &&
                  scores.happiness >= 70 &&
                  scores.health >= 70 &&
                  liveGame.stability >= 70,
              }}
              draftBorder={draftBorder}
              borderTool={sim.worldType === "isolated" ? borderTool : "idle"}
              onSelectDomain={jumpToDomain}
              onToggleZone={toggleZone}
              onCycleDeck={cycleDeck}
              onAddBorderPoint={addBorderPoint}
            />
            <p className="help-text">
              {sim.worldType === "global"
                ? "Drag the globe to rotate. Tap a zone to seal or reopen it."
                : sim.worldType === "isolated"
                  ? "Tap a district node to open that domain, or draw a custom border from Scope & Boundaries."
                  : "Tap a deck to cycle Active, Expanded, and Sealed. People move through open compartments."}{" "}
              Compute hub: {selectedCompute.label}. Network: {selectedNetwork.label}.
            </p>
            <p className="status-line" role="status">
              {status}
            </p>
          </article>

          <article className={resources.depleted ? "panel radar-panel strained" : "panel radar-panel"}>
            <div className="panel-head">
              <p className="section-kicker">RADAR LOCK // 3-AXIS</p>
              <h2>Three-radar balance</h2>
              <p>
                {resources.depleted
                  ? "Resource strain is pulling the live radars down until solutions are retuned."
                  : baseline
                    ? `Dashed line = baseline “${baseline.name}”`
                    : "Save a rendition to pin a baseline"}
              </p>
            </div>
            <RadarChart series={radarSeries} />
            <ul className="legend">
              <li>
                <span className="swatch current" /> Current mix
              </li>
              {baseline ? (
                <li>
                  <span className="swatch baseline" /> Baseline
                </li>
              ) : null}
              {compareIds.length > 0 ? (
                <li>
                  <span className="swatch compare" /> Compared renditions
                </li>
              ) : null}
            </ul>
          </article>
        </section>

        <ChroniclePanel entries={liveGame.chronicle} />

        <CommandDeck
          sim={sim}
          scores={scores}
          activeTab={activeTab}
          selectedDomain={selectedDomain}
          domainFilter={domainFilter}
          statusFilter={statusFilter}
          borderTool={borderTool}
          draftCount={draftBorder.length}
          renditionName={renditionName}
          renditions={renditions}
          baselineId={baseline?.id ?? null}
          compareIds={compareIds}
          onTabChange={setActiveTab}
          onSelectDomain={handleSelectDomain}
          onDomainFilter={setDomainFilter}
          onStatusFilter={setStatusFilter}
          onSolveScenario={handleSolveScenario}
          onUnsolveScenario={handleUnsolveScenario}
          onCustomizeResponse={(scenarioId, responseId) => {
            closeDrawers();
            setResponseEditor({ scenarioId, responseId });
          }}
          onAddCustomResponse={handleAddCustomResponse}
          onCustomizeResources={openResources}
          onJumpToScenario={jumpToScenario}
          onCompute={(computeId: ComputeId) => updateSim({ computeId })}
          onComputeAllocation={(computeAllocation) => updateSim({ computeAllocation })}
          onNetwork={(networkId: NetworkId) => updateSim({ networkId })}
          onHeat={(heat) => updateSim({ heat })}
          onInfra={(key, value) =>
            setSim((prev) => ({ ...prev, infra: { ...prev.infra, [key]: value } }))
          }
          onTwistChange={(customTwist) => updateSim({ customTwist })}
          onBoostChange={(twistBoost: RadarKey) => updateSim({ twistBoost })}
          onSetZoneOpen={setZoneOpen}
          onOpenAllZones={openAllZones}
          onClosePolar={closePolar}
          onNorthernBloc={applyNorthernBloc}
          onRegionPreset={handleRegionPreset}
          onRegionName={(regionName) => updateSim({ regionName })}
          onBorderOpenness={(borderOpenness: BorderOpenness) => updateSim({ borderOpenness })}
          onBorderTool={handleBorderTool}
          onCloseBorder={closeBorder}
          onClearBorder={clearBorder}
          onShowDistricts={(showDistricts) => updateSim({ showDistricts })}
          onShowMapOverlay={(showMapOverlay) => updateSim({ showMapOverlay })}
          onChassis={(chassis: HabitatChassis) => updateSim({ habitatChassis: chassis })}
          onSetDeckMode={setDeckMode}
          onHabitatLabel={(customWorldDesc) => updateSim({ customWorldDesc })}
          onPopulation={(habitatPopulation) => updateSim({ habitatPopulation })}
          onNameChange={setRenditionName}
          onSave={handleSaveRendition}
          onLoad={(id) => {
            const match = renditions.find((item) => item.id === id);
            if (!match) return;
            setSim(cloneSimState(match.state));
            setDraftBorder([]);
            setBorderTool("idle");
            closeDrawers();
            setStatus(`Loaded “${match.name}” into the live simulator.`);
          }}
          onDelete={(id) => {
            setRenditions((prev) => prev.filter((item) => item.id !== id));
            setCompareIds((prev) => prev.filter((item) => item !== id));
            if (baselineId === id) setBaselineId(null);
            setStatus("Rendition deleted from this browser.");
          }}
          onSetBaseline={(id) => {
            setBaselineId(id);
            setStatus("Baseline updated. Live deltas now compare against that rendition.");
          }}
          onToggleCompare={(id) => {
            setCompareIds((prev) =>
              prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id].slice(-3),
            );
          }}
          onClearRenditions={() => {
            setRenditions([]);
            setBaselineId(null);
            setCompareIds([]);
            setStatus("Saved renditions cleared from this browser.");
          }}
          onBuildBlueprint={handleBuildBlueprint}
          onBuildCustom={handleBuildCustom}
          onComputeShare={(domainId, value) =>
            setSim((prev) => ({
              ...prev,
              computeShares: { ...prev.computeShares, [domainId]: value },
            }))
          }
        />
          </>
        )}

        <section className={inSetup ? "panel privacy-panel setup-privacy" : "panel privacy-panel"}>
          <h2>Security and privacy</h2>
          <p>
            TerraNova runs entirely in your browser with synthetic scenario data. There are
            no external APIs, no tracking, and no personal data collected. Named renditions
            and the current mix are stored only in this browser&apos;s localStorage.
          </p>
          <button type="button" className="btn danger" onClick={handleClearEverything}>
            Reset and clear local data
          </button>
        </section>
      </main>

      <CustomizeDrawer
        open={customizeOpen}
        sim={sim}
        scores={scores}
        borderTool={borderTool}
        draftCount={draftBorder.length}
        onClose={() => setCustomizeOpen(false)}
        onSetZoneOpen={setZoneOpen}
        onOpenAllZones={openAllZones}
        onClosePolar={closePolar}
        onNorthernBloc={applyNorthernBloc}
        onInfra={(key, value) =>
          setSim((prev) => ({ ...prev, infra: { ...prev.infra, [key]: value } }))
        }
        onRegionPreset={handleRegionPreset}
        onRegionName={(regionName) => updateSim({ regionName })}
        onBorderOpenness={(borderOpenness) => updateSim({ borderOpenness })}
        onBorderTool={handleBorderTool}
        onCloseBorder={closeBorder}
        onClearBorder={clearBorder}
        onShowDistricts={(showDistricts) => updateSim({ showDistricts })}
        onShowMapOverlay={(showMapOverlay) => updateSim({ showMapOverlay })}
        onChassis={(chassis: HabitatChassis) => updateSim({ habitatChassis: chassis })}
        onSetDeckMode={setDeckMode}
        onHabitatLabel={(customWorldDesc) => updateSim({ customWorldDesc })}
        onPopulation={(habitatPopulation) => updateSim({ habitatPopulation })}
      />

      <HeatDrawer
        open={heatOpen}
        heat={sim.heat}
        onHeat={(heat) => updateSim({ heat })}
        onClose={() => setHeatOpen(false)}
      />

      <ResourceDrawer
        open={resourcesOpen}
        sim={sim}
        onClose={() => setResourcesOpen(false)}
        onCapacity={handleCapacity}
        onAddFuture={handleAddFuture}
        onUpdateFuture={handleUpdateFuture}
        onRemoveFuture={handleRemoveFuture}
        onResetDefaults={handleResetResources}
      />

      <ResponseDrawer
        open={responseEditor !== null}
        sim={sim}
        target={responseEditor}
        onClose={() => setResponseEditor(null)}
        onSaveResponse={handleSaveResponse}
        onResetResponse={handleResetResponse}
        onDeleteCustom={handleDeleteCustomResponse}
      />

      <DispatchModal
        dispatchId={liveGame.launched ? liveGame.pendingDispatchId : null}
        worldType={sim.worldType}
        onChoose={handleDispatchChoice}
      />

      <WildcardModal
        wildcardId={liveGame.launched ? liveGame.pendingWildcardId : null}
        worldType={sim.worldType}
        difficulty={liveGame.difficulty}
        sim={sim}
        clueRequested={liveGame.clueRequested}
        onClue={() => setGame((prev) => ({ ...prev, clueRequested: true }))}
        onChoose={handleWildcardChoice}
      />

      <CharterReport
        open={liveGame.launched && liveGame.reportOpen}
        sim={sim}
        game={liveGame}
        scores={scores}
        environment={environment}
        onKeepPlaying={() =>
          setGame((prev) => ({
            ...prev,
            sandbox: true,
            reportOpen: false,
            termReviewed: true,
            playing: false,
          }))
        }
        onNewGame={handleNewGame}
      />
    </div>
  );
}
