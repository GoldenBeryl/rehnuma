import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";

/**
 * Which visual structure the prototype uses, for comparing directions:
 * - "cards": every section is its own floating card (round 2).
 * - "sheet": a violet header with one paper sheet over it; lists are rows, few boxes.
 * - "grouped": three tinted groups on Home (Today, Your people, Campus); no shadows.
 */
export type Look = "cards" | "sheet" | "grouped";

export const looks: readonly { id: Look; label: string; hint: string }[] = [
  { id: "sheet", label: "Paper sheet", hint: "One page over a violet header; lists as rows" },
  { id: "grouped", label: "Tinted groups", hint: "Three soft blocks: Today, Your people, Campus" },
  { id: "cards", label: "Cards", hint: "Round 2: every section its own card" },
];

const STORAGE_KEY = "rehnuma.look";

interface LookState {
  look: Look;
  setLook(look: Look): void;
}

const LookContext = createContext<LookState | null>(null);

const isLook = (v: unknown): v is Look => looks.some((l) => l.id === v);

function stored(): Look | null {
  try {
    const v = window.localStorage.getItem(STORAGE_KEY);
    return isLook(v) ? v : null;
  } catch {
    return null;
  }
}

/** Holds the chosen look. An explicit `initial` (tests) wins over the remembered choice. */
export function LookProvider({ initial, children }: { initial?: Look; children: ReactNode }) {
  const [look, setLookState] = useState<Look>(() => initial ?? stored() ?? "sheet");
  const setLook = useCallback((next: Look) => {
    setLookState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Storage can be unavailable (private mode, sandboxed frames); the choice just won't stick.
    }
  }, []);
  const value = useMemo(() => ({ look, setLook }), [look, setLook]);
  return <LookContext.Provider value={value}>{children}</LookContext.Provider>;
}

export function useLook(): LookState {
  const ctx = useContext(LookContext);
  if (!ctx) throw new Error("useLook must be used inside <LookProvider>");
  return ctx;
}
