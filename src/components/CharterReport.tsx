import { mandateLabel } from "../data/charter";
import { ratingFor, resourceEfficiency } from "../sim/game";
import { evaluateResources, solvedCount } from "../sim/resources";
import type { GameState, RadarScores, SimState } from "../types";
import { difficultyLabel } from "../data/difficulty";
import { HoloDrawer } from "./HoloDrawer";

type CharterReportProps = {
  open: boolean;
  sim: SimState;
  game: GameState;
  scores: RadarScores;
  environment: number;
  onKeepPlaying: () => void;
  onNewGame: () => void;
};

export function CharterReport({
  open,
  sim,
  game,
  scores,
  environment,
  onKeepPlaying,
  onNewGame,
}: CharterReportProps) {
  const solved = solvedCount(sim);
  const depleted = evaluateResources(sim).depleted;
  const rating = ratingFor(game.charterScore, solved, depleted, game.stability);
  const efficiency = resourceEfficiency(sim);

  return (
    <HoloDrawer
      open={open}
      kicker="WORLD CHARTER // REVIEW"
      title="World Charter Report"
      onClose={onKeepPlaying}
      footer={
        <>
          <button type="button" className="btn ghost" onClick={onKeepPlaying}>
            Keep Playing (Sandbox)
          </button>
          <button type="button" className="btn primary" onClick={onNewGame}>
            Start New Game
          </button>
        </>
      }
    >
      <p className="report-rating" aria-label={`Charter rating ${rating}`}>
        {rating}
      </p>
      <p>
        {game.charterName} closed this review under {mandateLabel(game.mandate)} on{" "}
        {difficultyLabel(game.difficulty)}. Solved {solved} / 15. Stability {game.stability}.
        Charter score {game.charterScore}.
      </p>
      {game.difficulty === "hard" ? (
        <p className="hard-badge">Hard-mode badge · Pure deduction</p>
      ) : null}
      <ul className="report-breakdown">
        <li>Happiness {scores.happiness}</li>
        <li>Health {scores.health}</li>
        <li>Investment {scores.investment}</li>
        <li>Environment {environment}</li>
        <li>Resource efficiency {efficiency}</li>
        <li>{depleted ? "One or more resource lines remain depleted." : "No resource lines are depleted."}</li>
      </ul>
    </HoloDrawer>
  );
}
