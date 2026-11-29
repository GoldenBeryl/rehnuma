import { useEffect, useId, useRef, type KeyboardEvent, type ReactNode, type RefObject } from "react";
import { createPortal } from "react-dom";
import "./dialog.css";

export interface DialogProps {
  title: string;
  /** Short line under the title, read out with it. */
  description?: ReactNode;
  /** "alertdialog" for a confirm that interrupts (Discard?), "dialog" for a small form (Report). */
  role?: "dialog" | "alertdialog";
  /** Escape or a tap on the scrim: the safe way out (Keep editing, Cancel). */
  onDismiss: () => void;
  /** What gets focus on open; defaults to the first focusable control. Point it at the safe choice. */
  initialFocus?: RefObject<HTMLElement | null>;
  children: ReactNode;
}

const FOCUSABLE = 'button:not([disabled]), [href], input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * A small centred modal over everything (sheets included). Focus moves in on
 * open, Tab stays inside, Escape dismisses without reaching the sheet below,
 * and focus goes back to whatever had it on close. It renders into the app root
 * (`.app`), so it covers the whole screen wherever it is used.
 */
export function Dialog({ title, description, role = "dialog", onDismiss, initialFocus, children }: DialogProps) {
  const titleId = useId();
  const descId = useId();
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const target = initialFocus?.current ?? panelRef.current?.querySelector<HTMLElement>(FOCUSABLE) ?? panelRef.current;
    target?.focus({ preventScroll: true });
    return () => previous?.focus?.({ preventScroll: true });
    // Focus once on open; the ref is stable.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "Escape") {
      e.stopPropagation();
      e.nativeEvent.stopImmediatePropagation();
      onDismiss();
      return;
    }
    if (e.key !== "Tab" || !panelRef.current) return;
    const items = [...panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE)];
    if (items.length === 0) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (e.shiftKey && (document.activeElement === first || document.activeElement === panelRef.current)) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  return createPortal(
    <div className="dialog-layer">
      <div className="dialog-scrim" aria-hidden="true" onClick={onDismiss} />
      <div
        ref={panelRef}
        className="dialog"
        role={role}
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descId : undefined}
        tabIndex={-1}
        onKeyDown={onKeyDown}
      >
        <h2 id={titleId} className="dialog__title">
          {title}
        </h2>
        {description && (
          <p id={descId} className="dialog__desc">
            {description}
          </p>
        )}
        {children}
      </div>
    </div>,
    document.querySelector(".app") ?? document.body,
  );
}
