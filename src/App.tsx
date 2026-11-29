import { ClockProvider, systemClock, type Clock } from "./clock/clock";
import { NavProvider } from "./nav/NavProvider";
import { FeedProvider } from "./feed/FeedProvider";
import { SessionProvider } from "./session/SessionProvider";
import { initialNavState, type NavState } from "./nav/navigation";
import { PhoneFrame } from "./shell/PhoneFrame";
import { Screens } from "./shell/Screens";
import { BottomNav } from "./shell/BottomNav";
import { Sheets } from "./shell/Sheets";
import { ToastProvider } from "./toast/ToastProvider";

export interface AppProps {
  /** Where the app reads "now" from. Tests pass a fixed clock. */
  now?: Clock;
  /** Where navigation starts. Tests use it to open a screen directly. */
  nav?: NavState;
  /** Simulated first-load latency for lists, in ms (skeletons show meanwhile). Tests pass 0. */
  latencyMs?: number;
}

export function App({
  now = systemClock,
  nav = initialNavState,
  latencyMs = 500,
}: AppProps) {
  return (
    <ClockProvider clock={now}>
      <NavProvider initial={nav}>
        <FeedProvider>
          <SessionProvider latencyMs={latencyMs}>
            <PhoneFrame>
              <ToastProvider>
                <div className="app">
                  <Screens />
                  <BottomNav />
                  <Sheets />
                </div>
              </ToastProvider>
            </PhoneFrame>
          </SessionProvider>
        </FeedProvider>
      </NavProvider>
    </ClockProvider>
  );
}
