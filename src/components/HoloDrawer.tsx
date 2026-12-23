import { useEffect, useId, useRef, type ReactNode } from "react";

type HoloDrawerProps = {
  open: boolean;
  title: string;
  kicker: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
};

export function HoloDrawer({
  open,
  title,
  kicker,
  onClose,
  children,
  footer,
}: HoloDrawerProps) {
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement | null>(null);
  const previouslyFocused = useRef<HTMLElement | null>(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!open) return;
    previouslyFocused.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const panel = panelRef.current;
    panel?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onCloseRef.current();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
      previouslyFocused.current?.focus();
    };
  }, [open]);

  if (!open) return null;

  return (
    <div className="holo-drawer-root">
      <button
        type="button"
        className="holo-drawer-backdrop"
        aria-label="Close customization panel"
        onClick={onClose}
      />
      <div
        ref={panelRef}
        className="holo-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
      >
        <header className="holo-drawer-head">
          <div className="holo-drawer-handle" aria-hidden="true" />
          <div className="holo-drawer-head-row">
            <div>
              <p className="section-kicker">{kicker}</p>
              <h2 id={titleId}>{title}</h2>
            </div>
            <button type="button" className="btn ghost holo-drawer-close" onClick={onClose}>
              Close
            </button>
          </div>
        </header>
        <div className="holo-drawer-body">{children}</div>
        <footer className="holo-drawer-foot">
          {footer ?? (
            <button type="button" className="btn primary" onClick={onClose}>
              Apply
            </button>
          )}
        </footer>
      </div>
    </div>
  );
}
