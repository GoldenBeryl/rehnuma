import { useEffect, useRef } from "react";
import { mascotImages } from "../components/Mascot";
import type { MascotName } from "../data";

/** How long a mascot stays leaning on the bar before slipping back down. */
export const LEAN_MS = 1700;
const NAMES: readonly MascotName[] = ["sage", "spark", "sprout", "buddy"];

export interface Lean {
  key: number;
  name: MascotName;
  /** Centre of the tapped tab, as a fraction of the bar's width. */
  at: number;
  /** Which side of the tab the mascot stands on; it leans in toward the tab. */
  side: "left" | "right";
}

/** A different mascot from last time, so taps feel alive rather than repeated. */
export function pickMascot(previous: MascotName | null, random = Math.random): MascotName {
  const pool = NAMES.filter((n) => n !== previous);
  return pool[Math.floor(random() * pool.length)];
}

/**
 * A mascot pops up from behind the bottom nav beside the tab you tapped and
 * leans its elbow on the bar for a moment. Decorative only. Under reduced
 * motion it simply appears and goes.
 */
export function NavLean({ lean, onDone }: { lean: Lean; onDone: () => void }) {
  const done = useRef(onDone);
  done.current = onDone;
  useEffect(() => {
    const t = window.setTimeout(() => done.current(), LEAN_MS);
    return () => window.clearTimeout(t);
  }, [lean.key]);

  return (
    <span
      className="nav-lean"
      data-side={lean.side}
      style={{ left: `${lean.at * 100}%` }}
      aria-hidden="true"
      key={lean.key}
    >
      <img className="nav-lean__img" src={mascotImages[lean.name]} alt="" draggable={false} />
    </span>
  );
}
