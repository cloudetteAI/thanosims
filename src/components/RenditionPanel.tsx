import { LIMITS } from "../sim/limits";
import { scoreTone } from "../sim/scoring";
import { sanitizeText } from "../sim/text";
import type { RadarScores, RenditionSnapshot } from "../types";

type RenditionPanelProps = {
  renditionName: string;
  renditions: RenditionSnapshot[];
  baselineId: string | null;
  compareIds: string[];
  currentScores: RadarScores;
  currentHeat: number;
  currentCulture: string;
  onNameChange: (value: string) => void;
  onSave: () => void;
  onLoad: (id: string) => void;
  onDelete: (id: string) => void;
  onSetBaseline: (id: string) => void;
  onToggleCompare: (id: string) => void;
  onClearRenditions: () => void;
};

export function RenditionPanel({
  renditionName,
  renditions,
  baselineId,
  compareIds,
  currentScores,
  currentHeat,
  currentCulture,
  onNameChange,
  onSave,
  onLoad,
  onDelete,
  onSetBaseline,
  onToggleCompare,
  onClearRenditions,
}: RenditionPanelProps) {
  return (
    <section className="panel" id="renditions">
      <div className="section-head">
        <p className="eyebrow">4. Rendition Snapshots</p>
        <h2>Save, pin a baseline, and compare</h2>
        <p className="section-copy">
          Named renditions stay in this browser only. Pin one as the baseline for live
          deltas, then overlay others on the radar and table.
        </p>
      </div>

      <div className="save-row">
        <label className="field grow">
          <span>Rendition name</span>
          <input
            type="text"
            value={renditionName}
            maxLength={LIMITS.renditionName}
            placeholder="e.g., Wall screens + mesh remix"
            onChange={(event) =>
              onNameChange(sanitizeText(event.target.value, LIMITS.renditionName))
            }
          />
        </label>
        <button type="button" className="btn primary" onClick={onSave}>
          Save rendition
        </button>
      </div>

      {renditions.length === 0 ? (
        <p className="empty-note">
          Save a named rendition, then tweak a domain such as Wall-Mounted FaceTime versus
          Simulated VR to compare results side by side.
        </p>
      ) : (
        <>
          <div className="rendition-list">
            {renditions.map((rendition) => {
              const isBaseline = baselineId === rendition.id;
              const isCompared = compareIds.includes(rendition.id);
              return (
                <article key={rendition.id} className="rendition-card">
                  <div>
                    <h3>{rendition.name}</h3>
                    <p>
                      {rendition.worldLabel} · Heat {rendition.state.heat}% ·{" "}
                      {rendition.cultureChoice}
                    </p>
                    <p className="rendition-scores">
                      H {rendition.scores.happiness} · He {rendition.scores.health} · I{" "}
                      {rendition.scores.investment}
                    </p>
                  </div>
                  <div className="rendition-actions">
                    <button
                      type="button"
                      className={isBaseline ? "chip selected" : "chip"}
                      onClick={() => onSetBaseline(rendition.id)}
                    >
                      {isBaseline ? "Baseline" : "Pin baseline"}
                    </button>
                    <button
                      type="button"
                      className={isCompared ? "chip selected" : "chip"}
                      onClick={() => onToggleCompare(rendition.id)}
                    >
                      {isCompared ? "Comparing" : "Compare"}
                    </button>
                    <button type="button" className="chip" onClick={() => onLoad(rendition.id)}>
                      Load
                    </button>
                    <button
                      type="button"
                      className="chip danger"
                      onClick={() => onDelete(rendition.id)}
                    >
                      Delete
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          <p className="table-title">Side-by-side rendition comparison</p>
          <div className="table-wrap">
            <table className="compare-table">
              <thead>
                <tr>
                  <th scope="col">Metric</th>
                  <th scope="col">Current</th>
                  {renditions.map((rendition) => (
                    <th key={rendition.id} scope="col">
                      {rendition.name}
                      {baselineId === rendition.id ? " · baseline" : ""}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row">Happiness</th>
                  <td className={`tone-${scoreTone(currentScores.happiness)}`}>
                    {currentScores.happiness}
                  </td>
                  {renditions.map((rendition) => (
                    <td
                      key={`${rendition.id}-h`}
                      className={`tone-${scoreTone(rendition.scores.happiness)}`}
                    >
                      {rendition.scores.happiness}
                    </td>
                  ))}
                </tr>
                <tr>
                  <th scope="row">Health</th>
                  <td className={`tone-${scoreTone(currentScores.health)}`}>
                    {currentScores.health}
                  </td>
                  {renditions.map((rendition) => (
                    <td
                      key={`${rendition.id}-he`}
                      className={`tone-${scoreTone(rendition.scores.health)}`}
                    >
                      {rendition.scores.health}
                    </td>
                  ))}
                </tr>
                <tr>
                  <th scope="row">Investment</th>
                  <td className={`tone-${scoreTone(currentScores.investment)}`}>
                    {currentScores.investment}
                  </td>
                  {renditions.map((rendition) => (
                    <td
                      key={`${rendition.id}-i`}
                      className={`tone-${scoreTone(rendition.scores.investment)}`}
                    >
                      {rendition.scores.investment}
                    </td>
                  ))}
                </tr>
                <tr>
                  <th scope="row">World</th>
                  <td>Live mix</td>
                  {renditions.map((rendition) => (
                    <td key={`${rendition.id}-w`}>{rendition.worldLabel}</td>
                  ))}
                </tr>
                <tr>
                  <th scope="row">Heat</th>
                  <td>{currentHeat}%</td>
                  {renditions.map((rendition) => (
                    <td key={`${rendition.id}-heat`}>{rendition.state.heat}%</td>
                  ))}
                </tr>
                <tr>
                  <th scope="row">Culture / Youth</th>
                  <td>{currentCulture}</td>
                  {renditions.map((rendition) => (
                    <td key={`${rendition.id}-c`}>{rendition.cultureChoice}</td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>

          <button type="button" className="btn ghost" onClick={onClearRenditions}>
            Clear saved renditions
          </button>
        </>
      )}
    </section>
  );
}
