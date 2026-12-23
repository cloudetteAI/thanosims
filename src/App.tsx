import { useEffect, useMemo, useState } from "react";
import { HeatSlider } from "./components/HeatSlider";
import { MetricCards } from "./components/MetricCards";
import { OptionCard } from "./components/OptionCard";
import { RadarChart, type RadarSeries } from "./components/RadarChart";
import { RenditionPanel } from "./components/RenditionPanel";
import { RewriteLab } from "./components/RewriteLab";
import { ScopeControls } from "./components/ScopeControls";
import { WorldCanvas, type BorderTool } from "./components/WorldCanvas";
import {
  COMPUTE_OPTIONS,
  DOMAINS,
  NETWORK_OPTIONS,
  WORLD_TYPES,
  getOption,
} from "./data/catalog";
import { cloneSimState, cycleDeckMode, DEFAULT_SIM_STATE } from "./sim/defaults";
import { LIMITS } from "./sim/limits";
import { computeScores, cultureChoiceLabel, worldLabel } from "./sim/scoring";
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
import { heatShortLabel, sanitizeText } from "./sim/text";
import type {
  BorderPoint,
  ComputeId,
  DeckId,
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
  const [borderTool, setBorderTool] = useState<BorderTool>("idle");
  const [draftBorder, setDraftBorder] = useState<BorderPoint[]>([]);
  const [status, setStatus] = useState("Remix the world and watch the radars respond.");

  const scores = useMemo(() => computeScores(sim), [sim]);
  const selectedWorld = getOption(WORLD_TYPES, sim.worldType);
  const selectedCompute = getOption(COMPUTE_OPTIONS, sim.computeId);
  const selectedNetwork = getOption(NETWORK_OPTIONS, sim.networkId);
  const baseline = renditions.find((item) => item.id === baselineId) ?? renditions[0] ?? null;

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

  const handleSelectDomain = (domainId: DomainId, optionId: string) => {
    setSim((prev) => ({
      ...prev,
      domainSelections: { ...prev.domainSelections, [domainId]: optionId },
    }));
    setSelectedDomain(domainId);
  };

  const jumpToDomain = (domainId: DomainId) => {
    setSelectedDomain(domainId);
    document.getElementById(`domain-${domainId}`)?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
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
    setStatus(`Saved “${name}” locally in this browser.`);
  };

  const handleResetScenario = () => {
    setSim(cloneSimState(DEFAULT_SIM_STATE));
    setSelectedDomain(null);
    setBorderTool("idle");
    setDraftBorder([]);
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

  const cycleDeck = (deckId: DeckId) => {
    setSim((prev) => ({ ...prev, deckModes: cycleDeckMode(prev, deckId) }));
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
          <span className="telemetry-pill">RADAR LOCK</span>
          <span className="telemetry-pill">LIFE SIGNS // LIVE</span>
          <span className="telemetry-pill">LOCAL // ONLY</span>
        </div>
      </header>

      <main className="page">
        <section className="hero-copy">
          <p>
            Reallocate today&apos;s real resources to optimize human efficiency and raise
            happiness across the board. Toggle world type, remix compute and networking,
            throttle decision heat, and solve six world domains.
          </p>
          <p className="status-line" role="status">
            {status}
          </p>
        </section>

        <MetricCards
          scores={scores}
          baseline={baseline?.scores ?? null}
          heat={sim.heat}
          heatDetail={heatShortLabel(sim.heat)}
        />

        <section className="live-grid">
          <article className="panel">
            <div className="panel-head">
              <p className="section-kicker">HOLO TABLE // LIVE</p>
              <h2>World emulation view</h2>
              <p>
                {sim.worldType === "custom"
                  ? `Active habitat: ${sim.customWorldDesc || "Custom closed-loop world"}`
                  : `Active scope: ${selectedWorld.label} — ${selectedWorld.summary}`}
              </p>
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
                customBorder: sim.customBorder,
                borderClosed: sim.borderClosed,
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
            <ScopeControls
              sim={sim}
              borderTool={borderTool}
              draftCount={draftBorder.length}
              onToggleZone={toggleZone}
              onRegionPreset={(preset: RegionPresetId) => {
                setSim((prev) => ({ ...prev, regionPreset: preset }));
                setBorderTool("idle");
              }}
              onBorderTool={setBorderTool}
              onCloseBorder={closeBorder}
              onClearBorder={clearBorder}
              onChassis={(chassis: HabitatChassis) => updateSim({ habitatChassis: chassis })}
              onCycleDeck={cycleDeck}
              onHabitatLabel={(customWorldDesc) => updateSim({ customWorldDesc })}
              onPopulation={(habitatPopulation) => updateSim({ habitatPopulation })}
            />
            <p className="help-text">
              {sim.worldType === "global"
                ? "Drag the globe to rotate. Tap a zone to seal or reopen it."
                : sim.worldType === "isolated"
                  ? "Tap a district node to jump to that domain, or draw a custom border."
                  : "Tap a deck to cycle Active, Expanded, and Sealed. People move through open compartments."}{" "}
              Compute hub: {selectedCompute.label}. Network: {selectedNetwork.label}.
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

        <section className="panel" id="base-sim">
          <div className="section-head">
            <p className="eyebrow">1. Base Sim World & Component Remix</p>
            <h2>Choose the world, then remix the stack</h2>
            <p className="section-copy">
              Pick the world boundary, throttle how aggressive the clean-slate changes are,
              and remix compute plus networking instead of assuming today&apos;s defaults.
            </p>
          </div>

          <h3>What kind of world are you emulating?</h3>
          <div className="option-grid">
            {WORLD_TYPES.map((option) => (
              <OptionCard
                key={option.id}
                option={option}
                selected={sim.worldType === option.id}
                onSelect={() => updateSim({ worldType: option.id as WorldTypeId })}
              />
            ))}
          </div>

          <p className="help-text">
            Scope editing lives on the holographic viewport above: seal globe zones, draw a
            regional border, or retask habitat decks.
          </p>

          <HeatSlider heat={sim.heat} onChange={(heat) => updateSim({ heat })} />

          <h3>Compute chips — remix how silicon is allocated in this world</h3>
          <div className="option-grid">
            {COMPUTE_OPTIONS.map((option) => (
              <OptionCard
                key={option.id}
                option={option}
                selected={sim.computeId === option.id}
                onSelect={() => updateSim({ computeId: option.id as ComputeId })}
              />
            ))}
          </div>

          <h3>Networking requirements — decide what connectivity this world actually needs</h3>
          <div className="option-grid">
            {NETWORK_OPTIONS.map((option) => (
              <OptionCard
                key={option.id}
                option={option}
                selected={sim.networkId === option.id}
                onSelect={() => updateSim({ networkId: option.id as NetworkId })}
              />
            ))}
          </div>
        </section>

        <section className="panel" id="domains">
          <div className="section-head">
            <p className="eyebrow">2. Six World Domains</p>
            <h2>Solve how the world actually works</h2>
            <p className="section-copy">
              Pick one option in each domain. Every choice feeds Happiness, Health, and
              Investment, and the city canvas updates to match.
            </p>
          </div>

          {DOMAINS.map((domain) => {
            const currentId = sim.domainSelections[domain.id];
            return (
              <div
                key={domain.id}
                id={`domain-${domain.id}`}
                className={
                  selectedDomain === domain.id ? "domain-block highlighted" : "domain-block"
                }
              >
                <div>
                  <h3>{domain.name}</h3>
                  <p className="section-copy">{domain.prompt}</p>
                </div>
                <div className="option-grid">
                  {domain.options.map((option) => (
                    <OptionCard
                      key={option.id}
                      option={option}
                      selected={currentId === option.id}
                      onSelect={() => handleSelectDomain(domain.id, option.id)}
                    />
                  ))}
                </div>
              </div>
            );
          })}
        </section>

        <RewriteLab
          customTwist={sim.customTwist}
          twistBoost={sim.twistBoost}
          onTwistChange={(customTwist) => updateSim({ customTwist })}
          onBoostChange={(twistBoost: RadarKey) => updateSim({ twistBoost })}
        />

        <section className="panel">
          <div className="section-head">
            <p className="eyebrow">Domain contribution</p>
            <h2>Which choices are pulling the most weight</h2>
          </div>
          <div className="contrib-list">
            {DOMAINS.map((domain) => {
              const option = getOption(domain.options, sim.domainSelections[domain.id]);
              const total =
                option.impact.happiness + option.impact.health + option.impact.investment;
              return (
                <div key={domain.id} className="contrib-row">
                  <div>
                    <strong>{domain.name}</strong>
                    <p>{option.label}</p>
                  </div>
                  <progress max={30} value={total}>
                    {total} pts
                  </progress>
                  <span>{total} pts</span>
                </div>
              );
            })}
          </div>
        </section>

        <RenditionPanel
          renditionName={renditionName}
          renditions={renditions}
          baselineId={baseline?.id ?? null}
          compareIds={compareIds}
          currentScores={scores}
          currentHeat={sim.heat}
          currentCulture={cultureChoiceLabel(sim)}
          onNameChange={setRenditionName}
          onSave={handleSaveRendition}
          onLoad={(id) => {
            const match = renditions.find((item) => item.id === id);
            if (!match) return;
            setSim(cloneSimState(match.state));
            setDraftBorder([]);
            setBorderTool("idle");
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
    </div>
  );
}
