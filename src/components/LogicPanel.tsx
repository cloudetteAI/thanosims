import { cluesAvailable, logicClues } from "../sim/clues";
import type { LogicEvaluation } from "../sim/logic";
import type { DifficultyId, SimState } from "../types";

type LogicPanelProps = {
  logic: LogicEvaluation;
  sim: SimState;
  difficulty: DifficultyId;
  clueRequested: boolean;
  onClue: () => void;
};

export function LogicPanel({ logic, sim, difficulty, clueRequested, onClue }: LogicPanelProps) {
  const showClues = cluesAvailable(difficulty, clueRequested);
  const clues = showClues ? logicClues(sim) : [];
  return (
    <section className="panel logic-panel" aria-labelledby="logic-panel-title">
      <div className="panel-head compact-head">
        <p className="section-kicker">HEALTHY ENVIRONMENT // LOGIC CONSTRAINTS</p>
        <h2 id="logic-panel-title">
          {logic.healthy ? "Healthy Environment equilibrium" : "Equilibrium not yet reached"}
        </h2>
        <p>
          Win by holding every constraint at once. Each rule is deterministic: the same mix
          always produces the same Environment Health, conflicts, and resource remainder.
        </p>
      </div>
      <ul className="constraint-list">
        {logic.constraints.map((item) => (
          <li key={item.id} className={item.met ? "constraint met" : "constraint open"}>
            <strong>{item.met ? "Holds" : "Open"} · {item.label}</strong>
            <span>{item.detail}</span>
          </li>
        ))}
      </ul>
      {logic.conflicts.length > 0 ? (
        <div className="logic-block">
          <h3>Open conflicts</h3>
          {logic.conflicts.map((item) => (
            <article key={item.id} className="logic-card conflict">
              <strong>{item.title}</strong>
              <p>{item.detail}</p>
            </article>
          ))}
        </div>
      ) : null}
      {difficulty === "hard" ? (
        <p className="help-text">Hard mode locks advisor clues. Use the checklist, telemetry, and ripple previews.</p>
      ) : difficulty === "medium" && !showClues ? (
        <button type="button" className="btn ghost" onClick={onClue}>
          Get Clue / Support
        </button>
      ) : null}
      {clues.length > 0 ? (
        <div className="logic-block">
          <h3>Advisor clues</h3>
          {clues.map((clue) => (
            <p key={clue} className="clue-box">
              {clue}
            </p>
          ))}
        </div>
      ) : null}
      {logic.synergies.length > 0 ? (
        <div className="logic-block">
          <h3>Active synergies</h3>
          {logic.synergies.map((item) => (
            <article key={item.id} className="logic-card synergy">
              <strong>{item.title}</strong>
              <p>{item.detail}</p>
            </article>
          ))}
        </div>
      ) : null}
    </section>
  );
}
