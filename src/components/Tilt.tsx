import { useEffect, useRef, type ReactNode } from "react";
import { usePrefersReducedMotion } from "../screens/home/mood/usePrefersReducedMotion";
import "./tilt.css";

const MAX_DEG = 9;
/** How far (px) from the centre the pointer must be for the full tilt. */
const REACH = 260;

const clamp = (v: number) => Math.max(-1, Math.min(1, v));

/**
 * Leans its child slightly toward the pointer, or toward the device's tilt where
 * the browser reports it without a permission prompt (most Android browsers).
 * Purely decorative: nothing changes under reduced motion, and it never blocks input.
 */
export function Tilt({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el || reduced) return;
    let frame = 0;
    let target = { x: 0, y: 0 };

    const apply = () => {
      frame = 0;
      el.style.setProperty("--tilt-x", `${(-target.y * MAX_DEG).toFixed(2)}deg`);
      el.style.setProperty("--tilt-y", `${(target.x * MAX_DEG).toFixed(2)}deg`);
    };
    const schedule = (x: number, y: number) => {
      target = { x: clamp(x), y: clamp(y) };
      if (!frame) frame = requestAnimationFrame(apply);
    };

    const onPointer = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      schedule((e.clientX - (r.left + r.width / 2)) / REACH, (e.clientY - (r.top + r.height / 2)) / REACH);
    };
    const onLeave = () => schedule(0, 0);
    const onOrientation = (e: DeviceOrientationEvent) => {
      if (e.gamma == null || e.beta == null) return;
      // Held upright-ish (~40° back) is neutral.
      schedule(e.gamma / 30, (e.beta - 40) / 30);
    };

    window.addEventListener("pointermove", onPointer, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    window.addEventListener("deviceorientation", onOrientation);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onPointer);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("deviceorientation", onOrientation);
      el.style.removeProperty("--tilt-x");
      el.style.removeProperty("--tilt-y");
    };
  }, [reduced]);

  return (
    <span ref={ref} className={className ? `tilt ${className}` : "tilt"}>
      {children}
    </span>
  );
}
