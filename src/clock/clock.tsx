import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

/** A source of "now". The app never calls `new Date()` directly; it reads time through this. */
export type Clock = () => Date;

export const systemClock: Clock = () => new Date();

const ClockContext = createContext<Clock>(systemClock);

export function ClockProvider({ clock, children }: { clock: Clock; children: ReactNode }) {
  return <ClockContext.Provider value={clock}>{children}</ClockContext.Provider>;
}

/** The raw clock, for one-off reads inside event handlers. */
export function useClock(): Clock {
  return useContext(ClockContext);
}

/**
 * The current time, re-read every `refreshMs` (default 30s) so the status bar,
 * tint and Up next stay current. With a fixed test clock it never changes.
 */
export function useNow(refreshMs = 30_000): Date {
  const clock = useClock();
  const [now, setNow] = useState(clock);
  useEffect(() => {
    setNow(clock());
    const id = setInterval(() => setNow(clock()), refreshMs);
    return () => clearInterval(id);
  }, [clock, refreshMs]);
  return now;
}

/** "9:41" style time, as on an iPhone status bar (12-hour, no AM/PM). */
export function formatStatusTime(date: Date): string {
  const h = date.getHours() % 12 || 12;
  const m = String(date.getMinutes()).padStart(2, "0");
  return `${h}:${m}`;
}
