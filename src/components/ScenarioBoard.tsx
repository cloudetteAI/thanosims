import { useState } from "react";
import { DOMAIN_TAB_ORDER, DOMAINS, getDomain, getOption } from "../data/catalog";
import { SCENARIOS } from "../data/scenarios";
import { previewResponse, scenarioLogicNotes } from "../sim/logic";
import {
  evaluateResources,
  findResponse,
  formatCost,
  formatImpact,
  isResponseCustomized,
  responsesForScenario,
  solvedCount,
} from "../sim/resources";
import type { DomainId, SimState } from "../types";
import { DepletionBanner } from "./DepletionBanner";
import { ResourceMeter } from "./ResourceMeter";
import { RewriteLab } from "./RewriteLab";
import type { RadarKey } from "../types";

export type ScenarioStatusFilter = "all" | "solved" | "unsolved";

type ScenarioBoardProps = {
  sim: SimState;
  selectedDomain: DomainId | null;
  domainFilter: DomainId | "all";
  statusFilter: ScenarioStatusFilter;
  onDomainFilter: (domainId: DomainId | "all") => void;
  onStatusFilter: (filter: ScenarioStatusFilter) => void;
  onSelectDomainPolicy: (domainId: DomainId, optionId: string) => void;
  onSolve: (scenarioId: string, responseId: string) => void;
  onUnsolve: (scenarioId: string) => void;
  onCustomizeResponse: (scenarioId: string, responseId: string) => void;
  onAddCustomResponse: (scenarioId: string) => void;
  onCustomizeResources: () => void;
  onJumpToScenario: (scenarioId: string) => void;
  onTwistChange: (value: string) => void;
  onBoostChange: (value: RadarKey) => void;
};

