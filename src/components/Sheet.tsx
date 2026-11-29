import { useEffect, useId, useRef, useState, type PointerEvent, type ReactNode } from "react";
import "./sheet.css";

export interface SheetProps {
  title: string;
  onClose: () => void;
  children: ReactNode;
}

/**
 * A bottom sheet over the current screen (Ask, map block details). Closes with
 * the close button, a tap on the scrim, Escape, or a swipe down on its top edge
 * (grabber and header, so dragging inside the content still scrolls and selects). Focus moves into the sheet
 * on open and back to whatever had it on close.
 */
export function Sheet({ title, onClose, children }: SheetProps) {
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const drag = useSwipeDown(onClose);

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    // preventScroll: the sheet starts below the screen (slide-up), and scrolling to it would shift the whole app.
    panelRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      previous?.focus?.();
    };
  }, [onClose]);

  return (
    <div className="sheet-layer">
      {/* Tap outside to close. Pointer-only: keyboard users have Close and Escape, and aria-modal keeps screen readers in the sheet. */}
      <button type="button" className="sheet-scrim" tabIndex={-1} aria-label={`Dismiss ${title}`} onClick={onClose} />
      <div
        ref={panelRef}
        className="sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        data-dragging={drag.offset > 0 || undefined}
        style={drag.offset > 0 ? { transform: `translateY(${drag.offset}px)` } : undefined}
      >
        <div className="sheet__handle" {...drag.handlers}>
          <div className="sheet__grabber" aria-hidden="true" />
          <header className="sheet__header">
          <h2 id={titleId} className="sheet__title">
            {title}
          </h2>
          <button type="button" className="icon-button" aria-label="Close" onClick={onClose}>
            <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
              <path d="M5 5l10 10M15 5 5 15" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          </button>
          </header>
        </div>
        <div className="sheet__body">{children}</div>
      </div>
    </div>
  );
}

/** Drag past CLOSE_DISTANCE px, or flick down at least FLICK_MIN_DISTANCE faster than FLICK_SPEED, to close. */
const CLOSE_DISTANCE = 96;
const FLICK_SPEED = 0.6; // px per ms
const FLICK_MIN_DISTANCE = 48;

/** Swipe-down-to-close: follows the finger downwards, closes past a threshold, springs back otherwise. */
function useSwipeDown(onClose: () => void) {
  const [offset, setOffset] = useState(0);
  const start = useRef<{ id: number; y: number; t: number } | null>(null);

  const end = (e: PointerEvent<HTMLElement>) => {
    const s = start.current;
    if (!s || s.id !== e.pointerId) return;
    start.current = null;
    const dy = Math.max(0, e.clientY - s.y);
    const speed = dy / Math.max(1, e.timeStamp - s.t);
    setOffset(0);
    if (dy > CLOSE_DISTANCE || (dy > FLICK_MIN_DISTANCE && speed > FLICK_SPEED)) onClose();
  };

  return {
    offset,
    handlers: {
      onPointerDown: (e: PointerEvent<HTMLElement>) => {
        // Let taps on the close button behave as taps.
        if ((e.target as HTMLElement).closest("button")) return;
        start.current = { id: e.pointerId, y: e.clientY, t: e.timeStamp };
        e.currentTarget.setPointerCapture?.(e.pointerId);
      },
      onPointerMove: (e: PointerEvent<HTMLElement>) => {
        const s = start.current;
        if (s && s.id === e.pointerId) setOffset(Math.max(0, e.clientY - s.y));
      },
      onPointerUp: end,
      onPointerCancel: (e: PointerEvent<HTMLElement>) => {
        if (start.current?.id === e.pointerId) {
          start.current = null;
          setOffset(0);
        }
      },
    },
  };
}
