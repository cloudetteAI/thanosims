import { difficultyLabel } from "../data/difficulty";
import { quarterLabel } from "../sim/game";
import type { GameState } from "../types";

type TimeHudProps = {
  game: GameState;
  solved: number;
  blocked: boolean;
  onPlayPause: () => void;
  onNextQuarter: () => void;
  onTriggerWildcard: () => void;
  onOpenLab: () => void;
};

export function TimeHud({
  game,
  solved,
  blocked,
  onPlayPause,
  onNextQuarter,
  onTriggerWildcard,
  onOpenLab,
}: TimeHudProps) {
  return (
    <section className="time-hud panel" aria-label="Time and turn controls">
      <div className="time-hud-clock">
        <p className="section-kicker">CHARTER CLOCK</p>
        <strong>{quarterLabel(game.year, game.quarter)}</strong>
        <span>
          {game.charterName} · Solved {solved} / 15
        </span>
        <span className="difficulty-badge">{difficultyLabel(game.difficulty)}</span>
        {game.outageActive ? <span className="outage-badge">Outage active</span> : null}
      </div>
      <div className="time-hud-readouts">
        <div>
          <span>Charter score</span>
          <strong>{game.charterScore}</strong>
        </div>
        <div>
          <span>Stability</span>
          <strong>{game.stability}</strong>
        </div>
      </div>
      <div className="time-hud-actions">
        <button
          type="button"
          className="btn primary"
          onClick={onPlayPause}
          disabled={blocked && !game.playing}
        >
          {game.playing ? "Pause" : "Play"}
        </button>
        <button type="button" className="btn ghost" onClick={onNextQuarter} disabled={blocked}>
          Next Quarter
        </button>
        <button type="button" className="btn ghost" onClick={onTriggerWildcard} disabled={blocked}>
          Trigger Wildcard
        </button>
        <button type="button" className="btn primary" onClick={onOpenLab}>
          Invention Lab
        </button>
      </div>
    </section>
  );
}
