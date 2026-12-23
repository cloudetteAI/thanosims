import { LIMITS } from "../sim/limits";
import { heatAggressiveness, heatLabel } from "../sim/text";
import { HoloDrawer } from "./HoloDrawer";

type HeatDrawerProps = {
  open: boolean;
  heat: number;
  onHeat: (heat: number) => void;
  onClose: () => void;
};

const PRESETS = [
  { heat: 35, label: "Measured 35%" },
  { heat: 65, label: "Bold 65%" },
  { heat: 85, label: "Aggressive 85%" },
] as const;

export function HeatDrawer({ open, heat, onHeat, onClose }: HeatDrawerProps) {
  return (
    <HoloDrawer
      open={open}
      kicker="REACTOR // DECISION HEAT"
      title="Adjust decision heat"
      onClose={onClose}
      footer={
        <button type="button" className="btn primary" onClick={onClose}>
          Done
        </button>
      }
    >
      <div className="heat-panel drawer-heat">
        <div className="heat-head">
          <label htmlFor="decision-heat-popout">Heat throttle</label>
          <strong>
            {heat}% · {heatLabel(heat)}
          </strong>
        </div>
        <input
          id="decision-heat-popout"
          className="heat-slider"
          type="range"
          min={LIMITS.minHeat}
          max={LIMITS.maxHeat}
          step={1}
          value={heat}
          onChange={(event) => onHeat(Number(event.target.value))}
        />
        <p className="help-text">Aggressiveness: {heatAggressiveness(heat)}</p>
        <div className="chip-row" role="group" aria-label="Heat presets">
          {PRESETS.map((preset) => (
            <button
              key={preset.heat}
              type="button"
              className={heat === preset.heat ? "chip selected" : "chip"}
              aria-pressed={heat === preset.heat}
              onClick={() => onHeat(preset.heat)}
            >
              {preset.label}
            </button>
          ))}
        </div>
        <p className="help-text">
          Heat scales how hard domain redesigns hit the radars. Measured heat keeps
          Happiness and Investment closer to today&apos;s mix. Bold heat pushes both
          Happiness and Investment up together. Aggressive heat above 80% gives Happiness a
          clean-slate lift while Investment takes a short-term transition cost.
        </p>
      </div>
    </HoloDrawer>
  );
}
