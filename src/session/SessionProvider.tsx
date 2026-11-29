import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";

/**
 * Small things the app remembers for one session (until reload): which lists
 * have finished their first simulated load, and which one-off moments (e.g. the
 * "Your question got an answer" banner) have been seen off.
 */
interface Session {
  /** Simulated network latency for a list's first load, in ms. 0 renders at once. */
  latencyMs: number;
  isLoaded(key: string): boolean;
  markLoaded(key: string): void;
  isDone(key: string): boolean;
  markDone(key: string): void;
}

const SessionContext = createContext<Session | null>(null);

export function SessionProvider({ latencyMs = 500, children }: { latencyMs?: number; children: ReactNode }) {
  const loaded = useRef(new Set<string>());
  const [done, setDone] = useState<ReadonlySet<string>>(() => new Set());

  const markDone = useCallback((key: string) => setDone((d) => (d.has(key) ? d : new Set(d).add(key))), []);
  const value = useMemo<Session>(
    () => ({
      latencyMs,
      isLoaded: (key) => latencyMs <= 0 || loaded.current.has(key),
      markLoaded: (key) => void loaded.current.add(key),
      isDone: (key) => done.has(key),
      markDone,
    }),
    [latencyMs, done, markDone],
  );
  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

function useSession(): Session {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error("useSession must be used inside <SessionProvider>");
  return ctx;
}

/**
 * True while a list is on its first, simulated load this session. The first
 * time `key` mounts it waits `latencyMs`; after that it is loaded at once.
 */
export function useFirstLoad(key: string): boolean {
  const session = useSession();
  const [loading, setLoading] = useState(() => !session.isLoaded(key));
  useEffect(() => {
    if (!loading) return;
    const id = window.setTimeout(() => {
      session.markLoaded(key);
      setLoading(false);
    }, session.latencyMs);
    return () => window.clearTimeout(id);
  }, [loading, key, session]);
  return loading;
}

/** A one-off moment for the session: `[show, finish]`. Once finished it stays gone until reload. */
export function useOncePerSession(key: string): [boolean, () => void] {
  const session = useSession();
  return [!session.isDone(key), () => session.markDone(key)];
}
