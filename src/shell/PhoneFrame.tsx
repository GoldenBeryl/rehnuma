import type { ReactNode } from "react";
import { formatStatusTime, useNow } from "../clock/clock";
import { useConnectivity } from "../connectivity/ConnectivityProvider";
import "./phone-frame.css";
import "../connectivity/offline.css";

/**
 * The iPhone cut-out shown on desktop widths. At phone width the CSS drops the
 * bezel, island and fake status bar so the app fills the real screen.
 */
export function PhoneFrame({ children }: { children: ReactNode }) {
  return (
    <div className="stage">
      <div className="phone">
        <div className="phone__screen">
          <StatusBar />
          <div className="phone__island" aria-hidden="true" />
          <div className="phone__content">{children}</div>
          <div className="phone__home-indicator" aria-hidden="true" />
        </div>
      </div>
    </div>
  );
}

function StatusBar() {
  const now = useNow();
  const { simulatedOffline, toggleSimulatedOffline } = useConnectivity();
  return (
    <div className="status-bar" role="presentation">
      <span className="status-bar__time">{formatStatusTime(now)}</span>
      <span className="status-bar__icons">
        <svg width="18" height="12" viewBox="0 0 18 12" aria-hidden="true">
          <rect x="0" y="8" width="3" height="4" rx="1" />
          <rect x="5" y="5.5" width="3" height="6.5" rx="1" />
          <rect x="10" y="3" width="3" height="9" rx="1" />
          <rect x="15" y="0" width="3" height="12" rx="1" />
        </svg>
        <button
          type="button"
          className="status-bar__wifi"
          aria-pressed={simulatedOffline}
          aria-label="Prototype: simulate being offline"
          title={simulatedOffline ? "Tap to come back online" : "Tap to simulate going offline"}
          onClick={toggleSimulatedOffline}
        >
          <svg width="16" height="12" viewBox="0 0 16 12" aria-hidden="true">
          <path d="M8 2.2c2.3 0 4.4.9 6 2.4l1.2-1.3A10.3 10.3 0 0 0 8 .4C5.2.4 2.7 1.5.8 3.3L2 4.6a8.5 8.5 0 0 1 6-2.4Z" />
          <path d="M8 5.6c1.4 0 2.6.5 3.6 1.4l1.2-1.3A7 7 0 0 0 8 3.8a7 7 0 0 0-4.8 1.9L4.4 7c1-.9 2.2-1.4 3.6-1.4Z" />
          <path d="M8 9a1.6 1.6 0 0 1 1.2.5L8 11.8 6.8 9.5A1.6 1.6 0 0 1 8 9Z" />
        </svg>
        </button>
        <svg width="27" height="13" viewBox="0 0 27 13" aria-hidden="true">
          <rect
            x="0.5"
            y="0.5"
            width="23"
            height="12"
            rx="3.5"
            fill="none"
            stroke="currentColor"
            opacity="0.4"
          />
          <rect x="2" y="2" width="18" height="9" rx="2" />
          <rect
            x="24.5"
            y="4.5"
            width="1.5"
            height="4"
            rx="0.75"
            opacity="0.4"
          />
        </svg>
      </span>
    </div>
  );
}
