import {
  BORDER_OPENNESS,
  COUNTRY_QUICK_PRESETS,
  GLOBAL_ZONES,
  HABITAT_CHASSIS,
  HABITAT_DECKS,
  REGION_PRESETS,
} from "../data/catalog";
import { LIMITS } from "../sim/limits";
import { sanitizeText } from "../sim/text";
import type {
  BorderOpenness,
  DeckId,
  DeckMode,
  GlobalZoneId,
  HabitatChassis,
  RadarScores,
  RegionPresetId,
  SimState,
} from "../types";
import { ToggleSwitch } from "./ToggleSwitch";
import type { BorderTool } from "./WorldCanvas";

type ScopeControlsProps = {
  sim: SimState;
  scores?: RadarScores;
  borderTool: BorderTool;
  draftCount: number;
  idPrefix?: string;
  onSetZoneOpen: (zoneId: GlobalZoneId, open: boolean) => void;
  onOpenAllZones: () => void;
  onClosePolar: () => void;
  onNorthernBloc: () => void;
  onInfra: (key: "orbitalPowerRelays" | "openTradeCorridors", value: boolean) => void;
  onRegionPreset: (preset: RegionPresetId) => void;
  onRegionName: (name: string) => void;
  onBorderOpenness: (openness: BorderOpenness) => void;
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
  scores,
  borderTool,
  draftCount,
  idPrefix = "scope",
  onSetZoneOpen,
  onOpenAllZones,
  onClosePolar,
  onNorthernBloc,
  onInfra,
  onRegionPreset,
  onRegionName,
  onBorderOpenness,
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
          Turn world regions on or off. Sealed regions dim on the globe and pull Happiness,
          Health, and Investment down immediately.
        </p>
        {scores ? (
          <p className="zone-summary live-impact">
            Live impact · Happiness {scores.happiness} · Health {scores.health} · Investment{" "}
            {scores.investment}
          </p>
        ) : null}
        <p className="zone-summary">
          Zone status: {openCount} open · {sim.closedZones.length} sealed
        </p>
        <div className="chip-row" role="group" aria-label="Region quick actions">
          <button type="button" className="chip" onClick={onOpenAllZones}>
            Open All
          </button>
          <button type="button" className="chip" onClick={onClosePolar}>
            Close Polar
          </button>
          <button type="button" className="chip" onClick={onNorthernBloc}>
            Northern Bloc
          </button>
        </div>
        <div className="toggle-stack">
          {GLOBAL_ZONES.map((zone) => {
            const open = !sim.closedZones.includes(zone.id);
            return (
              <ToggleSwitch
                key={zone.id}
                id={`${idPrefix}-zone-${zone.id}`}
                label={zone.label}
                detail={
                  open
                    ? "ON · corridor live"
                    : "OFF · sealed · radars drop while this region stays closed"
                }
                checked={open}
                onChange={(nextOpen) => onSetZoneOpen(zone.id, nextOpen)}
              />
            );
          })}
        </div>
        <div className="toggle-stack">
          <ToggleSwitch
            id={`${idPrefix}-infra-orbital`}
            label="Orbital power relays"
            detail="Keep planetary baseload linked through orbital relays"
            checked={sim.infra.orbitalPowerRelays}
            onChange={(value) => onInfra("orbitalPowerRelays", value)}
          />
          <ToggleSwitch
            id={`${idPrefix}-infra-trade`}
            label="Open trade corridors"
            detail="Allow goods and compute to move across open regions"
            checked={sim.infra.openTradeCorridors}
            onChange={(value) => onInfra("openTradeCorridors", value)}
          />
        </div>
      </div>
    );
  }

  if (sim.worldType === "isolated") {
    return (
      <div className="scope-panel">
        <p className="section-kicker">CARTOGRAPHY // REGION SCOPE</p>
        <p className="help-text">
          Choose which country or region this world emulates, then set the border and label.
        </p>
        {scores ? (
          <p className="zone-summary live-impact">
            Live impact · Happiness {scores.happiness} · Health {scores.health} · Investment{" "}
            {scores.investment}
          </p>
        ) : null}
        <label className="field">
          <span>Country / region</span>
          <select
            value={sim.regionPreset}
            onChange={(event) => onRegionPreset(event.target.value as RegionPresetId)}
          >
            {REGION_PRESETS.map((preset) => (
              <option key={preset.id} value={preset.id}>
                {preset.label}
              </option>
            ))}
            <option value="custom-drawn">Custom Drawn Border</option>
          </select>
        </label>
        <div className="chip-row" role="group" aria-label="Quick country select">
          {COUNTRY_QUICK_PRESETS.map((preset) => (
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
        <label className="field">
          <span>Region label</span>
          <input
            type="text"
            value={sim.regionName}
            maxLength={LIMITS.regionName}
            placeholder="e.g., United States"
            onChange={(event) =>
              onRegionName(sanitizeText(event.target.value, LIMITS.regionName))
            }
          />
          <span className="char-count">
            {sim.regionName.length}/{LIMITS.regionName}
          </span>
        </label>
        <div className="field">
          <span>Border openness</span>
          <div className="segmented" role="radiogroup" aria-label="Border openness">
            {BORDER_OPENNESS.map((option) => (
              <button
                key={option.id}
                type="button"
                role="radio"
                aria-checked={sim.borderOpenness === option.id}
                className={sim.borderOpenness === option.id ? "chip selected" : "chip"}
                onClick={() => onBorderOpenness(option.id)}
              >
                {option.label}
              </button>
            ))}
          </div>
          <p className="help-text">
            {BORDER_OPENNESS.find((option) => option.id === sim.borderOpenness)?.detail}
          </p>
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
            id={`${idPrefix}-overlay-districts`}
            label="District nodes"
            detail="Show civic district markers on the region map"
            checked={sim.showDistricts}
            onChange={onShowDistricts}
          />
          <ToggleSwitch
            id={`${idPrefix}-overlay-grid`}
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
      {scores ? (
        <p className="zone-summary live-impact">
          Live impact · Happiness {scores.happiness} · Health {scores.health} · Investment{" "}
          {scores.investment}
        </p>
      ) : null}
      <div className="chip-row" role="group" aria-label="Habitat type">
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
      <label className="field">
        <span>Habitat type</span>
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
