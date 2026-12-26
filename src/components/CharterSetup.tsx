import { CORE_RESOURCES } from "../data/scenarios";
import {
  COUNTRY_QUICK_PRESETS,
  GLOBAL_ZONES,
  HABITAT_CHASSIS,
  REGION_PRESETS,
  WORLD_TYPES,
} from "../data/catalog";
import { HEAT_PRESETS, MANDATES, STRATEGIC_BETS } from "../data/charter";
import { DIFFICULTIES, scaledDefaultPool } from "../data/difficulty";
import { LIMITS } from "../sim/limits";
import { defaultResourcePool, formatResource } from "../sim/resources";
import { setupStepHints, type SetupDraft } from "../sim/setup";
import { sanitizeText } from "../sim/text";
import type {
  CoreResourceId,
  GlobalZoneId,
  RegionPresetId,
  WorldTypeId,
} from "../types";
import { TerraNovaLogo } from "./TerraNovaLogo";

type CharterSetupProps = {
  draft: SetupDraft;
  onChange: (draft: SetupDraft) => void;
  onLaunch: () => void;
  onWatchBriefing: () => void;
};

function regionNameForPreset(preset: RegionPresetId): string {
  if (preset === "custom-drawn") return "Custom Drawn Border";
  return REGION_PRESETS.find((item) => item.id === preset)?.label ?? "";
}

