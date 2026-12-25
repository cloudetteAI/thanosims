import { useEffect, useId, useRef } from "react";
import { scaleDispatchCost } from "../data/dispatches";
import { getWildcard } from "../data/wildcards";
import { cluesAvailable, wildcardClue } from "../sim/clues";
import { choiceUnlocked } from "../sim/game";
import { formatCost, formatImpact } from "../sim/resources";
import type { DifficultyId, SimState, WorldTypeId } from "../types";

type WildcardModalProps = {
  wildcardId: string | null;
  worldType: WorldTypeId;
  difficulty: DifficultyId;
  sim: SimState;
  clueRequested: boolean;
  onClue: () => void;
  onChoose: (choiceId: string) => void;
};

export function WildcardModal({
  wildcardId,
  worldType,
  difficulty,
  sim,
  clueRequested,
  onClue,
  onChoose,
}: WildcardModalProps) {
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement | null>(null);
  const wildcard = wildcardId ? getWildcard(wildcardId) : undefined;
  useEffect(() => {
    if (!wildcard) return;
    panelRef.current?.focus();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [wildcard]);

  if (!wildcard) return null;

  const showClue = cluesAvailable(difficulty, clueRequested);

  return (
    <div className="dispatch-root wildcard-root">
      <div className="dispatch-backdrop" aria-hidden="true" />
      <div
        ref={panelRef}
        className="dispatch-panel wildcard-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
      >
        <p className="section-kicker wildcard-kicker">UNEXPECTED EVENT // WILDCARD</p>
        <h2 id={titleId}>{wildcard.title}</h2>
        <p className="wildcard-telemetry">{wildcard.telemetry}</p>
        <p>{wildcard.body}</p>
        <div className="dispatch-choices">
          {wildcard.choices.map((choice) => {
            const unlocked = choiceUnlocked(sim, choice);
            const cost = scaleDispatchCost(choice.cost, worldType);
            return (
              <button
                key={choice.id}
                type="button"
                className={choice.counter ? "option-card counter-card" : "option-card"}
                disabled={!unlocked}
                onClick={() => onChoose(choice.id)}
              >
                <span className="option-title">{choice.label}</span>
                <span className="option-summary">{choice.summary}</span>
                {choice.counter ? (
                  <span className="invention-badge">
                    {unlocked
                      ? "Invention Counter-Move unlocked"
                      : choice.counter === "power-regrid"
                        ? "Requires State-Owned High-Efficiency Power Regrid"
                        : "Requires a Compute Redistribution invention"}
                  </span>
                ) : null}
                <span className="option-impact">
                  {formatCost(cost)} · {formatImpact(choice.impact)} · ENV{" "}
                  {choice.environment > 0 ? `+${choice.environment}` : choice.environment} · Stability{" "}
                  {choice.stability > 0 ? `+${choice.stability}` : choice.stability}
                </span>
              </button>
            );
          })}
        </div>
        {difficulty === "hard" ? (
          <p className="help-text">Hard mode keeps advisor clues locked. Read the telemetry and costs.</p>
        ) : difficulty === "medium" && !showClue ? (
          <button
            type="button"
            className="btn ghost"
            onClick={onClue}
          >
            Get Clue / Support
          </button>
        ) : null}
        {showClue ? <p className="clue-box">{wildcardClue(wildcard.id, difficulty, sim)}</p> : null}
        <p className="help-text">Resolve this wildcard before the charter can advance another quarter.</p>
      </div>
    </div>
  );
}
