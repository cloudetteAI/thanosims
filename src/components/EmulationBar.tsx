type EmulationBarProps = {
  banner: string;
  hint: string;
  onCustomize: () => void;
};

export function EmulationBar({ banner, hint, onCustomize }: EmulationBarProps) {
  return (
    <button
      type="button"
      className="emulation-bar"
      onClick={onCustomize}
      aria-haspopup="dialog"
      aria-label={`${banner}. ${hint}. Open world customization.`}
    >
      <span className="emulation-bar-copy">
        <span className="emulation-banner">{banner}</span>
        <span className="emulation-hint">{hint}</span>
      </span>
      <span className="emulation-customize">Customize</span>
    </button>
  );
}
