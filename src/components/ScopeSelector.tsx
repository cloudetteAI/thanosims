import { WORLD_TYPES } from "../data/catalog";
import type { WorldTypeId } from "../types";

type ScopeSelectorProps = {
  worldType: WorldTypeId;
  onChange: (worldType: WorldTypeId) => void;
};

const SCOPE_COPY: Record<
  WorldTypeId,
  { kicker: string; title: string; short: string }
> = {
  global: { kicker: "01 // PLANETARY", title: "Global (The World)", short: "Global" },
  isolated: {
    kicker: "02 // REGIONAL",
    title: "Isolated Country / Region",
    short: "Country",
  },
  custom: {
    kicker: "03 // HABITAT",
    title: "Custom / Isolated Use Case",
    short: "Habitat",
  },
};

export function ScopeSelector({ worldType, onChange }: ScopeSelectorProps) {
  const selected = WORLD_TYPES.find((option) => option.id === worldType) ?? WORLD_TYPES[0];

  return (
    <section className="scope-selector panel" aria-labelledby="scope-selector-title">
      <div className="scope-selector-head">
        <p className="section-kicker">EMULATION SCOPE // SINGLE SELECT</p>
        <h2 id="scope-selector-title">Choose one world type</h2>
      </div>
      <div className="scope-tabs" role="radiogroup" aria-label="Emulation scope">
        {WORLD_TYPES.map((option) => {
          const id = option.id as WorldTypeId;
          const isSelected = worldType === id;
          const copy = SCOPE_COPY[id];
          return (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              className={isSelected ? "scope-tab selected" : "scope-tab"}
              onClick={() => onChange(id)}
            >
              <span className="scope-tab-kicker">{copy.kicker}</span>
              <span className="scope-tab-title">{copy.title}</span>
              <span className="scope-tab-short">{copy.short}</span>
            </button>
          );
        })}
      </div>
      <p className="scope-selected-summary">{selected.summary}</p>
    </section>
  );
}
