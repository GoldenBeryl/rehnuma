import { ClockProvider, systemClock, type Clock } from "./clock/clock";
import { NavProvider } from "./nav/NavProvider";
import { FeedProvider } from "./feed/FeedProvider";
import { PhoneFrame } from "./shell/PhoneFrame";
import { Screens } from "./shell/Screens";
import { BottomNav } from "./shell/BottomNav";
import { Sheets } from "./shell/Sheets";

export interface AppProps {
  /** Where the app reads "now" from. Tests pass a fixed clock. */
  now?: Clock;
}

export function App({ now = systemClock }: AppProps) {
  return (
    <ClockProvider clock={now}>
      <NavProvider>
        <FeedProvider>
          <PhoneFrame>
            <div className="app">
              <Screens />
              <BottomNav />
              <Sheets />
            </div>
          </PhoneFrame>
        </FeedProvider>
      </NavProvider>
    </ClockProvider>
  );
}
