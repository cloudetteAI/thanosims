import type { OptionItem } from "../types";

type OptionCardProps = {
  option: OptionItem;
  selected: boolean;
  onSelect: () => void;
};

function pad(value: number): string {
  return value.toString().padStart(2, "0");
}

export function OptionCard({ option, selected, onSelect }: OptionCardProps) {
  return (
    <button
      type="button"
      className={selected ? "option-card selected" : "option-card"}
      aria-pressed={selected}
      onClick={onSelect}
    >
      <span className="option-card-head">
        <span className={selected ? "check-box on" : "check-box"} aria-hidden="true">
          {selected ? "▣" : ""}
        </span>
        <span className="option-title">{option.label}</span>
      </span>
      <span className="option-summary">{option.summary}</span>
      <span className="impact-row">
        <span className="impact-badge">HAP {pad(option.impact.happiness)}</span>
        <span className="impact-badge">HLT {pad(option.impact.health)}</span>
        <span className="impact-badge">INV {pad(option.impact.investment)}</span>
      </span>
    </button>
  );
}
