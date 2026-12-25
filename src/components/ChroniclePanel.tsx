import type { ChronicleEntry } from "../types";

type ChroniclePanelProps = {
  entries: ChronicleEntry[];
};

export function ChroniclePanel({ entries }: ChroniclePanelProps) {
  const recent = entries.slice().reverse().slice(0, 8);
  return (
    <section className="panel chronicle-panel" aria-labelledby="chronicle-title">
      <div className="panel-head compact-head">
        <p className="section-kicker">EVENT LOG // CHRONICLE</p>
        <h2 id="chronicle-title">How this world evolved</h2>
      </div>
      {recent.length === 0 ? (
        <p className="empty-note">The chronicle will record launches, quarters, scenarios, and dispatches.</p>
      ) : (
        <ol className="chronicle-list">
          {recent.map((entry) => (
            <li key={entry.id}>
              <span className="chronicle-quarter">{entry.quarterLabel}</span>
              <strong>{entry.title}</strong>
              <p>{entry.detail}</p>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
