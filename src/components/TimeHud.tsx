import { quarterLabel } from "../sim/game";
import type { GameState } from "../types";

type TimeHudProps = {
  game: GameState;
  solved: number;
  blocked: boolean;
  onPlayPause: () => void;
  onNextQuarter: () => void;
};

export function TimeHud({ game, solved, blocked, onPlayPause, onNextQuarter }: TimeHudProps) {
  return (
    <section className="time-hud panel" aria-label="Time and turn controls">
      <div className="time-hud-clock">
        <p className="section-kicker">CHARTER CLOCK</p>
        <strong>{quarterLabel(game.year, game.quarter)}</strong>
        <span>
          {game.charterName} · Solved {solved} / 15
        </span>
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
      </div>
    </section>
  );
}
