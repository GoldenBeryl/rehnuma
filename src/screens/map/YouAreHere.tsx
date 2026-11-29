import { useRef, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { CAMPUS_SIZE, clampToCampus, type Point } from "../../campus/geometry";
import { PX_PER_UNIT, TILT_DEG } from "./CampusMap";

export interface YouAreHereProps {
  at: Point;
  /** Spoken name of where the dot is, e.g. "Gate 5", or null once it has moved. */
  placeName: string | null;
  /** Where the arrow points, with the bearing (degrees from north) and distance in map units. */
  toward: { bearing: number; units: number } | null;
  /** Live device heading in degrees from north, or null when north-up. */
  heading: number | null;
  onMove: (p: Point) => void;
}

/** Arrow keys move the dot this many metres; with Shift, the larger step. */
const STEP = 5;
const BIG_STEP = 20;

/**
 * The pulsing "you are here" dot, drawn on the tilted campus plane. Drag it
 * (it doesn't pan the map) or focus it and use the arrow keys to say where
 * you are. When a place is selected, a dashed route and an arrow point to it.
 */
export function YouAreHere({ at, placeName, toward, heading, onMove }: YouAreHereProps) {
  const drag = useRef<{ id: number; x: number; y: number; from: Point; scale: { x: number; y: number } } | null>(null);

  /** Map units per screen px, measured from the drawn ground (falls back to the unzoomed scale). */
  const measureScale = (el: HTMLElement) => {
    const ground = el.closest(".campus-plane")?.querySelector(".campus-plane__ground")?.getBoundingClientRect();
    if (ground && ground.width > 0 && ground.height > 0)
      return { x: CAMPUS_SIZE.width / ground.width, y: CAMPUS_SIZE.height / ground.height };
    const lean = Math.cos((TILT_DEG * Math.PI) / 180);
    return { x: 1 / PX_PER_UNIT, y: 1 / (PX_PER_UNIT * lean) };
  };

  const onPointerDown = (e: PointerEvent<HTMLButtonElement>) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    e.stopPropagation(); // dragging the dot never pans the map
    e.currentTarget.setPointerCapture?.(e.pointerId);
    drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY, from: at, scale: measureScale(e.currentTarget) };
  };

  const onPointerMove = (e: PointerEvent<HTMLButtonElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    e.stopPropagation();
    onMove(clampToCampus({ x: d.from.x + (e.clientX - d.x) * d.scale.x, y: d.from.y + (e.clientY - d.y) * d.scale.y }));
  };

  const onPointerEnd = (e: PointerEvent<HTMLButtonElement>) => {
    if (drag.current?.id !== e.pointerId) return;
    e.stopPropagation();
    drag.current = null;
  };

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    const step = e.shiftKey ? BIG_STEP : STEP;
    const delta = { ArrowUp: [0, -step], ArrowDown: [0, step], ArrowLeft: [-step, 0], ArrowRight: [step, 0] }[e.key];
    if (!delta) return;
    e.preventDefault();
    onMove(clampToCampus({ x: at.x + delta[0], y: at.y + delta[1] }));
  };

  return (
    <div className="you-are-here" style={{ left: at.x * PX_PER_UNIT, top: at.y * PX_PER_UNIT }}>
      {toward && (
        <>
          <span
            className="you-are-here__route"
            style={{ height: toward.units * PX_PER_UNIT, transform: `rotate(${toward.bearing + 180}deg)` } as CSSProperties}
            aria-hidden="true"
          />
          <span className="you-are-here__arrow" style={{ transform: `rotate(${toward.bearing}deg) translateY(-19px)` }} aria-hidden="true">
            <svg width="22" height="22" viewBox="0 0 22 22">
              <path d="M11 1.5 17 11h-3.6v.5h-4.8V11H5z" />
            </svg>
          </span>
        </>
      )}
      {heading !== null && <span className="you-are-here__facing" style={{ transform: `rotate(${heading}deg)` }} aria-hidden="true" />}
      <span className="you-are-here__pulse" aria-hidden="true" />
      <button
        type="button"
        className="you-are-here__dot"
        aria-label={placeName ? `You are here, at ${placeName}` : "You are here"}
        aria-description="Drag, or use the arrow keys, to set where you are"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
        onKeyDown={onKeyDown}
      />
      <span className="you-are-here__stem" aria-hidden="true" />
      <span className="you-are-here__tag" aria-hidden="true">
        You
      </span>
    </div>
  );
}