export function CharterSetup({ draft, onChange, onLaunch, onWatchBriefing }: CharterSetupProps) {
  const hints = setupStepHints(draft);
  const ready = hints.length === 0;
  const patch = (next: Partial<SetupDraft>) => onChange({ ...draft, ...next });

  const selectScope = (worldType: WorldTypeId) => {
    onChange({
      ...draft,
      worldType,
      pool: draft.difficulty
        ? scaledDefaultPool(worldType, draft.difficulty)
        : defaultResourcePool(worldType),
      poolLocked: false,
      regionsConfirmed: false,
      regionConfirmed: false,
      habitatConfirmed: false,
    });
  };

  const toggleZone = (zoneId: GlobalZoneId) => {
    const closed = draft.closedZones.includes(zoneId)
      ? draft.closedZones.filter((id) => id !== zoneId)
      : [...draft.closedZones, zoneId];
    patch({ closedZones: closed, regionsConfirmed: false });
  };

  const setCapacity = (resourceId: CoreResourceId, value: number) => {
    const next = Number.isFinite(value) ? value : 0;
    patch({
      pool: {
        ...draft.pool,
        [resourceId]: Math.max(
          LIMITS.minResourceCapacity,
          Math.min(LIMITS.maxResourceCapacity, Math.round(next * 10) / 10),
        ),
      },
      poolLocked: false,
    });
  };

  return (
    <section className="charter-setup charter-popout panel" aria-labelledby="charter-setup-title">
      <div className="panel-head popout-head">
        <div className="popout-brand">
          <TerraNovaLogo theme="light" />
        </div>
        <p className="one-time-badge">ONE-TIME CHARTER SETUP</p>
        <p className="section-kicker">TERRANOVA // WORLD CHARTER</p>
        <h2 id="charter-setup-title">Complete the World Charter to launch</h2>
        <p>
          This white launch card is a one-time gate. Fill every required choice, then the
          live TerraNova simulation opens on the dark holographic command deck.
        </p>
        <button type="button" className="btn ghost briefing-replay" onClick={onWatchBriefing}>
          Replay intro briefing
        </button>
      </div>

      <ol className="setup-steps" aria-label="Charter setup steps">
        {[
          { id: 1, label: "Scope" },
          { id: 2, label: "Doctrine" },
          { id: 3, label: "Resources" },
        ].map((step) => (
          <li
            key={step.id}
            className={draft.step === step.id ? "setup-step current" : draft.step > step.id ? "setup-step done" : "setup-step"}
          >
            <span>{String(step.id).padStart(2, "0")}</span>
            {step.label}
          </li>
        ))}
      </ol>

      {draft.step === 1 ? (
        <div className="setup-stack">
          <h3>Step 1 — World scope and configuration</h3>
          <div className="scope-tabs" role="radiogroup" aria-label="Required world scope">
            {WORLD_TYPES.map((option) => {
              const id = option.id as WorldTypeId;
              const selected = draft.worldType === id;
              return (
                <button
                  key={id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  className={selected ? "scope-tab selected" : "scope-tab"}
                  onClick={() => selectScope(id)}
                >
                  <span className="scope-tab-kicker">
                    {id === "global" ? "01 // PLANETARY" : id === "isolated" ? "02 // REGIONAL" : "03 // HABITAT"}
                  </span>
                  <span className="scope-tab-title">
                    {id === "global" ? "Global" : id === "isolated" ? "Country" : "Habitat"}
                  </span>
                  <span className="scope-tab-short">
                    {id === "global" ? "Global" : id === "isolated" ? "Country" : "Habitat"}
                  </span>
                </button>
              );
            })}
          </div>

          {draft.worldType === "global" ? (
            <div className="setup-block">
              <p className="help-text">Confirm which starting regions remain active. At least one region must stay open.</p>
              <div className="chip-row" role="group" aria-label="Starting regions">
                {GLOBAL_ZONES.map((zone) => {
                  const open = !draft.closedZones.includes(zone.id);
                  return (
                    <button
                      key={zone.id}
                      type="button"
                      className={open ? "chip selected" : "chip sealed"}
                      aria-pressed={open}
                      onClick={() => toggleZone(zone.id)}
                    >
                      {zone.label}
                    </button>
                  );
                })}
              </div>
              <button
                type="button"
                className={draft.regionsConfirmed ? "btn primary" : "btn ghost"}
                onClick={() => patch({ regionsConfirmed: true })}
                disabled={GLOBAL_ZONES.length - draft.closedZones.length < 1}
              >
                {draft.regionsConfirmed ? "Regions confirmed" : "Confirm active regions"}
              </button>
            </div>
          ) : null}

          {draft.worldType === "isolated" ? (
            <div className="setup-block">
              <p className="help-text">Pick a country, or choose a custom drawn border, then confirm the name.</p>
              <div className="chip-row" role="group" aria-label="Country presets">
                {COUNTRY_QUICK_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    className={draft.regionPreset === preset.id ? "chip selected" : "chip"}
                    aria-pressed={draft.regionPreset === preset.id}
                    onClick={() =>
                      patch({
                        regionPreset: preset.id,
                        regionName: regionNameForPreset(preset.id),
                        regionConfirmed: false,
                      })
                    }
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
              <label className="field">
                <span>Country or region name</span>
                <input
                  type="text"
                  value={draft.regionName}
                  maxLength={LIMITS.regionName}
                  onChange={(event) =>
                    patch({
                      regionName: sanitizeText(event.target.value, LIMITS.regionName),
                      regionConfirmed: false,
                    })
                  }
                />
              </label>
              <button
                type="button"
                className={draft.regionConfirmed ? "btn primary" : "btn ghost"}
                disabled={!draft.regionPreset || !draft.regionName.trim()}
                onClick={() => patch({ regionConfirmed: true })}
              >
                {draft.regionConfirmed ? "Country confirmed" : "Confirm country name"}
              </button>
            </div>
          ) : null}

          {draft.worldType === "custom" ? (
            <div className="setup-block">
              <p className="help-text">Pick a chassis, then enter and confirm the habitat name.</p>
              <div className="option-grid">
                {HABITAT_CHASSIS.map((chassis) => (
                  <button
                    key={chassis.id}
                    type="button"
                    className={draft.habitatChassis === chassis.id ? "option-card selected" : "option-card"}
                    aria-pressed={draft.habitatChassis === chassis.id}
                    onClick={() => patch({ habitatChassis: chassis.id, habitatConfirmed: false })}
                  >
                    <span className="option-title">{chassis.label}</span>
                    <span className="option-summary">{chassis.summary}</span>
                  </button>
                ))}
              </div>
              <label className="field">
                <span>Habitat name</span>
                <input
                  type="text"
                  value={draft.habitatName}
                  maxLength={LIMITS.customWorldDesc}
                  onChange={(event) =>
                    patch({
                      habitatName: sanitizeText(event.target.value, LIMITS.customWorldDesc),
                      habitatConfirmed: false,
                    })
                  }
                />
              </label>
              <button
                type="button"
                className={draft.habitatConfirmed ? "btn primary" : "btn ghost"}
                disabled={!draft.habitatChassis || !draft.habitatName.trim()}
                onClick={() => patch({ habitatConfirmed: true })}
              >
                {draft.habitatConfirmed ? "Habitat confirmed" : "Confirm habitat name"}
              </button>
            </div>
          ) : null}
        </div>
      ) : null}

      {draft.step === 2 ? (
        <div className="setup-stack">
          <h3>Step 2 — Charter doctrine and decision heat</h3>
          <label className="field">
            <span>Charter / simulation name</span>
            <input
              type="text"
              value={draft.charterName}
              maxLength={LIMITS.charterName}
              onChange={(event) =>
                patch({ charterName: sanitizeText(event.target.value, LIMITS.charterName) })
              }
            />
          </label>
          <div className="option-grid" role="radiogroup" aria-label="Primary mandate">
            {MANDATES.map((mandate) => (
              <button
                key={mandate.id}
                type="button"
                role="radio"
                aria-checked={draft.mandate === mandate.id}
                className={draft.mandate === mandate.id ? "option-card selected" : "option-card"}
                onClick={() => patch({ mandate: mandate.id })}
              >
                <span className="option-title">{mandate.label}</span>
                <span className="option-summary">{mandate.summary}</span>
              </button>
            ))}
          </div>
          <div className="chip-row" role="radiogroup" aria-label="Starting decision heat">
            {HEAT_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                role="radio"
                aria-checked={draft.heatPreset === preset.id}
                className={draft.heatPreset === preset.id ? "chip selected" : "chip"}
                onClick={() => patch({ heatPreset: preset.id })}
              >
                {preset.label}
              </button>
            ))}
          </div>
          {draft.heatPreset ? (
            <p className="help-text">
              {HEAT_PRESETS.find((item) => item.id === draft.heatPreset)?.summary}
            </p>
          ) : null}
          <div className="option-grid" role="radiogroup" aria-label="Required difficulty">
            {DIFFICULTIES.map((level) => (
              <button
                key={level.id}
                type="button"
                role="radio"
                aria-checked={draft.difficulty === level.id}
                className={draft.difficulty === level.id ? "option-card selected" : "option-card"}
                onClick={() =>
                  patch({
                    difficulty: level.id,
                    pool: scaledDefaultPool(draft.worldType ?? "global", level.id),
                    poolLocked: false,
                  })
                }
              >
                <span className="option-title">{level.label}</span>
                <span className="option-summary">{level.summary}</span>
              </button>
            ))}
          </div>
        </div>
      ) : null}

      {draft.step === 3 ? (
        <div className="setup-stack">
          <h3>Step 3 — Starting resource charter</h3>
          <p className="help-text">
            Review the starting pool. Keep the world defaults or retune a line, then lock the
            charter and pick one strategic bet.
          </p>
          <div className="setup-resource-grid">
            {CORE_RESOURCES.map((resource) => (
              <label key={resource.id} className="field">
                <span>
                  {resource.label} · {resource.unit}
                </span>
                <input
                  type="number"
                  min={LIMITS.minResourceCapacity}
                  max={LIMITS.maxResourceCapacity}
                  value={draft.pool[resource.id]}
                  onChange={(event) => setCapacity(resource.id, Number(event.target.value))}
                />
              </label>
            ))}
          </div>
          <div className="chip-row">
            <button
              type="button"
              className="btn ghost"
              onClick={() =>
                patch({
                  pool: draft.difficulty
                    ? scaledDefaultPool(draft.worldType ?? "global", draft.difficulty)
                    : defaultResourcePool(draft.worldType ?? "global"),
                  poolLocked: false,
                })
              }
            >
              Restore world defaults
            </button>
            <button
              type="button"
              className={draft.poolLocked ? "btn primary" : "btn ghost"}
              onClick={() => patch({ poolLocked: true })}
            >
              {draft.poolLocked ? "Pool locked" : "Lock starting pool"}
            </button>
          </div>
          <p className="help-text">
            Locked readout: COMPUTE {formatResource(draft.pool.compute)} · POWER{" "}
            {formatResource(draft.pool.power)} · CAPITAL {formatResource(draft.pool.capital)} ·
            TALENT {formatResource(draft.pool.talent)}
          </p>
          <div className="option-grid" role="radiogroup" aria-label="Starting strategic bet">
            {STRATEGIC_BETS.map((bet) => (
              <button
                key={bet.id}
                type="button"
                role="radio"
                aria-checked={draft.strategicBetId === bet.id}
                className={draft.strategicBetId === bet.id ? "option-card selected" : "option-card"}
                onClick={() => patch({ strategicBetId: bet.id })}
              >
                <span className="option-title">{bet.label}</span>
                <span className="option-summary">{bet.summary}</span>
              </button>
            ))}
          </div>
        </div>
      ) : null}

      {hints.length > 0 ? (
        <ul className="setup-hints" aria-live="polite">
          {hints.map((hint) => (
            <li key={hint}>{hint}</li>
          ))}
        </ul>
      ) : (
        <p className="help-text">All required choices for this step are filled.</p>
      )}

      <div className="setup-actions">
        {draft.step > 1 ? (
          <button
            type="button"
            className="btn ghost"
            onClick={() => patch({ step: (draft.step - 1) as 1 | 2 })}
          >
            Back
          </button>
        ) : null}
        {draft.step < 3 ? (
          <button
            type="button"
            className="btn primary"
            disabled={!ready}
            onClick={() => patch({ step: (draft.step + 1) as 2 | 3 })}
          >
            Next
          </button>
        ) : (
          <button type="button" className="btn primary" disabled={!ready} onClick={onLaunch}>
            Launch Simulation
          </button>
        )}
      </div>
    </section>
  );
}
