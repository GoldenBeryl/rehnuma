import type { CompassPoint } from "../../campus/geometry";
import type { HeadingStatus } from "./useDeviceHeading";

export interface CompassProps {
  /** Live heading in degrees from north, or null for north-up. */
  heading: number | null;
  /** The selected place's bearing from you, or null when nothing is selected. */
  target: { bearing: number; label: CompassPoint; name: string } | null;
  status: HeadingStatus;
  onEnable: () => void;
}

const NOTES: Partial<Record<HeadingStatus, string>> = {
  asking: "Starting compass…",
  denied: "Compass not allowed · north-up",
  unavailable: "No compass here · north-up",
};

/** Spoken form of the arrow: how far to turn from the way the phone faces, to the nearest 5°. */
function turnWords(degrees: number): string {
  const d = ((((degrees + 180) % 360) + 360) % 360) - 180; // -180..180, negative is left
  const size = Math.round(Math.abs(d) / 5) * 5;
  if (size <= 10) return "straight ahead";
  if (size >= 170) return "turn around";
  return `turn about ${size}° to your ${d < 0 ? "left" : "right"}`;
}

/**
 * The corner compass. With nothing selected it shows north; with a place
 * selected it shows an arrow to it. With the device compass live, both turn
 * with the phone, so the arrow points the way to walk.
 */
export function Compass({ heading, target, status, onEnable }: CompassProps) {
  const turn = heading ?? 0;
  const live = heading !== null;
  const label = target
    ? live
      ? `Compass: ${target.name} is ${target.label} of you; ${turnWords(target.bearing - turn)}`
      : `Compass: north is up; ${target.name} is ${target.label} of you`
    : live
      ? "Compass: the needle points north"
      : "Compass: north is up";

  return (
    <div className="map-compass">
      <div className="map-compass__dial" role="img" aria-label={label} data-live={live || undefined}>
        <span className="map-compass__rose" style={{ transform: `rotate(${-turn}deg)` }} aria-hidden="true">
          <span className="map-compass__n">N</span>
          {!target && <span className="map-compass__needle" />}
        </span>
        {target && (
          <span className="map-compass__target" style={{ transform: `rotate(${target.bearing - turn}deg)` }} aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 20 20">
              <path d="M10 2 15.5 16 10 13 4.5 16z" />
            </svg>
          </span>
        )}
      </div>
      {status === "idle" && (
        <button type="button" className="map-compass__enable" onClick={onEnable}>
          Enable compass
        </button>
      )}
      {NOTES[status] && (
        <p className="map-compass__note" role="note">
          {NOTES[status]}
        </p>
      )}
    </div>
  );
}
