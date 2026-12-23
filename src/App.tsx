import { useEffect, useMemo, useState } from "react";
import { CommandDeck, type CommandTabId } from "./components/CommandDeck";
import { CustomizeDrawer } from "./components/CustomizeDrawer";
import { EmulationBar } from "./components/EmulationBar";
import { HeatDrawer } from "./components/HeatDrawer";
import { KpiStrip } from "./components/KpiStrip";
import { RadarChart, type RadarSeries } from "./components/RadarChart";
import { ScopeSelector } from "./components/ScopeSelector";
import { WorldCanvas, type BorderTool } from "./components/WorldCanvas";
import {
  COMPUTE_OPTIONS,
  GLOBAL_ZONE_IDS,
  NETWORK_OPTIONS,
  NORTHERN_BLOC_ZONES,
  REGION_PRESETS,
  getOption,
} from "./data/catalog";
import { cloneSimState, DEFAULT_SIM_STATE } from "./sim/defaults";
import { LIMITS } from "./sim/limits";
import {
  computeScores,
  cultureChoiceLabel,
  customizationHint,
  emulationBanner,
  worldLabel,
} from "./sim/scoring";
import {
  clearAllLocalData,
  createRenditionId,
  loadBaselineId,
  loadRenditions,
  loadSession,
  saveBaselineId,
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
  GlobalZoneId,
  HabitatChassis,
  NetworkId,
  RadarKey,
  RegionPresetId,
  RenditionSnapshot,
  SimState,
  WorldTypeId,
} from "./types";

export default function App() {
  const [sim, setSim] = useState<SimState>(() => loadSession());
  const [renditions, setRenditions] = useState<RenditionSnapshot[]>(() => loadRenditions());
  const [baselineId, setBaselineId] = useState<string | null>(() => loadBaselineId());
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [renditionName, setRenditionName] = useState("");
  const [selectedDomain, setSelectedDomain] = useState<DomainId | null>(null);
  const [activeTab, setActiveTab] = useState<CommandTabId>("scope");
  const [borderTool, setBorderTool] = useState<BorderTool>("idle");
  const [draftBorder, setDraftBorder] = useState<BorderPoint[]>([]);
  const [customizeOpen, setCustomizeOpen] = useState(false);
  const [heatOpen, setHeatOpen] = useState(false);
  const [status, setStatus] = useState("Select one emulation scope, then watch the radars respond.");

  const scores = useMemo(() => computeScores(sim), [sim]);
  const selectedCompute = getOption(COMPUTE_OPTIONS, sim.computeId);
  const selectedNetwork = getOption(NETWORK_OPTIONS, sim.networkId);
  const baseline = renditions.find((item) => item.id === baselineId) ?? renditions[0] ?? null;
  const banner = emulationBanner(sim);
  const hint = customizationHint(sim);

  useEffect(() => {
    saveSession(sim);
  }, [sim]);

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
    setCustomizeOpen(false);
    setHeatOpen(false);
    setStatus(`Switched emulation scope to ${worldType === "global" ? "Global World" : worldType === "isolated" ? "Isolated Country / Region" : "Custom Habitat"}.`);
  };

  const handleSelectDomain = (domainId: DomainId, optionId: string) => {
    setSim((prev) => ({
      ...prev,
      domainSelections: { ...prev.domainSelections, [domainId]: optionId },
    }));
    setSelectedDomain(domainId);
  };

  const jumpToDomain = (domainId: DomainId) => {
    setSelectedDomain(domainId);
    setActiveTab("domains");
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

  const handleResetScenario = () => {
    setSim(cloneSimState(DEFAULT_SIM_STATE));
    setSelectedDomain(null);
    setBorderTool("idle");
    setDraftBorder([]);
    setActiveTab("scope");
    setCustomizeOpen(false);
    setHeatOpen(false);
    setStatus("Scenario controls restored to the beta defaults.");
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
    setRenditions([]);
    setBaselineId(null);
    setCompareIds([]);
    setRenditionName("");
    setSelectedDomain(null);
    setBorderTool("idle");
    setDraftBorder([]);
    setActiveTab("scope");
    setCustomizeOpen(false);
    setHeatOpen(false);
    setStatus("Reset complete. Local renditions and session data were cleared.");
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-main">
          <div>
            <p className="eyebrow">SYS // CLEAN SLATE BRIDGE</p>
            <h1>Clean Slate World Simulator</h1>
          </div>
          <div className="topbar-actions">
            <button type="button" className="btn primary" onClick={handleSaveRendition}>
              Save rendition
            </button>
            <button type="button" className="btn ghost" onClick={handleResetScenario}>
              Reset scenario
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
          <span className="telemetry-pill">LOCAL // ONLY</span>
        </div>
      </header>

      <main className="page">
        <ScopeSelector worldType={sim.worldType} onChange={handleWorldType} />

        <EmulationBar
          banner={banner}
          hint={hint}
          onCustomize={() => {
            setHeatOpen(false);
            setCustomizeOpen(true);
          }}
        />

        <KpiStrip
          scores={scores}
          heat={sim.heat}
          onOpenHeat={() => {
            setCustomizeOpen(false);
            setHeatOpen(true);
          }}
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

          <article className="panel radar-panel">
            <div className="panel-head">
              <p className="section-kicker">RADAR LOCK // 3-AXIS</p>
              <h2>Three-radar balance</h2>
              <p>
                {baseline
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

        <CommandDeck
          sim={sim}
          scores={scores}
          activeTab={activeTab}
          selectedDomain={selectedDomain}
          borderTool={borderTool}
          draftCount={draftBorder.length}
          renditionName={renditionName}
          renditions={renditions}
          baselineId={baseline?.id ?? null}
          compareIds={compareIds}
          onTabChange={setActiveTab}
          onSelectDomain={handleSelectDomain}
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
            setCustomizeOpen(false);
            setHeatOpen(false);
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
        />

        <section className="panel privacy-panel">
          <h2>Security and privacy</h2>
          <p>
            This beta runs entirely in your browser with synthetic scenario data. There are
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
    </div>
  );
}
