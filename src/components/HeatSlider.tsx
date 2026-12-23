import { LIMITS } from "../sim/limits";
import { heatAggressiveness, heatLabel } from "../sim/text";

type HeatSliderProps = {
  heat: number;
  onChange: (heat: number) => void;
  id?: string;
};

export function HeatSlider({ heat, onChange, id = "decision-heat" }: HeatSliderProps) {
  return (
    <div className="heat-panel">
      <div className="heat-head">
        <label htmlFor={id}>Decision heat throttle</label>
        <strong>
          {heat}% · {heatLabel(heat)}
        </strong>
      </div>
      <input
        id={id}
        className="heat-slider"
        type="range"
        min={LIMITS.minHeat}
        max={LIMITS.maxHeat}
        step={1}
        value={heat}
        onChange={(event) => onChange(Number(event.target.value))}
      />
      <p className="help-text">Aggressiveness: {heatAggressiveness(heat)}</p>
      <p className="help-text">
        Higher heat amplifies bold redesigns. Above 80%, Happiness gets a clean-slate lift
        while Investment takes a short-term transition cost.
      </p>
    </div>
  );
}
