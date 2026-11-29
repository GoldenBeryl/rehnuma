import { useEffect } from "react";
import { useNav } from "../nav/NavProvider";
import { useConnectivity } from "../connectivity/ConnectivityProvider";
import type { MapSelection, ScreenTabId } from "../nav/navigation";

/** Where a presentation slide puts the live app. */
export interface Scene {
  tab?: ScreenTabId;
  /** Open this question over the tab. */
  question?: string;
  /** Open the Campus Map with this selection. */
  map?: Partial<MapSelection>;
  /** Open the teacher side's answer screen for this question, as this teacher. */
  answer?: { questionId: string; teacherId: string };
  /** Open Notifications over the tab. */
  notifications?: boolean;
  /** Open the Ask sheet. */
  ask?: boolean;
  /** Simulate being offline. */
  offline?: boolean;
  /** Scroll the screen so this element (a CSS selector) is in view. */
  scrollTo?: string;
}

/**
 * Lives inside the app and moves it to each slide's scene: a tab, then any
 * overlay or sheet, connectivity, and a scroll position. The student can still
 * tap around freely between slides.
 */
export function Director({ scene }: { scene: Scene }) {
  const { dispatch } = useNav();
  const { setSimulatedOffline } = useConnectivity();
  const key = JSON.stringify(scene);

  useEffect(() => {
    dispatch({ type: "selectTab", tab: scene.tab ?? "home" });
    if (scene.question) dispatch({ type: "openQuestion", questionId: scene.question });
    if (scene.map) dispatch({ type: "openMap", select: scene.map });
    if (scene.notifications) dispatch({ type: "openNotifications" });
    if (scene.answer) dispatch({ type: "openAnswer", ...scene.answer });
    if (scene.ask) dispatch({ type: "openAsk" });
    setSimulatedOffline(Boolean(scene.offline));

    const t = window.setTimeout(() => {
      const main = document.querySelector<HTMLElement>(".app__main");
      const target = scene.scrollTo ? document.querySelector<HTMLElement>(scene.scrollTo) : null;
      if (main && target) {
        const top = target.getBoundingClientRect().top - main.getBoundingClientRect().top + main.scrollTop - 12;
        main.scrollTo({ top, behavior: "smooth" });
      }
      else main?.scrollTo({ top: 0 });
    }, 350);
    return () => window.clearTimeout(t);
    // The scene's JSON is its identity; re-run only when it changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return null;
}
