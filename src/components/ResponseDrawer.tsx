import { CORE_RESOURCES, getScenario } from "../data/scenarios";
import { LIMITS } from "../sim/limits";
import {
  findResponse,
  formatCost,
  formatImpact,
  isResponseCustomized,
} from "../sim/resources";
import { sanitizeText } from "../sim/text";
import type { RadarKey, ResourceCost, ScenarioResponse, SimState } from "../types";
import { HoloDrawer } from "./HoloDrawer";

export type ResponseEditorTarget = {
  scenarioId: string;
  responseId: string | "new";
};

type ResponseDrawerProps = {
  open: boolean;
  sim: SimState;
  target: ResponseEditorTarget | null;
  onClose: () => void;
  onSaveResponse: (scenarioId: string, response: ScenarioResponse) => void;
  onResetResponse: (scenarioId: string, responseId: string) => void;
  onDeleteCustom: (scenarioId: string, responseId: string) => void;
};

const IMPACT_KEYS: Array<{ id: RadarKey; label: string }> = [
  { id: "happiness", label: "Happiness" },
  { id: "health", label: "Health" },
  { id: "investment", label: "Investment" },
];

function blankCustom(scenarioId: string): ScenarioResponse {
  const scenario = getScenario(scenarioId);
  const balanced = scenario?.responses[1];
  return {
    id: "new",
    label: "Custom response",
    summary: "Operator-defined response with custom resource cost and radar impact.",
    stance: "custom",
    cost: balanced ? { ...balanced.cost } : { compute: 4, power: 4, capital: 4, talent: 4 },
    impact: balanced ? { ...balanced.impact } : { happiness: 3, health: 3, investment: 3 },
  };
}

export function ResponseDrawer({
  open,
  sim,
  target,
  onClose,
  onSaveResponse,
  onResetResponse,
  onDeleteCustom,
}: ResponseDrawerProps) {
  if (!target) return null;
  const scenario = getScenario(target.scenarioId);
  if (!scenario) return null;

  const existing =
    target.responseId === "new"
      ? blankCustom(target.scenarioId)
      : findResponse(sim, target.scenarioId, target.responseId);
  if (!existing) return null;

  const customized =
    target.responseId !== "new" && isResponseCustomized(sim, existing);

  const updateCost = (key: keyof ResourceCost, value: number) => {
    onSaveResponse(target.scenarioId, {
      ...existing,
      cost: { ...existing.cost, [key]: value },
    });
  };

  return (
    <HoloDrawer
      open={open}
      kicker="RESPONSE // COST AND IMPACT"
      title={target.responseId === "new" ? "Add custom response" : "Customize Response"}
      onClose={onClose}
      footer={
        <>
          {target.responseId !== "new" && existing.stance !== "custom" ? (
            <button
              type="button"
              className="btn ghost"
              onClick={() => onResetResponse(target.scenarioId, existing.id)}
            >
              Reset to Default
            </button>
          ) : null}
          {existing.stance === "custom" && target.responseId !== "new" ? (
            <button
              type="button"
              className="btn danger"
              onClick={() => onDeleteCustom(target.scenarioId, existing.id)}
            >
              Delete custom
            </button>
          ) : null}
          <button type="button" className="btn primary" onClick={onClose}>
            Done
          </button>
        </>
      }
    >
      <p className="help-text">{scenario.title}</p>
      <p className="status-pill-row">
        <span className={customized || existing.stance === "custom" ? "status-pill custom" : "status-pill"}>
          {customized || existing.stance === "custom" ? "Customized" : "Default"}
        </span>
      </p>

      <label className="field">
        <span>Response label</span>
        <input
          type="text"
          value={existing.label}
          maxLength={LIMITS.responseLabel}
          onChange={(event) =>
            onSaveResponse(target.scenarioId, {
              ...existing,
              label: sanitizeText(event.target.value, LIMITS.responseLabel),
            })
          }
        />
      </label>
      <label className="field">
        <span>Summary</span>
        <textarea
          value={existing.summary}
          maxLength={LIMITS.responseSummary}
          rows={3}
          onChange={(event) =>
            onSaveResponse(target.scenarioId, {
              ...existing,
              summary: sanitizeText(event.target.value, LIMITS.responseSummary),
            })
          }
        />
      </label>

      <h3>Resource cost</h3>
      {CORE_RESOURCES.map((resource) => (
        <label key={resource.id} className="field">
          <span>
            {resource.label} · {resource.unit}
          </span>
          <input
            type="number"
            min={LIMITS.minResourceCost}
            max={LIMITS.maxResourceCost}
            value={existing.cost[resource.id]}
            onChange={(event) => updateCost(resource.id, Number(event.target.value))}
          />
        </label>
      ))}

      <h3>Impact scores</h3>
      {IMPACT_KEYS.map((item) => (
        <label key={item.id} className="field">
          <span>{item.label}</span>
          <input
            type="number"
            min={LIMITS.minImpact}
            max={LIMITS.maxImpact}
            value={existing.impact[item.id]}
            onChange={(event) =>
              onSaveResponse(target.scenarioId, {
                ...existing,
                impact: { ...existing.impact, [item.id]: Number(event.target.value) },
              })
            }
          />
        </label>
      ))}

      <p className="impact-line">
        {formatCost(existing.cost)} · {formatImpact(existing.impact)}
      </p>
    </HoloDrawer>
  );
}
