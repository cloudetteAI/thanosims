import { useState } from "react";
import {
  GOVERNANCE_MODELS,
  INVENTION_BLUEPRINTS,
  INVENTION_TARGETS,
  defaultCustomCost,
  governanceLabel,
  targetLabel,
} from "../data/inventions";
import { CORE_RESOURCES } from "../data/scenarios";
import { LIMITS } from "../sim/limits";
import { blueprintAlreadyBuilt, defaultCustomDraft } from "../sim/inventions";
import { formatCost } from "../sim/resources";
import { sanitizeText } from "../sim/text";
import type {
  GovernanceModel,
  InventionTarget,
  ResourceCost,
  SimState,
} from "../types";

type InventionLabProps = {
  sim: SimState;
  onBuildBlueprint: (blueprintId: string) => void;
  onBuildCustom: (draft: {
    name: string;
    description: string;
    governance: GovernanceModel;
    target: InventionTarget;
    rdCost: ResourceCost;
  }) => void;
};

export function InventionLab({ sim, onBuildBlueprint, onBuildCustom }: InventionLabProps) {
  const [draft, setDraft] = useState(() => defaultCustomDraft());

  return (
    <div className="tab-stack invention-lab">
      <div>
        <p className="section-kicker">INVENTION LAB // 2030 BLUEPRINTS</p>
        <h3>Invent systems that sustain society</h3>
        <p className="help-text">
          Each invention spends an upfront R&D cost and then applies a standing efficiency,
          capacity, or Environment gain. Compute Redistribution stays locked until a
          Compute Redistribution invention is built.
        </p>
      </div>

      <div className="option-grid">
        {INVENTION_BLUEPRINTS.map((blueprint) => {
          const built = blueprintAlreadyBuilt(sim, blueprint.id);
          return (
            <article key={blueprint.id} className={built ? "option-card selected" : "option-card"}>
              <span className="option-title">{blueprint.name}</span>
              <span className="option-summary">{blueprint.description}</span>
              <span className="option-impact">
                {governanceLabel(blueprint.governance)} · {targetLabel(blueprint.target)}
              </span>
              <span className="option-impact">R&D {formatCost(blueprint.rdCost)}</span>
              <button
                type="button"
                className="btn primary"
                disabled={built}
                onClick={() => onBuildBlueprint(blueprint.id)}
              >
                {built ? "Built" : "Build invention"}
              </button>
            </article>
          );
        })}
      </div>

      <section className="setup-block">
        <p className="section-kicker">CUSTOM INVENTION BUILDER</p>
        <h3>Draft a societal breakthrough</h3>
        <label className="field">
          <span>Invention name</span>
          <input
            type="text"
            value={draft.name}
            maxLength={LIMITS.inventionName}
            onChange={(event) =>
              setDraft((prev) => ({
                ...prev,
                name: sanitizeText(event.target.value, LIMITS.inventionName),
              }))
            }
          />
        </label>
        <label className="field">
          <span>Description</span>
          <textarea
            value={draft.description}
            maxLength={LIMITS.inventionDesc}
            rows={3}
            onChange={(event) =>
              setDraft((prev) => ({
                ...prev,
                description: sanitizeText(event.target.value, LIMITS.inventionDesc),
              }))
            }
          />
        </label>
        <div className="chip-row" role="radiogroup" aria-label="Governance model">
          {GOVERNANCE_MODELS.map((model) => (
            <button
              key={model.id}
              type="button"
              role="radio"
              aria-checked={draft.governance === model.id}
              className={draft.governance === model.id ? "chip selected" : "chip"}
              onClick={() => setDraft((prev) => ({ ...prev, governance: model.id }))}
            >
              {model.label}
            </button>
          ))}
        </div>
        <p className="help-text">
          {GOVERNANCE_MODELS.find((item) => item.id === draft.governance)?.summary}
        </p>
        <div className="chip-row" role="radiogroup" aria-label="Target system">
          {INVENTION_TARGETS.map((target) => (
            <button
              key={target.id}
              type="button"
              role="radio"
              aria-checked={draft.target === target.id}
              className={draft.target === target.id ? "chip selected" : "chip"}
              onClick={() =>
                setDraft((prev) => ({
                  ...prev,
                  target: target.id,
                  rdCost: defaultCustomCost(target.id),
                }))
              }
            >
              {target.label}
            </button>
          ))}
        </div>
        <div className="setup-resource-grid">
          {CORE_RESOURCES.map((resource) => (
            <label key={resource.id} className="field">
              <span>
                R&D {resource.label} · {resource.unit}
              </span>
              <input
                type="number"
                min={LIMITS.minResourceCost}
                max={LIMITS.maxResourceCost}
                value={draft.rdCost[resource.id]}
                onChange={(event) =>
                  setDraft((prev) => ({
                    ...prev,
                    rdCost: { ...prev.rdCost, [resource.id]: Number(event.target.value) || 0 },
                  }))
                }
              />
            </label>
          ))}
        </div>
        <button
          type="button"
          className="btn primary"
          disabled={!draft.name.trim()}
          onClick={() => {
            onBuildCustom(draft);
            setDraft(defaultCustomDraft(draft.target));
          }}
        >
          Build custom invention
        </button>
      </section>

      {sim.inventions.length > 0 ? (
        <section className="setup-block">
          <h3>Built inventions</h3>
          {sim.inventions.map((invention) => (
            <article key={invention.id} className="logic-card synergy">
              <strong>{invention.name}</strong>
              <p>
                {governanceLabel(invention.governance)} · {targetLabel(invention.target)} · R&D{" "}
                {formatCost(invention.rdCost)}
              </p>
            </article>
          ))}
        </section>
      ) : null}
    </div>
  );
}
