import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

export interface Settings {
  /** "large" scales all rem-based text up by an eighth. */
  textSize: "standard" | "large";
  /** Reduce motion in the app even if the device doesn't ask for it. */
  reduceMotion: boolean;
  /** Calm screens: no decoration, no motion, no mascots wandering about. Implies reduced motion. */
  focusMode: boolean;
  /** Easier reading: a plainer, wider-spaced typeface and longer line spacing (helps dyslexia). */
  easyReading: boolean;
  /** Messages with an action (e.g. Undo) stay until you close them. */
  moreTime: boolean;
  /** Prototype preferences: no real notifications are sent. */
  notifyAnswers: boolean;
  notifyCheckIns: boolean;
}

const DEFAULTS: Settings = { textSize: "standard", reduceMotion: false, focusMode: false, easyReading: false, moreTime: false, notifyAnswers: true, notifyCheckIns: false };
const KEY = "rehnuma.settings";

interface SettingsState {
  settings: Settings;
  update(changes: Partial<Settings>): void;
}

/** Exported for hooks that should work with or without the provider (e.g. reduced motion). */
export const SettingsContext = createContext<SettingsState | null>(null);

function load(): Settings {
  try {
    return { ...DEFAULTS, ...(JSON.parse(localStorage.getItem(KEY) ?? "{}") as Partial<Settings>) };
  } catch {
    return DEFAULTS;
  }
}

/**
 * The student's settings, kept on the device. Text size and reduced motion are
 * applied to the document root (`data-text`, `data-motion`) so plain CSS can follow them.
 */
export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState(load);

  useEffect(() => {
    const root = document.documentElement;
    if (settings.textSize === "large") root.dataset.text = "large";
    else delete root.dataset.text;
    // Focus mode always holds motion still too.
    if (settings.reduceMotion || settings.focusMode) root.dataset.motion = "reduce";
    else delete root.dataset.motion;
    if (settings.focusMode) root.dataset.focus = "on";
    else delete root.dataset.focus;
    if (settings.easyReading) root.dataset.reading = "easy";
    else delete root.dataset.reading;
  }, [settings.textSize, settings.reduceMotion, settings.focusMode, settings.easyReading]);

  const update = useCallback((changes: Partial<Settings>) => {
    setSettings((s) => {
      const next = { ...s, ...changes };
      try {
        localStorage.setItem(KEY, JSON.stringify(next));
      } catch {
        // storage unavailable: settings last for this visit
      }
      return next;
    });
  }, []);

  const value = useMemo(() => ({ settings, update }), [settings, update]);
  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings(): SettingsState {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error("useSettings must be used inside <SettingsProvider>");
  return ctx;
}

/** Reduced motion asked for in the app's own settings (read outside React, e.g. before a view transition). */
export const appReducesMotion = () => typeof document !== "undefined" && document.documentElement.dataset.motion === "reduce";
