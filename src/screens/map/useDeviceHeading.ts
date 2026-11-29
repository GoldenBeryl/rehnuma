import { useCallback, useEffect, useRef, useState } from "react";

/**
 * - `unsupported`: no DeviceOrientation here (most desktops); the map is north-up and no button shows.
 * - `idle`: supported, waiting for the student to tap "Enable compass".
 * - `asking`: waiting on the iOS permission prompt or the first reading.
 * - `live`: `heading` follows the device.
 * - `denied` / `unavailable`: permission refused, or no compass reading came; north-up.
 */
export type HeadingStatus = "unsupported" | "idle" | "asking" | "live" | "denied" | "unavailable";

/** How long to wait for a first compass reading before giving up. */
const FIRST_READING_MS = 3000;

interface OrientationEventWithCompass extends DeviceOrientationEvent {
  /** iOS Safari: degrees clockwise from magnetic north. */
  webkitCompassHeading?: number;
}

type OrientationCtor = typeof DeviceOrientationEvent & { requestPermission?: () => Promise<"granted" | "denied"> };

const orientationCtor = (): OrientationCtor | undefined =>
  typeof window !== "undefined" && typeof window.DeviceOrientationEvent === "function"
    ? (window.DeviceOrientationEvent as OrientationCtor)
    : undefined;

/** Degrees clockwise from north, or null if this event can't tell. */
export function headingFrom(e: OrientationEventWithCompass): number | null {
  if (typeof e.webkitCompassHeading === "number" && !Number.isNaN(e.webkitCompassHeading)) return e.webkitCompassHeading;
  if (e.absolute && typeof e.alpha === "number") return (360 - e.alpha) % 360;
  return null;
}

/** Is this likely a phone that has a compass worth offering? */
function offerCompass(ctor: OrientationCtor | undefined): boolean {
  if (!ctor) return false;
  if (typeof ctor.requestPermission === "function") return true; // iOS 13+
  return window.matchMedia?.("(pointer: coarse)").matches ?? false;
}

/**
 * The device's compass heading, if the student turns it on. The iOS
 * permission request only ever happens inside `enable()` (a tap). Never
 * throws: anything that goes wrong leaves the map north-up.
 */
export function useDeviceHeading() {
  const [status, setStatus] = useState<HeadingStatus>(() => (offerCompass(orientationCtor()) ? "idle" : "unsupported"));
  const [heading, setHeading] = useState<number | null>(null);
  const stop = useRef<(() => void) | null>(null);

  useEffect(() => () => stop.current?.(), []);

  const listen = useCallback(() => {
    const type = "ondeviceorientationabsolute" in window ? "deviceorientationabsolute" : "deviceorientation";
    const timer = window.setTimeout(() => {
      stop.current?.();
      setStatus("unavailable");
    }, FIRST_READING_MS);
    const onOrientation = (e: Event) => {
      const h = headingFrom(e as OrientationEventWithCompass);
      if (h === null) return;
      window.clearTimeout(timer);
      setHeading(h);
      setStatus("live");
    };
    window.addEventListener(type, onOrientation);
    stop.current = () => {
      window.clearTimeout(timer);
      window.removeEventListener(type, onOrientation);
      setHeading(null);
    };
  }, []);

  const enable = useCallback(async () => {
    const ctor = orientationCtor();
    if (!ctor) return setStatus("unsupported");
    setStatus("asking");
    try {
      if (typeof ctor.requestPermission === "function" && (await ctor.requestPermission()) !== "granted") return setStatus("denied");
      listen();
    } catch {
      setStatus("denied");
    }
  }, [listen]);

  return { status, heading: status === "live" ? heading : null, enable };
}
