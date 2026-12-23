import {
  COMPUTE_OPTIONS,
  DOMAIN_TAB_ORDER,
  DOMAINS,
  NETWORK_OPTIONS,
  getDomain,
  getOption,
} from "../data/catalog";
import { LIMITS } from "../sim/limits";
import { scoreTone, telemetryRows, type TelemetryRow } from "../sim/scoring";
import {
  computeAllocationLabel,
  sanitizeText,
} from "../sim/text";
import type {
  ComputeId,
  DeckId,
  DeckMode,
  DomainId,
  BorderOpenness,
  GlobalZoneId,
  HabitatChassis,
  NetworkId,
  RadarKey,
  RadarScores,
  RegionPresetId,
  RenditionSnapshot,
  SimState,
} from "../types";
import { HeatSlider } from "./HeatSlider";
import { RewriteLab } from "./RewriteLab";
import { ScopeControls } from "./ScopeControls";
import { ToggleSwitch } from "./ToggleSwitch";
import type { BorderTool } from "./WorldCanvas";

export type CommandTabId = "scope" | "compute" | "domains" | "telemetry";

const TABS: Array<{ id: CommandTabId; label: string; short: string }> = [
  { id: "scope", label: "Scope & Boundaries", short: "Scope" },
  { id: "compute", label: "Compute & Heat", short: "Compute" },
  { id: "domains", label: "World Domains", short: "Domains" },
  { id: "telemetry", label: "Telemetry Table", short: "Table" },
];

type CommandDeckProps = {
  sim: SimState;
  scores: RadarScores;
  activeTab: CommandTabId;
  selectedDomain: DomainId | null;
  borderTool: BorderTool;
  draftCount: number;
  renditionName: string;
  renditions: RenditionSnapshot[];
  baselineId: string | null;
  compareIds: string[];
  onTabChange: (tab: CommandTabId) => void;
  onSelectDomain: (domainId: DomainId, optionId: string) => void;
  onCompute: (computeId: ComputeId) => void;
  onComputeAllocation: (value: number) => void;
  onNetwork: (networkId: NetworkId) => void;
  onHeat: (heat: number) => void;
  onInfra: (key: keyof SimState["infra"], value: boolean) => void;
  onTwistChange: (value: string) => void;
  onBoostChange: (value: RadarKey) => void;
  onSetZoneOpen: (zoneId: GlobalZoneId, open: boolean) => void;
  onOpenAllZones: () => void;
  onClosePolar: () => void;
  onNorthernBloc: () => void;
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
  onNameChange: (value: string) => void;
  onSave: () => void;
  onLoad: (id: string) => void;
  onDelete: (id: string) => void;
  onSetBaseline: (id: string) => void;
  onToggleCompare: (id: string) => void;
  onClearRenditions: () => void;
};

function formatDelta(value: number): string {
  if (value > 0) return `+${value}`;
  return `${value}`;
}

