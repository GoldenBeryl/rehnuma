import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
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
const WITH_ACTION_MS = 5600;

/**
 * App-wide toasts: one at a time, announced politely. The live region is always
 * in the page so screen readers pick up each new message.
 */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<(ToastInput & { key: number }) | null>(null);
  const keys = useRef(0);

  const show = useCallback((t: ToastInput) => setToast({ ...t, key: ++keys.current }), []);
  const dismiss = useCallback(() => setToast(null), []);

  useEffect(() => {
    if (!toast) return;
    const ms = toast.durationMs ?? (toast.action ? WITH_ACTION_MS : PLAIN_MS);
    const t = setTimeout(() => setToast(null), ms);
    return () => clearTimeout(t);
  }, [toast]);

  const value = useMemo<Toasts>(() => ({ show, dismiss }), [show, dismiss]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="toast-region" aria-live="polite">
        {toast && (
          <div key={toast.key} className="toast" role="status" data-has-action={toast.action ? true : undefined}>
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
