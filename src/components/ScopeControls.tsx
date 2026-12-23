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
  GlobalZoneId,
  HabitatChassis,
  RegionPresetId,
  SimState,
} from "../types";
import type { BorderTool } from "./WorldCanvas";

type ScopeControlsProps = {
  sim: SimState;
  borderTool: BorderTool;
  draftCount: number;
  onToggleZone: (zoneId: GlobalZoneId) => void;
  onRegionPreset: (preset: RegionPresetId) => void;
  onBorderTool: (tool: BorderTool) => void;
  onCloseBorder: () => void;
  onClearBorder: () => void;
  onChassis: (chassis: HabitatChassis) => void;
  onCycleDeck: (deckId: DeckId) => void;
  onHabitatLabel: (label: string) => void;
  onPopulation: (population: number) => void;
};

export function ScopeControls({
  sim,
  borderTool,
  draftCount,
  onToggleZone,
  onRegionPreset,
  onBorderTool,
  onCloseBorder,
  onClearBorder,
  onChassis,
  onCycleDeck,
  onHabitatLabel,
  onPopulation,
}: ScopeControlsProps) {
  if (sim.worldType === "global") {
    return (
      <div className="scope-panel">
        <p className="section-kicker">GLOBE // ZONE CONTAINMENT</p>
        <p className="help-text">
          Tap a zone on the globe or a chip to seal it. Closed zones dim under an amber
          containment perimeter and pull the three radars down.
        </p>
        <div className="chip-row">
          {GLOBAL_ZONES.map((zone) => {
            const closed = sim.closedZones.includes(zone.id);
            return (
              <button
                key={zone.id}
                type="button"
                className={closed ? "chip sealed" : "chip selected"}
                aria-pressed={closed}
                onClick={() => onToggleZone(zone.id)}
              >
                {closed ? `${zone.short} // SEALED` : `${zone.short} // OPEN`}
              </button>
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
          Preselect a country or region, or draw a new border on the map with mouse or touch.
        </p>
        <div className="chip-row">
          {REGION_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              className={sim.regionPreset === preset.id ? "chip selected" : "chip"}
              aria-pressed={sim.regionPreset === preset.id}
              onClick={() => onRegionPreset(preset.id)}
            >
              {preset.label}
            </button>
          ))}
        </div>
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
            Clear / Reset
          </button>
        </div>
        <p className="help-text">
          {sim.regionPreset === "custom-drawn" && sim.borderClosed
            ? "Custom border is closed and populated with district nodes."
            : `Draft vertices: ${draftCount}. Close Shape needs at least three points.`}
        </p>
      </div>
    );
  }

  return (
    <div className="scope-panel">
      <p className="section-kicker">HABITAT // CHASSIS AND DECKS</p>
      <p className="help-text">
        Choose the custom chassis, then tap a deck on the cutaway or a chip to cycle Active,
        Expanded, and Sealed.
      </p>
      <div className="chip-row">
        {HABITAT_CHASSIS.map((chassis) => (
          <button
            key={chassis.id}
            type="button"
            className={sim.habitatChassis === chassis.id ? "chip selected" : "chip"}
            aria-pressed={sim.habitatChassis === chassis.id}
            onClick={() => onChassis(chassis.id)}
          >
            {chassis.label}
          </button>
        ))}
      </div>
      <div className="chip-row">
        {HABITAT_DECKS.map((deck) => {
          const mode = sim.deckModes[deck.id];
          return (
            <button
              key={deck.id}
              type="button"
              className={mode === "sealed" ? "chip sealed" : "chip selected"}
              onClick={() => onCycleDeck(deck.id)}
            >
              {deck.short} // {mode.toUpperCase()}
            </button>
          );
        })}
      </div>
      <label className="field">
        <span>Habitat label</span>
        <input
          type="text"
          value={sim.customWorldDesc}
          maxLength={LIMITS.customWorldDesc}
          placeholder="e.g., Spaceship Meridian — civic decks online"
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
    </div>
  );
}