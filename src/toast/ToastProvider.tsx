import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { SettingsContext } from "../settings/SettingsProvider";
import { Mascot } from "../components/Mascot";
import type { MascotName } from "../data";
import "./toast.css";

export interface ToastInput {
  /** The main line, e.g. "Posted to Class". */
  title: string;
  /** Optional quieter second line. */
  detail?: string;
  /** One small action, e.g. Undo. Pressing it dismisses the toast. */
  action?: { label: string; onAction: () => void };
  /** A mascot that does a little happy hop beside the message (still under reduced motion). */
  mascot?: MascotName;
  /** How long it stays up. Defaults to longer when there is an action to reach. */
  durationMs?: number;
}

export interface Toasts {
  /** Show a brief message at the bottom of the screen, replacing any current one. */
  show(toast: ToastInput): void;
  dismiss(): void;
}

const ToastContext = createContext<Toasts | null>(null);

const PLAIN_MS = 3200;
/** Long enough to reach Undo with a switch, a screen reader or a shaky hand (WCAG 2.2.1). */
export const WITH_ACTION_MS = 10000;

/**
 * App-wide toasts: one at a time, announced politely. The live region is always
 * in the page so screen readers pick up each new message.
 */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<(ToastInput & { key: number }) | null>(null);
  const keys = useRef(0);
  const settings = useContext(SettingsContext)?.settings;
  const keepUp = Boolean(settings?.moreTime);
  // The timer pauses while the toast is hovered or holds focus, so nobody races it.
  const [held, setHeld] = useState(false);

  const show = useCallback((t: ToastInput) => setToast({ ...t, key: ++keys.current }), []);
  const dismiss = useCallback(() => setToast(null), []);
  // A new toast starts its own clock.
  useEffect(() => setHeld(false), [toast?.key]);

  useEffect(() => {
    if (!toast || held || (keepUp && toast.action)) return;
    const ms = toast.durationMs ?? (toast.action ? WITH_ACTION_MS : PLAIN_MS);
    const t = setTimeout(() => setToast(null), ms);
    return () => clearTimeout(t);
  }, [toast, held, keepUp]);

  const value = useMemo<Toasts>(() => ({ show, dismiss }), [show, dismiss]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="toast-region" aria-live="polite">
        {toast && (
          <div
            key={toast.key}
            className="toast"
            role="status"
            data-has-action={toast.action ? true : undefined}
            onPointerEnter={() => setHeld(true)}
            onPointerLeave={() => setHeld(false)}
            onFocus={() => setHeld(true)}
            onBlur={() => setHeld(false)}
          >
            {toast.mascot ? (
              <span className="toast__mascot" aria-hidden="true">
                <Mascot name={toast.mascot} size={30} label="" bob={false} squashOnTap={false} />
              </span>
            ) : (
              <svg className="toast__tick" width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
                <path d="M4 9.5 7.5 13 14 5.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
            <span className="toast__text">
              <span className="toast__title">{toast.title}</span>
              {toast.detail && <span className="toast__detail">{toast.detail}</span>}
            </span>
            {toast.action && (
              <button
                type="button"
                className="toast__action"
                onClick={() => {
                  const run = toast.action!.onAction;
                  setToast(null);
                  run();
                }}
              >
                {toast.action.label}
              </button>
            )}
            {toast.action && (
              <button type="button" className="toast__close" aria-label="Close message" onClick={() => setToast(null)}>
                <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
                  <path d="M3 3l8 8M11 3l-8 8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                </svg>
              </button>
            )}
          </div>
        )}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): Toasts {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used inside <ToastProvider>");
  return ctx;
}
