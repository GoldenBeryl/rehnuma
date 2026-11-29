import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

interface Connectivity {
  /** Online as far as the app is concerned: the device is online and the demo isn't simulating offline. */
  online: boolean;
  /** Prototype only: pretend the connection dropped (the status bar's Wi-Fi icon toggles it). */
  simulatedOffline: boolean;
  toggleSimulatedOffline(): void;
  /** Set the simulated state directly (the presentation's scenes use it). */
  setSimulatedOffline(offline: boolean): void;
}

const ConnectivityContext = createContext<Connectivity | null>(null);

export function ConnectivityProvider({ children }: { children: ReactNode }) {
  const [deviceOnline, setDeviceOnline] = useState(() => (typeof navigator === "undefined" ? true : navigator.onLine !== false));
  const [simulatedOffline, setSimulatedOffline] = useState(false);

  useEffect(() => {
    const up = () => setDeviceOnline(true);
    const down = () => setDeviceOnline(false);
    window.addEventListener("online", up);
    window.addEventListener("offline", down);
    return () => {
      window.removeEventListener("online", up);
      window.removeEventListener("offline", down);
    };
  }, []);

  const toggleSimulatedOffline = useCallback(() => setSimulatedOffline((s) => !s), []);
  const value = useMemo(
    () => ({ online: deviceOnline && !simulatedOffline, simulatedOffline, toggleSimulatedOffline, setSimulatedOffline }),
    [deviceOnline, simulatedOffline, toggleSimulatedOffline],
  );
  return <ConnectivityContext.Provider value={value}>{children}</ConnectivityContext.Provider>;
}

export function useConnectivity(): Connectivity {
  const ctx = useContext(ConnectivityContext);
  if (!ctx) throw new Error("useConnectivity must be used inside <ConnectivityProvider>");
  return ctx;
}
