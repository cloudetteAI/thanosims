type ToggleSwitchProps = {
  id: string;
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  detail?: string;
};

export function ToggleSwitch({ id, label, checked, onChange, detail }: ToggleSwitchProps) {
  return (
    <label className="toggle-row" htmlFor={id}>
      <span className="toggle-copy">
        <span className="toggle-label">{label}</span>
        {detail ? <span className="toggle-detail">{detail}</span> : null}
      </span>
      <input
        id={id}
        className="toggle-input"
        type="checkbox"
        role="switch"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
      />
      <span className={checked ? "toggle-track on" : "toggle-track"} aria-hidden="true">
        <span className="toggle-thumb" />
      </span>
    </label>
  );
}
