import type { ComponentType } from "react";
import { useNav } from "../nav/NavProvider";
import { topOverlay, type Overlay, type ScreenTabId } from "../nav/navigation";
import { HomeScreen } from "../screens/home/HomeScreen";
import { DiscoverScreen } from "../screens/discover/DiscoverScreen";
import { ComingSoonScreen } from "../screens/ComingSoonScreen";
import { QuestionDetailScreen } from "../screens/question/QuestionDetailScreen";
import { MapScreen } from "../screens/map/MapScreen";

/** One component per tab. */
export const tabScreens: Record<ScreenTabId, ComponentType> = {
  home: HomeScreen,
  discover: DiscoverScreen,
  journey: () => (
    <ComingSoonScreen title="Journey" mascot="spark" mascotAlt="Spark waving hello" blurb="Track your semesters, milestones and wins. Spark is getting it ready." />
  ),
  profile: () => (
    <ComingSoonScreen title="Profile" mascot="buddy" mascotAlt="Buddy smiling, backpack on" blurb="Your details, circles and settings will live here. Buddy is on it." />
  ),
};

/**
 * One component per overlay screen, keyed by `Overlay["screen"]`. The question
 * detail and Campus Map tickets replace these placeholders. Each reads its
 * own params from `useNav()`.
 */
export const overlayScreens: Record<Overlay["screen"], ComponentType> = {
  question: QuestionDetailScreen,
  map: MapScreen,
};

/** The visible screen: the top overlay if any, otherwise the current tab. */
export function Screens() {
  const { state } = useNav();
  const overlay = topOverlay(state);
  const Screen = overlay ? overlayScreens[overlay.screen] : tabScreens[state.tab];
  const key = overlay ? `${state.stack.length}-${overlay.screen}` : state.tab;
  return (
    <main className="app__main" key={key}>
      <Screen />
    </main>
  );
}
