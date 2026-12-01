import type { ComponentType } from "react";
import { useNav } from "../nav/NavProvider";
import { topOverlay, type Overlay, type ScreenTabId } from "../nav/navigation";
import { HomeScreen } from "../screens/home/HomeScreen";
import { DiscoverScreen } from "../screens/discover/DiscoverScreen";
import { QuestionDetailScreen } from "../screens/question/QuestionDetailScreen";
import { MapScreen } from "../screens/map/MapScreen";
import { ProfileScreen } from "../screens/profile/ProfileScreen";
import { JourneyScreen } from "../screens/journey/JourneyScreen";
import { AnswerScreen } from "../screens/answer/AnswerScreen";
import { NotificationsScreen } from "../screens/notifications/NotificationsScreen";
import { MyQuestionsScreen } from "../screens/profile/MyQuestionsScreen";
import { useKeyboardShortcuts, useTabSwipe } from "../shortcuts/useShortcuts";

/** One component per tab. */
export const tabScreens: Record<ScreenTabId, ComponentType> = {
  home: HomeScreen,
  discover: DiscoverScreen,
  journey: JourneyScreen,
  profile: ProfileScreen,
};

/**
 * One component per overlay screen, keyed by `Overlay["screen"]`. The question
 * detail and Campus Map tickets replace these placeholders. Each reads its
 * own params from `useNav()`.
 */
export const overlayScreens: Record<Overlay["screen"], ComponentType> = {
  question: QuestionDetailScreen,
  map: MapScreen,
  answer: AnswerScreen,
  notifications: NotificationsScreen,
  myQuestions: MyQuestionsScreen,
};

/** The visible screen: the top overlay if any, otherwise the current tab. */
export function Screens() {
  const { state } = useNav();
  const overlay = topOverlay(state);
  const Screen = overlay ? overlayScreens[overlay.screen] : tabScreens[state.tab];
  const key = overlay ? `${state.stack.length}-${overlay.screen}` : state.tab;
  useKeyboardShortcuts();
  const swipe = useTabSwipe();
  return (
    <main className="app__main" key={key} {...swipe}>
      <Screen />
    </main>
  );
}