function TelemetryTable({ rows }: { rows: TelemetryRow[] }) {
  return (
    <div className="table-wrap">
      <table className="compare-table telemetry-table">
        <thead>
          <tr>
            <th scope="col">System</th>
            <th scope="col">Chosen policy</th>
            <th scope="col">Heat multiplier</th>
            <th scope="col">Happiness Δ</th>
            <th scope="col">Health Δ</th>
            <th scope="col">Investment Δ</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              <th scope="row">{row.system}</th>
              <td data-label="Chosen policy">{row.policy}</td>
              <td data-label="Heat multiplier">{row.heatMultiplier}</td>
              <td data-label="Happiness Δ">{formatDelta(row.happiness)}</td>
              <td data-label="Health Δ">{formatDelta(row.health)}</td>
              <td data-label="Investment Δ">{formatDelta(row.investment)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function CommandDeck({
  sim,
  scores,
  activeTab,
  selectedDomain,
  borderTool,
  draftCount,
  renditionName,
  renditions,
  baselineId,
  compareIds,
  onTabChange,
  onSelectDomain,
  onCompute,
  onComputeAllocation,
  onNetwork,
  onHeat,
  onInfra,
  onTwistChange,
  onBoostChange,
  onSetZoneOpen,
  onOpenAllZones,
  onClosePolar,
  onNorthernBloc,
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
  onNameChange,
  onSave,
  onLoad,
  onDelete,
  onSetBaseline,
  onToggleCompare,
  onClearRenditions,
}: CommandDeckProps) {
  const rows = telemetryRows(sim);
  const focusedDomain = getDomain(selectedDomain ?? "economy");

  return (
    <section className="panel command-deck" id="command-deck">
      <div className="section-head">
        <p className="section-kicker">COMMAND DECK // TABBED CONTROLS</p>
        <h2>Tune the active emulation</h2>
      </div>
      <div className="deck-tabs" role="tablist" aria-label="Command deck">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            id={`tab-${tab.id}`}
            aria-selected={activeTab === tab.id}
            aria-controls={`panel-${tab.id}`}
            className={activeTab === tab.id ? "deck-tab selected" : "deck-tab"}
            onClick={() => onTabChange(tab.id)}
          >
            <span className="deck-tab-full">{tab.label}</span>
            <span className="deck-tab-short">{tab.short}</span>
          </button>
        ))}
      </div>

      {activeTab === "scope" ? (
        <div role="tabpanel" id="panel-scope" aria-labelledby="tab-scope">
          <ScopeControls
            sim={sim}
            scores={scores}
            borderTool={borderTool}
            draftCount={draftCount}
            onSetZoneOpen={onSetZoneOpen}
            onOpenAllZones={onOpenAllZones}
            onClosePolar={onClosePolar}
            onNorthernBloc={onNorthernBloc}
            onInfra={(key, value) => onInfra(key, value)}
            onRegionPreset={onRegionPreset}
            onRegionName={onRegionName}
            onBorderOpenness={onBorderOpenness}
            onBorderTool={onBorderTool}
            onCloseBorder={onCloseBorder}
            onClearBorder={onClearBorder}
            onShowDistricts={onShowDistricts}
            onShowMapOverlay={onShowMapOverlay}
            onChassis={onChassis}
            onSetDeckMode={onSetDeckMode}
            onHabitatLabel={onHabitatLabel}
            onPopulation={onPopulation}
          />
        </div>
      ) : null}

      {activeTab === "compute" ? (
        <div role="tabpanel" id="panel-compute" aria-labelledby="tab-compute" className="tab-stack">
          <HeatSlider heat={sim.heat} onChange={onHeat} />
          <label className="field">
            <span>
              Compute allocation // {sim.computeAllocation}% ·{" "}
              {computeAllocationLabel(sim.computeAllocation)}
            </span>
            <input
              className="heat-slider"
              type="range"
              min={LIMITS.minComputeAllocation}
              max={LIMITS.maxComputeAllocation}
              step={1}
              value={sim.computeAllocation}
              onChange={(event) => onComputeAllocation(Number(event.target.value))}
            />
          </label>
          <label className="field">
            <span>Chip architecture</span>
            <select
              value={sim.computeId}
              onChange={(event) => onCompute(event.target.value as ComputeId)}
            >
              {COMPUTE_OPTIONS.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
          <p className="help-text">{getOption(COMPUTE_OPTIONS, sim.computeId).summary}</p>
          <label className="field">
            <span>Networking topology</span>
            <select
              value={sim.networkId}
              onChange={(event) => onNetwork(event.target.value as NetworkId)}
            >
              {NETWORK_OPTIONS.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
          <p className="help-text">{getOption(NETWORK_OPTIONS, sim.networkId).summary}</p>
          <div className="toggle-stack">
            <ToggleSwitch
              id="infra-renewable"
              label="Renewable baseload"
              detail="Keep civic power on clean always-on generation"
              checked={sim.infra.renewableBaseload}
              onChange={(value) => onInfra("renewableBaseload", value)}
            />
            <ToggleSwitch
              id="infra-edge"
              label="Edge autonomy"
              detail="Let local nodes keep working if the backbone drops"
              checked={sim.infra.edgeAutonomy}
              onChange={(value) => onInfra("edgeAutonomy", value)}
            />
            <ToggleSwitch
              id="infra-privacy"
              label="Privacy enclaves"
              detail="Isolate sensitive civic workloads from the public fabric"
              checked={sim.infra.privacyEnclaves}
              onChange={(value) => onInfra("privacyEnclaves", value)}
            />
          </div>
        </div>
      ) : null}

      {activeTab === "domains" ? (
        <div role="tabpanel" id="panel-domains" aria-labelledby="tab-domains" className="tab-stack">
          <p className="help-text">
            Tune Economic, Health, Government, Feeding, Shopping & Culture, and Power. Each
            domain stays single-select.
          </p>
          <div className="domain-switcher" role="tablist" aria-label="World domains">
            {DOMAIN_TAB_ORDER.map((domainId) => {
              const domain = getDomain(domainId);
              return (
                <button
                  key={domainId}
                  type="button"
                  className={
                    focusedDomain.id === domainId ? "chip selected" : "chip"
                  }
                  onClick={() => onSelectDomain(domainId, sim.domainSelections[domainId])}
                >
                  {domain.name}
                </button>
              );
            })}
          </div>
          {DOMAINS.filter((domain) => domain.id === focusedDomain.id).map((domain) => {
            const currentId = sim.domainSelections[domain.id];
            const current = getOption(domain.options, currentId);
            return (
              <div
                key={domain.id}
                id={`domain-${domain.id}`}
                className={
                  selectedDomain === domain.id ? "domain-block highlighted" : "domain-block"
                }
              >
                <h3>{domain.name}</h3>
                <p className="section-copy">{domain.prompt}</p>
                <label className="field">
                  <span>Active policy</span>
                  <select
                    value={currentId}
                    onChange={(event) => onSelectDomain(domain.id, event.target.value)}
                  >
                    {domain.options.map((option) => (
                      <option key={option.id} value={option.id}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </label>
                <p className="help-text">{current.summary}</p>
                <div className="segmented" role="radiogroup" aria-label={`${domain.name} policy`}>
                  {domain.options.map((option) => (
                    <button
                      key={option.id}
                      type="button"
                      role="radio"
                      aria-checked={currentId === option.id}
                      className={currentId === option.id ? "chip selected" : "chip"}
                      onClick={() => onSelectDomain(domain.id, option.id)}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
                <p className="impact-line">
                  Impact HAP {current.impact.happiness} · HLT {current.impact.health} · INV{" "}
                  {current.impact.investment}
                </p>
              </div>
            );
          })}
          <RewriteLab
            customTwist={sim.customTwist}
            twistBoost={sim.twistBoost}
            onTwistChange={onTwistChange}
            onBoostChange={onBoostChange}
          />
        </div>
      ) : null}

      {activeTab === "telemetry" ? (
        <div role="tabpanel" id="panel-telemetry" aria-labelledby="tab-telemetry" className="tab-stack">
          <p className="help-text">
            Live Happiness {scores.happiness} · Health {scores.health} · Investment{" "}
            {scores.investment}. Domain rows already include the current heat multiplier.
          </p>
          <h3>Active domain telemetry</h3>
          <TelemetryTable rows={rows} />

          <h3>Saved renditions</h3>
          <div className="save-row">
            <label className="field grow">
              <span>Rendition name</span>
              <input
                type="text"
                value={renditionName}
                maxLength={LIMITS.renditionName}
                placeholder="e.g., Wall screens + mesh remix"
                onChange={(event) =>
                  onNameChange(sanitizeText(event.target.value, LIMITS.renditionName))
                }
              />
            </label>
            <button type="button" className="btn primary" onClick={onSave}>
              Save rendition
            </button>
          </div>

          {renditions.length === 0 ? (
            <p className="empty-note">
              Save a named rendition to compare snapshots side by side, then load or delete
              them from this table.
            </p>
          ) : (
            <>
              <div className="table-wrap">
                <table className="compare-table rendition-table">
                  <thead>
                    <tr>
                      <th scope="col">Rendition</th>
                      <th scope="col">World</th>
                      <th scope="col">Heat</th>
                      <th scope="col">Happiness</th>
                      <th scope="col">Health</th>
                      <th scope="col">Investment</th>
                      <th scope="col">Culture</th>
                      <th scope="col">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <th scope="row">Current mix</th>
                      <td data-label="World">Live</td>
                      <td data-label="Heat">{sim.heat}%</td>
                      <td data-label="Happiness" className={`tone-${scoreTone(scores.happiness)}`}>
                        {scores.happiness}
                      </td>
                      <td data-label="Health" className={`tone-${scoreTone(scores.health)}`}>
                        {scores.health}
                      </td>
                      <td data-label="Investment" className={`tone-${scoreTone(scores.investment)}`}>
                        {scores.investment}
                      </td>
                      <td data-label="Culture">
                        {
                          getOption(
                            getDomain("culture").options,
                            sim.domainSelections.culture,
                          ).label
                        }
                      </td>
                      <td data-label="Actions">—</td>
                    </tr>
                    {renditions.map((rendition) => (
                      <tr key={rendition.id}>
                        <th scope="row">
                          {rendition.name}
                          {baselineId === rendition.id ? " · baseline" : ""}
                          {compareIds.includes(rendition.id) ? " · compare" : ""}
                        </th>
                        <td data-label="World">{rendition.worldLabel}</td>
                        <td data-label="Heat">{rendition.state.heat}%</td>
                        <td
                          data-label="Happiness"
                          className={`tone-${scoreTone(rendition.scores.happiness)}`}
                        >
                          {rendition.scores.happiness}
                        </td>
                        <td
                          data-label="Health"
                          className={`tone-${scoreTone(rendition.scores.health)}`}
                        >
                          {rendition.scores.health}
                        </td>
                        <td
                          data-label="Investment"
                          className={`tone-${scoreTone(rendition.scores.investment)}`}
                        >
                          {rendition.scores.investment}
                        </td>
                        <td data-label="Culture">{rendition.cultureChoice}</td>
                        <td data-label="Actions">
                          <div className="rendition-actions">
                            <button
                              type="button"
                              className={baselineId === rendition.id ? "chip selected" : "chip"}
                              onClick={() => onSetBaseline(rendition.id)}
                            >
                              {baselineId === rendition.id ? "Baseline" : "Pin"}
                            </button>
                            <button
                              type="button"
                              className={
                                compareIds.includes(rendition.id) ? "chip selected" : "chip"
                              }
                              onClick={() => onToggleCompare(rendition.id)}
                            >
                              Compare
                            </button>
                            <button
                              type="button"
                              className="chip"
                              onClick={() => onLoad(rendition.id)}
                            >
                              Load
                            </button>
                            <button
                              type="button"
                              className="chip danger"
                              onClick={() => onDelete(rendition.id)}
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <button type="button" className="btn ghost" onClick={onClearRenditions}>
                Clear saved renditions
              </button>
            </>
          )}
        </div>
      ) : null}
    </section>
  );
}
