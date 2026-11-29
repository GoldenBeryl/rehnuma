import { useContext, useEffect, useState } from "react";
import { SettingsContext } from "../settings/SettingsProvider";

const QUERY = "(prefers-reduced-motion: reduce)";

/** True when the device asks for reduced motion, or the app's own Reduce motion setting is on; follows changes live. */
export function usePrefersReducedMotion(): boolean {
  const appSetting = useContext(SettingsContext)?.settings.reduceMotion ?? false;
  const [reduced, setReduced] = useState(() => window.matchMedia?.(QUERY).matches ?? false);
  useEffect(() => {
    const mq = window.matchMedia?.(QUERY);
    if (!mq) return;
    const onChange = () => setReduced(mq.matches);
    onChange();
    mq.addEventListener?.("change", onChange);
    return () => mq.removeEventListener?.("change", onChange);
  }, []);
  return reduced || appSetting;
}
