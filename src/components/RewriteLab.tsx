import { LIMITS } from "../sim/limits";
import { sanitizeText } from "../sim/text";
import type { RadarKey } from "../types";

type RewriteLabProps = {
  customTwist: string;
  twistBoost: RadarKey;
  onTwistChange: (value: string) => void;
  onBoostChange: (value: RadarKey) => void;
};

const BOOSTS: Array<{ id: RadarKey; label: string }> = [
  { id: "happiness", label: "Happiness" },
  { id: "health", label: "Health" },
  { id: "investment", label: "Investment" },
];

export function RewriteLab({
  customTwist,
  twistBoost,
  onTwistChange,
  onBoostChange,
}: RewriteLabProps) {
  return (
    <section className="panel" id="rewrite-lab">
      <div className="section-head">
        <p className="eyebrow">3. Custom Scenario Rewrite Lab</p>
        <h2>Rewrite a scenario</h2>
        <p className="section-copy">
          Test your own clean-slate twist, such as swapping smartphones for wall-mounted
          FaceTime or simulated VR. A non-empty rule adds +5 to the radar you tag.
        </p>
      </div>
      <label className="field">
        <span>Custom scenario rule</span>
        <textarea
          value={customTwist}
          maxLength={LIMITS.customTwist}
          rows={3}
          placeholder="Describe your custom rule or redesign..."
          onChange={(event) =>
            onTwistChange(sanitizeText(event.target.value, LIMITS.customTwist))
          }
        />
        <span className="char-count">
          {customTwist.length}/{LIMITS.customTwist}
        </span>
      </label>
      <div className="boost-row" role="group" aria-label="Primary radar boost">
        <span className="help-text">Primary radar boost (+5 pts)</span>
        <div className="chip-row">
          {BOOSTS.map((boost) => (
            <button
              key={boost.id}
              type="button"
              className={twistBoost === boost.id ? "chip selected" : "chip"}
              aria-pressed={twistBoost === boost.id}
              onClick={() => onBoostChange(boost.id)}
            >
              {boost.label}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
