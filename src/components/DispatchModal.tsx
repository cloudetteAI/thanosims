import { useEffect, useId, useRef } from "react";
import { getDispatch, scaleDispatchCost } from "../data/dispatches";
import { formatCost, formatImpact } from "../sim/resources";
import type { WorldTypeId } from "../types";

type DispatchModalProps = {
  dispatchId: string | null;
  worldType: WorldTypeId;
  onChoose: (choiceId: string) => void;
};

export function DispatchModal({ dispatchId, worldType, onChoose }: DispatchModalProps) {
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement | null>(null);
  const dispatch = dispatchId ? getDispatch(dispatchId) : undefined;

  useEffect(() => {
    if (!dispatch) return;
    panelRef.current?.focus();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [dispatch]);

  if (!dispatch) return null;

  return (
    <div className="dispatch-root">
      <div className="dispatch-backdrop" aria-hidden="true" />
      <div
        ref={panelRef}
        className="dispatch-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
      >
        <p className="section-kicker">{dispatch.kicker}</p>
        <h2 id={titleId}>{dispatch.title}</h2>
        <p>{dispatch.body}</p>
        <div className="dispatch-choices">
          {dispatch.choices.map((choice) => {
            const cost = scaleDispatchCost(choice.cost, worldType);
            return (
              <button
                key={choice.id}
                type="button"
                className="option-card"
                onClick={() => onChoose(choice.id)}
              >
                <span className="option-title">{choice.label}</span>
                <span className="option-summary">{choice.summary}</span>
                <span className="option-impact">
                  {formatCost(cost)} · {formatImpact(choice.impact)} · Stability{" "}
                  {choice.stability > 0 ? `+${choice.stability}` : choice.stability}
                </span>
              </button>
            );
          })}
        </div>
        <p className="help-text">Resolve this dispatch before the charter can advance another quarter.</p>
      </div>
    </div>
  );
}
