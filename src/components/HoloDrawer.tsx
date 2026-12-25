import { useEffect, useId, useRef, type ReactNode } from "react";

type HoloDrawerProps = {
  open: boolean;
  title: string;
  kicker: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
};

const FOCUSABLE_SELECTOR = [
  "a[href]",
  "button:not([disabled])",
  "textarea:not([disabled])",
  "input:not([disabled])",
  "select:not([disabled])",
  "[tabindex]:not([tabindex='-1'])",
].join(",");

function focusableElements(panel: HTMLElement): HTMLElement[] {
  return Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter((element) => {
    if (element.getAttribute("aria-hidden") === "true") return false;
    if (element.tabIndex < 0) return false;
    return element.getClientRects().length > 0;
  });
}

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
        return;
      }
      if (event.key !== "Tab" || !panel) return;
      const focusable = focusableElements(panel);
      if (focusable.length === 0) {
        event.preventDefault();
        panel.focus();
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;
      if (event.shiftKey && (active === first || active === panel)) {
        event.preventDefault();
        last.focus();
        return;
      }
      if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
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
