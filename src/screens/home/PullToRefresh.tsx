import { useEffect, useRef, useState } from "react";
import { Mascot } from "../../components/Mascot";
import "./pull-to-refresh.css";

/** How far (after damping) the student pulls before letting go refreshes. */
const THRESHOLD = 64;
const MAX_PULL = 110;
const REFRESH_MS = 900;
const DONE_MS = 1000;

type Phase = "idle" | "pulling" | "refreshing" | "done";

/**
 * Pull down at the top of Home to refresh: Spark stretches as you pull, hops
 * while it refreshes, then says you're all caught up. Works with touch and
 * with a mouse drag (for the desktop prototype). Purely a gesture: nothing on
 * Home depends on it, so there is no keyboard equivalent to miss.
 */
export function PullToRefresh({ onRefresh }: { onRefresh?: () => void }) {
  const anchor = useRef<HTMLDivElement>(null);
  const [pull, setPull] = useState(0);
  const [phase, setPhase] = useState<Phase>("idle");
  const phaseRef = useRef<Phase>("idle");
  phaseRef.current = phase;
  const refresh = useRef(onRefresh);
  refresh.current = onRefresh;

  useEffect(() => {
    const scroller = anchor.current?.closest<HTMLElement>(".app__main");
    if (!scroller) return;
    let startY: number | null = null;
    let dragging = false;
    let distance = 0;
    let suppressClick = false;

    const begin = (y: number, target: EventTarget | null) => {
      if (phaseRef.current !== "idle" || scroller.scrollTop > 0) return;
      if ((target as HTMLElement | null)?.closest("input, textarea, select")) return;
      startY = y;
      dragging = false;
    };
    const move = (y: number, e: Event) => {
      if (startY === null) return;
      const dy = y - startY;
      if (!dragging) {
        if (dy < 8) {
          if (dy < -4) startY = null; // scrolling up the page instead
          return;
        }
        dragging = true;
        setPhase("pulling");
      }
      e.preventDefault();
      distance = Math.min(MAX_PULL, Math.max(0, dy * 0.5));
      setPull(distance);
    };
    const end = () => {
      if (startY === null) return;
      startY = null;
      if (!dragging) return;
      dragging = false;
      suppressClick = true;
      if (distance >= THRESHOLD) {
        setPhase("refreshing");
        setPull(56);
        window.setTimeout(() => {
          refresh.current?.();
          setPhase("done");
          window.setTimeout(() => {
            setPhase("idle");
            setPull(0);
          }, DONE_MS);
        }, REFRESH_MS);
      } else {
        setPhase("idle");
        setPull(0);
      }
      distance = 0;
    };

    const onPointerDown = (e: PointerEvent) => e.pointerType === "mouse" && e.button === 0 && begin(e.clientY, e.target);
    const onPointerMove = (e: PointerEvent) => e.pointerType === "mouse" && move(e.clientY, e);
    const onPointerUp = (e: PointerEvent) => e.pointerType === "mouse" && end();
    const onTouchStart = (e: TouchEvent) => begin(e.touches[0].clientY, e.target);
    const onTouchMove = (e: TouchEvent) => move(e.touches[0].clientY, e);
    // A drag that pulled shouldn't also click whatever it started on.
    const onClick = (e: MouseEvent) => {
      if (!suppressClick) return;
      suppressClick = false;
      e.stopPropagation();
      e.preventDefault();
    };

    scroller.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    scroller.addEventListener("touchstart", onTouchStart, { passive: true });
    scroller.addEventListener("touchmove", onTouchMove, { passive: false });
    scroller.addEventListener("touchend", end);
    scroller.addEventListener("touchcancel", end);
    scroller.addEventListener("click", onClick, true);
    return () => {
      scroller.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      scroller.removeEventListener("touchstart", onTouchStart);
      scroller.removeEventListener("touchmove", onTouchMove);
      scroller.removeEventListener("touchend", end);
      scroller.removeEventListener("touchcancel", end);
      scroller.removeEventListener("click", onClick, true);
    };
  }, []);

  const ready = phase === "pulling" && pull >= THRESHOLD;
  const label =
    phase === "refreshing" ? "Refreshing…" : phase === "done" ? "All caught up ✨" : ready ? "Let go to refresh" : "Pull to refresh";
  const stretch = phase === "pulling" ? 1 + Math.min(pull, MAX_PULL) / 260 : 1;

  return (
    <div ref={anchor} className="ptr" data-phase={phase} style={{ height: pull }}>
      <div className="ptr__inner" aria-hidden="true">
        <span className="ptr__mascot" style={{ transform: `scale(${2 - stretch}, ${stretch})` }}>
          <Mascot name="spark" size={34} label="" bob={false} squashOnTap={false} />
        </span>
        <span className="ptr__label">{label}</span>
      </div>
      <p className="visually-hidden" aria-live="polite">
        {phase === "done" ? "Home is up to date" : ""}
      </p>
    </div>
  );
}