export function ScenarioBoard({
  sim,
  selectedDomain,
  domainFilter,
  statusFilter,
  onDomainFilter,
  onStatusFilter,
  onSelectDomainPolicy,
  onSolve,
  onUnsolve,
  onCustomizeResponse,
  onAddCustomResponse,
  onCustomizeResources,
  onJumpToScenario,
  onTwistChange,
  onBoostChange,
}: ScenarioBoardProps) {
  const [preview, setPreview] = useState<{ scenarioId: string; responseId: string } | null>(null);
  const evaluation = evaluateResources(sim);
  const solved = solvedCount(sim);
  const visible = SCENARIOS.filter((scenario) => {
    if (domainFilter !== "all" && scenario.domainId !== domainFilter) return false;
    const isSolved = sim.scenarioProgress[scenario.id]?.solved === true;
    if (statusFilter === "solved") return isSolved;
    if (statusFilter === "unsolved") return !isSolved;
    return true;
  });

  return (
    <div className="tab-stack scenario-board">
      <div className="scenario-board-head">
        <div>
          <p className="section-kicker">DOMAINS // 15 SCENARIOS</p>
          <h3>Solved {solved} / 15</h3>
          <p className="section-copy">
            Each solved scenario applies a response, drains the fixed resource pool, and
            moves Happiness, Health, and Investment. Unsolve a scenario to free its cost.
          </p>
        </div>
        <span className={solved === 15 ? "solved-count complete" : "solved-count"}>
          Solved {solved} / 15
        </span>
      </div>

      <DepletionBanner
        evaluation={evaluation}
        onOpenResources={onCustomizeResources}
        onJumpToScenario={onJumpToScenario}
      />

      <ResourceMeter evaluation={evaluation} onCustomize={onCustomizeResources} />

      <div className="filter-row" role="group" aria-label="Filter scenarios by status">
        {(["all", "solved", "unsolved"] as const).map((filter) => (
          <button
            key={filter}
            type="button"
            className={statusFilter === filter ? "chip selected" : "chip"}
            aria-pressed={statusFilter === filter}
            onClick={() => onStatusFilter(filter)}
          >
            {filter === "all" ? "All" : filter === "solved" ? "Solved" : "Unsolved"}
          </button>
        ))}
      </div>

      <div className="domain-switcher" role="tablist" aria-label="Filter scenarios by domain">
        <button
          type="button"
          className={domainFilter === "all" ? "chip selected" : "chip"}
          onClick={() => onDomainFilter("all")}
        >
          All domains
        </button>
        {DOMAIN_TAB_ORDER.map((domainId) => {
          const domain = getDomain(domainId);
          return (
            <button
              key={domainId}
              type="button"
              className={
                domainFilter === domainId || selectedDomain === domainId
                  ? "chip selected"
                  : "chip"
              }
              onClick={() => onDomainFilter(domainId)}
            >
              {domain.name}
            </button>
          );
        })}
      </div>

      {visible.length === 0 ? (
        <p className="empty-note">No scenarios match the current filters.</p>
      ) : (
        visible.map((scenario) => {
          const domain = getDomain(scenario.domainId);
          const progress = sim.scenarioProgress[scenario.id];
          const solvedScenario = progress?.solved === true;
          const active =
            solvedScenario && progress.responseId
              ? findResponse(sim, scenario.id, progress.responseId)
              : progress?.responseId
                ? findResponse(sim, scenario.id, progress.responseId)
                : null;
          const responses = responsesForScenario(sim, scenario.id);
          return (
            <article
              key={scenario.id}
              id={`scenario-${scenario.id}`}
              className={
                selectedDomain === scenario.domainId
                  ? "scenario-card highlighted"
                  : "scenario-card"
              }
            >
              <div className="scenario-card-head">
                <span className="domain-badge">{domain.name}</span>
                <span className={solvedScenario ? "status-pill solved" : "status-pill"}>
                  {solvedScenario ? "✓ Solved" : "Unsolved"}
                </span>
              </div>
              <h3>{scenario.title}</h3>
              <p className="section-copy">{scenario.problem}</p>
              {scenarioLogicNotes(scenario.id).map((note) => (
                <p key={note} className="logic-note">
                  {note}
                </p>
              ))}
              {solvedScenario && active ? (
                <p className="impact-line">
                  Active response: {active.label}. Cost {formatCost(active.cost)}. Impact{" "}
                  {formatImpact(active.impact)}.
                </p>
              ) : (
                <p className="help-text">Select a response to mark this scenario solved.</p>
              )}
              <div className="response-list">
                {responses.map((response) => {
                  const selected = progress?.responseId === response.id && solvedScenario;
                  const customized = isResponseCustomized(sim, response);
                  return (
                    <div
                      key={response.id}
                      className={selected ? "response-card selected" : "response-card"}
                    >
                      <button
                        type="button"
                        className="response-select"
                        onClick={() => setPreview({ scenarioId: scenario.id, responseId: response.id })}
                      >
                        <span className="response-stance">
                          {response.stance} · {customized ? "Customized" : "Default"}
                        </span>
                        <strong>{response.label}</strong>
                        <span>{response.summary}</span>
                        <span className="impact-line">
                          {formatCost(response.cost)} · {formatImpact(response.impact)}
                        </span>
                      </button>
                      {preview?.scenarioId === scenario.id && preview.responseId === response.id ? (
                        <RipplePreview
                          sim={sim}
                          scenarioId={scenario.id}
                          responseId={response.id}
                          onCommit={() => {
                            onSolve(scenario.id, response.id);
                            setPreview(null);
                          }}
                        />
                      ) : null}
                      <button
                        type="button"
                        className="btn ghost"
                        onClick={() => onCustomizeResponse(scenario.id, response.id)}
                      >
                        Customize Response
                      </button>
                    </div>
                  );
                })}
              </div>
              <div className="chip-row">
                <button
                  type="button"
                  className="chip"
                  onClick={() => onAddCustomResponse(scenario.id)}
                >
                  + Add custom response
                </button>
                {solvedScenario ? (
                  <button
                    type="button"
                    className="chip"
                    onClick={() => onUnsolve(scenario.id)}
                  >
                    Unsolve / clear
                  </button>
                ) : null}
              </div>
            </article>
          );
        })
      )}

      <section className="policy-mix">
        <p className="section-kicker">DOMAIN POLICY MIX</p>
        <h3>Standing civic policies</h3>
        <p className="help-text">
          These six standing policies still shape the holographic view. Scenario responses
          sit on top of this mix.
        </p>
        {DOMAINS.map((domain) => {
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
              <div className="segmented" role="radiogroup" aria-label={`${domain.name} policy`}>
                {domain.options.map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    role="radio"
                    aria-checked={currentId === option.id}
                    className={currentId === option.id ? "chip selected" : "chip"}
                    onClick={() => onSelectDomainPolicy(domain.id, option.id)}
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
      </section>

      <RewriteLab
        customTwist={sim.customTwist}
        twistBoost={sim.twistBoost}
        onTwistChange={onTwistChange}
        onBoostChange={onBoostChange}
      />
    </div>
  );
}

function RipplePreview({
  sim,
  scenarioId,
  responseId,
  onCommit,
}: {
  sim: SimState;
  scenarioId: string;
  responseId: string;
  onCommit: () => void;
}) {
  const ripple = previewResponse(sim, scenarioId, responseId);
  if (!ripple) return null;
  return (
    <div className="ripple-preview">
      <p className="section-kicker">RIPPLE PREVIEW // BEFORE COMMIT</p>
      <p>
        After commit: HAP {ripple.scores.happiness} · HLT {ripple.scores.health} · INV{" "}
        {ripple.scores.investment} · ENV {ripple.environment}
      </p>
      <p>
        Remaining COMPUTE {Math.round(ripple.remaining.compute)} · POWER{" "}
        {Math.round(ripple.remaining.power)} · CAPITAL {Math.round(ripple.remaining.capital)} ·
        TALENT {Math.round(ripple.remaining.talent)}
        {ripple.depleted ? " · would deplete a resource" : ""}
      </p>
      {ripple.newlyOpened.length > 0 ? (
        <p className="logic-note">Would open: {ripple.newlyOpened.join("; ")}</p>
      ) : null}
      {ripple.newlyCleared.length > 0 ? (
        <p className="logic-note">Would clear: {ripple.newlyCleared.join("; ")}</p>
      ) : null}
      <button type="button" className="btn primary" onClick={onCommit}>
        Commit response
      </button>
    </div>
  );
}
