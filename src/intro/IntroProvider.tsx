import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";

const SEEN_KEY = "rehnuma.introSeen";

interface Intro {
  open: boolean;
  show(): void;
  finish(): void;
}

const IntroContext = createContext<Intro | null>(null);

function seenBefore(): boolean {
  try {
    return localStorage.getItem(SEEN_KEY) === "1";
  } catch {
    return false;
  }
}

/**
 * The first-run intro: shown once on a device, and again whenever the student
 * asks for "How Rehnuma works". `initial` overrides (tests start with it closed).
 */
export function IntroProvider({ initial, children }: { initial?: boolean; children: ReactNode }) {
  const [open, setOpen] = useState(() => initial ?? !seenBefore());
  const show = useCallback(() => setOpen(true), []);
  const finish = useCallback(() => {
    setOpen(false);
    try {
      localStorage.setItem(SEEN_KEY, "1");
    } catch {
      // storage unavailable: it may show again next visit
    }
  }, []);
  const value = useMemo(() => ({ open, show, finish }), [open, show, finish]);
  return <IntroContext.Provider value={value}>{children}</IntroContext.Provider>;
}

export function useIntro(): Intro {
  const ctx = useContext(IntroContext);
  if (!ctx) throw new Error("useIntro must be used inside <IntroProvider>");
  return ctx;
}
