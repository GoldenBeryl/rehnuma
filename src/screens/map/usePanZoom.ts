import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type MouseEvent as ReactMouseEvent } from "react";

export interface View {
  /** Pan in screen px from the centred position. */
  x: number;
  y: number;
  /** Zoom factor, 1 = fits the viewport. */
  z: number;
}

export const MIN_ZOOM = 0.75;
export const MAX_ZOOM = 2.6;
const DRAG_THRESHOLD = 6;

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

/**
 * Drag to pan, pinch or wheel to zoom, for one viewport element. Pointer
 * capture only starts once a drag passes a small threshold, so plain taps
 * still reach the block buttons underneath; a click that ends a drag is
 * swallowed so dragging never selects a block by accident.
 *
 * `bounds` is how far (in unzoomed px) the content may pan from centre.
 */
export function usePanZoom(bounds: { x: number; y: number }, initial: View = { x: 0, y: 0, z: 1 }) {
  const [view, setViewState] = useState<View>(initial);
  const [dragging, setDragging] = useState(false);
  const viewRef = useRef(view);
  const viewportRef = useRef<HTMLDivElement>(null);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const gesture = useRef<{ view: View; mid: { x: number; y: number }; dist: number } | null>(null);
  const moved = useRef(false);

  const setView = useCallback(
    (next: View) => {
      const z = clamp(next.z, MIN_ZOOM, MAX_ZOOM);
      const v = { z, x: clamp(next.x, -bounds.x * z, bounds.x * z), y: clamp(next.y, -bounds.y * z, bounds.y * z) };
      viewRef.current = v;
      setViewState(v);
    },
    [bounds.x, bounds.y],
  );

  /** Zoom by `factor` keeping the point `at` (px from viewport centre) still. */
  const zoomBy = useCallback(
    (factor: number, at = { x: 0, y: 0 }, from = viewRef.current) => {
      const z = clamp(from.z * factor, MIN_ZOOM, MAX_ZOOM);
      const k = z / from.z;
      setView({ z, x: at.x - (at.x - from.x) * k, y: at.y - (at.y - from.y) * k });
    },
    [setView],
  );

  const centreOf = (clientX: number, clientY: number) => {
    const r = viewportRef.current?.getBoundingClientRect();
    return r ? { x: clientX - (r.left + r.width / 2), y: clientY - (r.top + r.height / 2) } : { x: 0, y: 0 };
  };

  const startGesture = () => {
    const pts = [...pointers.current.values()];
    if (pts.length === 0) {
      gesture.current = null;
      return;
    }
    const mid = { x: pts.reduce((s, p) => s + p.x, 0) / pts.length, y: pts.reduce((s, p) => s + p.y, 0) / pts.length };
    const dist = pts.length > 1 ? Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y) : 0;
    gesture.current = { view: viewRef.current, mid, dist };
  };

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.current.size === 1) moved.current = false;
    startGesture();
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!pointers.current.has(e.pointerId)) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const g = gesture.current;
    if (!g) return;
    const pts = [...pointers.current.values()];
    const mid = { x: pts.reduce((s, p) => s + p.x, 0) / pts.length, y: pts.reduce((s, p) => s + p.y, 0) / pts.length };
    const dx = mid.x - g.mid.x;
    const dy = mid.y - g.mid.y;
    if (!moved.current) {
      if (Math.hypot(dx, dy) < DRAG_THRESHOLD && pts.length < 2) return;
      moved.current = true;
      setDragging(true);
      for (const id of pointers.current.keys()) viewportRef.current?.setPointerCapture?.(id);
    }
    if (pts.length >= 2 && g.dist > 0) {
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      const panned = { ...g.view, x: g.view.x + dx, y: g.view.y + dy };
      zoomBy(dist / g.dist, centreOf(mid.x, mid.y), panned);
    } else {
      setView({ ...g.view, x: g.view.x + dx, y: g.view.y + dy });
    }
  };

  const onPointerEnd = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!pointers.current.delete(e.pointerId)) return;
    startGesture();
    if (pointers.current.size === 0) setDragging(false);
  };

  /** Swallow the click that ends a drag. */
  const onClickCapture = (e: ReactMouseEvent) => {
    if (moved.current) {
      e.preventDefault();
      e.stopPropagation();
      moved.current = false;
    }
  };

  // Wheel / trackpad pinch zoom needs a non-passive listener to stop the page scrolling.
  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const r = el.getBoundingClientRect();
      zoomBy(Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0015)), {
        x: e.clientX - (r.left + r.width / 2),
        y: e.clientY - (r.top + r.height / 2),
      });
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [zoomBy]);

  return {
    view,
    dragging,
    setView,
    zoomBy,
    viewportRef,
    handlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp: onPointerEnd,
      onPointerCancel: onPointerEnd,
      onClickCapture,
    },
  };
}
