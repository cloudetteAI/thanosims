import {
  GLOBAL_ZONES,
  HABITAT_CHASSIS,
  HABITAT_DECKS,
  REGION_PRESETS,
} from "../data/catalog";
import { LIMITS } from "../sim/limits";
import { sanitizeText } from "../sim/text";
import type {
  DeckId,
  DeckMode,
  GlobalZoneId,
  HabitatChassis,
  RegionPresetId,
  SimState,
} from "../types";
import { ToggleSwitch } from "./ToggleSwitch";
import type { BorderTool } from "./WorldCanvas";

type ScopeControlsProps = {
  sim: SimState;
  borderTool: BorderTool;
  draftCount: number;
  onSetZoneOpen: (zoneId: GlobalZoneId, open: boolean) => void;
  onRegionPreset: (preset: RegionPresetId) => void;
  onBorderTool: (tool: BorderTool) => void;
  onCloseBorder: () => void;
  onClearBorder: () => void;
  onShowDistricts: (show: boolean) => void;
  onShowMapOverlay: (show: boolean) => void;
  onChassis: (chassis: HabitatChassis) => void;
  onSetDeckMode: (deckId: DeckId, mode: DeckMode) => void;
  onHabitatLabel: (label: string) => void;
  onPopulation: (population: number) => void;
};

const DECK_MODES: DeckMode[] = ["active", "expanded", "sealed"];

export function ScopeControls({
  sim,
  borderTool,
  draftCount,
  onSetZoneOpen,
  onRegionPreset,
  onBorderTool,
  onCloseBorder,
  onClearBorder,
  onShowDistricts,
  onShowMapOverlay,
  onChassis,
  onSetDeckMode,
  onHabitatLabel,
  onPopulation,
}: ScopeControlsProps) {
  if (sim.worldType === "global") {
    const openCount = GLOBAL_ZONES.length - sim.closedZones.length;
    return (
      <div className="scope-panel">
        <p className="section-kicker">GLOBE // ZONE CONTAINMENT</p>
        <p className="help-text">
          Open or seal each of the six world zones. Closed zones dim on the globe and pull
          the three radars down.
        </p>
        <p className="zone-summary">
          Zone status: {openCount} open · {sim.closedZones.length} sealed
        </p>
        <div className="toggle-stack">
          {GLOBAL_ZONES.map((zone) => {
            const open = !sim.closedZones.includes(zone.id);
            return (
              <ToggleSwitch
                key={zone.id}
                id={`zone-${zone.id}`}
                label={zone.label}
                detail={open ? "Open corridor" : "Sealed containment"}
                checked={open}
                onChange={(nextOpen) => onSetZoneOpen(zone.id, nextOpen)}
              />
            );
          })}
        </div>
      </div>
    );
  }

  if (sim.worldType === "isolated") {
    return (
      <div className="scope-panel">
        <p className="section-kicker">CARTOGRAPHY // REGION SCOPE</p>
        <p className="help-text">
          Pick a preset country or region, or draw a custom border on the live map.
        </p>
        <label className="field">
          <span>Preset region</span>
          <select
            value={sim.regionPreset === "custom-drawn" ? "custom-drawn" : sim.regionPreset}
            onChange={(event) => {
              const next = event.target.value as RegionPresetId;
              if (next !== "custom-drawn") onRegionPreset(next);
            }}
          >
            {REGION_PRESETS.map((preset) => (
              <option key={preset.id} value={preset.id}>
                {preset.label}
              </option>
            ))}
            {sim.regionPreset === "custom-drawn" ? (
              <option value="custom-drawn">Custom drawn border</option>
            ) : null}
          </select>
        </label>
        <div className="chip-row">
          <button
            type="button"
            className={borderTool === "vertex" ? "chip selected" : "chip"}
            aria-pressed={borderTool === "vertex"}
            onClick={() => onBorderTool(borderTool === "vertex" ? "idle" : "vertex")}
          >
            Draw Border
          </button>
          <button
            type="button"
            className={borderTool === "freehand" ? "chip selected" : "chip"}
            aria-pressed={borderTool === "freehand"}
            onClick={() => onBorderTool(borderTool === "freehand" ? "idle" : "freehand")}
          >
            Freehand
          </button>
          <button type="button" className="chip" onClick={onCloseBorder}>
            Close Shape
          </button>
          <button type="button" className="chip" onClick={onClearBorder}>
            Reset
          </button>
        </div>
        <p className="help-text">
          {sim.regionPreset === "custom-drawn" && sim.borderClosed
            ? "Custom border is closed and populated with district nodes."
            : `Draft vertices: ${draftCount}. Close Shape needs at least three points.`}
        </p>
        <div className="toggle-stack">
          <ToggleSwitch
            id="overlay-districts"
            label="District nodes"
            detail="Show civic district markers on the region map"
            checked={sim.showDistricts}
            onChange={onShowDistricts}
          />
          <ToggleSwitch
            id="overlay-grid"
            label="Cartographic overlay"
            detail="Show the holographic survey grid"
            checked={sim.showMapOverlay}
            onChange={onShowMapOverlay}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="scope-panel">
      <p className="section-kicker">HABITAT // CHASSIS AND DECKS</p>
      <p className="help-text">
        Choose a self-contained chassis, name the habitat, then set each deck to Active,
        Expanded, or Sealed.
      </p>
      <label className="field">
        <span>Habitat chassis</span>
        <select
          value={sim.habitatChassis}
          onChange={(event) => onChassis(event.target.value as HabitatChassis)}
        >
          {HABITAT_CHASSIS.map((chassis) => (
            <option key={chassis.id} value={chassis.id}>
              {chassis.label}
            </option>
          ))}
        </select>
      </label>
      <label className="field">
        <span>Habitat name</span>
        <input
          type="text"
          value={sim.customWorldDesc}
          maxLength={LIMITS.customWorldDesc}
          placeholder="e.g., USV Meridian Spaceship"
          onChange={(event) =>
            onHabitatLabel(sanitizeText(event.target.value, LIMITS.customWorldDesc))
          }
        />
        <span className="char-count">
          {sim.customWorldDesc.length}/{LIMITS.customWorldDesc}
        </span>
      </label>
      <label className="field">
        <span>Population scale // {sim.habitatPopulation.toLocaleString("en-US")}</span>
        <input
          className="heat-slider"
          type="range"
          min={LIMITS.minPopulation}
          max={LIMITS.maxPopulation}
          step={5000}
          value={sim.habitatPopulation}
          onChange={(event) => onPopulation(Number(event.target.value))}
        />
      </label>
      <div className="deck-stack">
        {HABITAT_DECKS.map((deck) => (
          <div key={deck.id} className="deck-row">
            <span className="deck-name">{deck.label}</span>
            <div className="segmented" role="radiogroup" aria-label={`${deck.label} deck state`}>
              {DECK_MODES.map((mode) => (
                <button
                  key={mode}
                  type="button"
                  role="radio"
                  aria-checked={sim.deckModes[deck.id] === mode}
                  className={sim.deckModes[deck.id] === mode ? "chip selected" : "chip"}
                  onClick={() => onSetDeckMode(deck.id, mode)}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
