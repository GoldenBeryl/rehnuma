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
import { IntroProvider } from "./intro/IntroProvider";
import { Intro } from "./intro/Intro";
import { ConnectivityProvider } from "./connectivity/ConnectivityProvider";
import { SettingsProvider } from "./settings/SettingsProvider";
import { Director, type Scene } from "./presentation/Director";
import { OfflineBanner } from "./connectivity/OfflineBanner";
import { NotificationsProvider } from "./notifications/NotificationsProvider";

export interface AppProps {
  /** Where the app reads "now" from. Tests pass a fixed clock. */
  now?: Clock;
  /** Where navigation starts. Tests use it to open a screen directly. */
  nav?: NavState;
  /** Simulated first-load latency for lists, in ms (skeletons show meanwhile). Tests pass 0. */
  latencyMs?: number;
  /** Whether the first-run intro starts open. Omitted: open unless this device has seen it. */
  intro?: boolean;
  /** Presentation mode: keep the app on this slide's scene. */
  scene?: Scene;
}

export function App({ now = systemClock, nav = initialNavState, latencyMs = 500, intro, scene }: AppProps) {
  return (
    <SettingsProvider>
      <ConnectivityProvider>
        <ClockProvider clock={now}>
          <NavProvider initial={nav}>
            <FeedProvider>
             <NotificationsProvider>
              <SessionProvider latencyMs={latencyMs}>
                <IntroProvider initial={intro}>
                  <PhoneFrame>
                    <ToastProvider>
                      <div className="app">
                        <OfflineBanner />
                        <Screens />
                        <BottomNav />
                        <Sheets />
                        <Intro />
                  {scene && <Director scene={scene} />}
                      </div>
                    </ToastProvider>
                  </PhoneFrame>
                </IntroProvider>
              </SessionProvider>
             </NotificationsProvider>
            </FeedProvider>
          </NavProvider>
        </ClockProvider>
      </ConnectivityProvider>
    </SettingsProvider>
  );
}
