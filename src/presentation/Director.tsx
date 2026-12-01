import { useEffect } from "react";
import { useNav } from "../nav/NavProvider";
import { useConnectivity } from "../connectivity/ConnectivityProvider";
import type { MapSelection, ScreenTabId } from "../nav/navigation";

/**
 * One thing a demo button does inside the phone, after the scene is set:
 * press a control by its visible text or accessible name, click a CSS selector,
 * or type into a field.
 */
export type Step = { press: string } | { click: string } | { type: [selector: string, text: string] };

/** Where a presentation slide (or one of its demo buttons) puts the live app. */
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
  /** Then do these, one after another, so the audience sees each happen. */
  steps?: Step[];
  /** Changes on every demo-button press, so pressing the same button again replays it. */
  nonce?: number;
}

const SETTLE_MS = 350;
const STEP_MS = 450;

const phone = () => document.querySelector<HTMLElement>(".phone") ?? document.body;

/** The open sheet or dialog if there is one (what a person could actually tap), else the whole phone. */
function scope(): HTMLElement {
  const layers = [...phone().querySelectorAll<HTMLElement>('[role="dialog"], [role="alertdialog"]')];
  return layers[layers.length - 1] ?? phone();
}

/** A control whose name or text is `text`: exact match first, then one that starts with it. */
function findControl(text: string): HTMLElement | null {
  const want = text.trim().toLowerCase();
  const all = [...scope().querySelectorAll<HTMLElement>('button, a, [role="radio"], [role="switch"], label')];
  const name = (el: HTMLElement) => (el.getAttribute("aria-label") ?? el.textContent ?? "").replace(/\s+/g, " ").trim().toLowerCase();
  return all.find((el) => name(el) === want) ?? all.find((el) => name(el).startsWith(want)) ?? null;
}

/** Type like a person would, so React sees each change. */
function typeInto(selector: string, text: string) {
  const field = phone().querySelector<HTMLInputElement | HTMLTextAreaElement>(selector);
  if (!field) return;
  field.focus({ preventScroll: true });
  const proto = field instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
  Object.getOwnPropertyDescriptor(proto, "value")?.set?.call(field, text);
  field.dispatchEvent(new Event("input", { bubbles: true }));
}

function run(step: Step) {
  if ("press" in step) findControl(step.press)?.click();
  else if ("click" in step) phone().querySelector<HTMLElement>(step.click)?.click();
  else typeInto(step.type[0], step.type[1]);
}

/**
 * Lives inside the app and moves it to each slide's scene: a tab, then any
 * overlay or sheet, connectivity, a scroll position, then any steps. The
 * audience can still tap around freely between slides.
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

    const timers: number[] = [];
    timers.push(
      window.setTimeout(() => {
        const main = document.querySelector<HTMLElement>(".app__main");
        const target = scene.scrollTo ? phone().querySelector<HTMLElement>(scene.scrollTo) : null;
        if (main && target) {
          const top = target.getBoundingClientRect().top - main.getBoundingClientRect().top + main.scrollTop - 12;
          main.scrollTo({ top, behavior: "smooth" });
        } else main?.scrollTo({ top: 0 });
      }, SETTLE_MS),
    );
    scene.steps?.forEach((step, i) => {
      timers.push(window.setTimeout(() => run(step), SETTLE_MS + STEP_MS * (i + 1)));
    });
    return () => timers.forEach((t) => window.clearTimeout(t));
    // The scene's JSON is its identity; re-run only when it changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return null;
}
