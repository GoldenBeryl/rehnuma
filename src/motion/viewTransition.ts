import { flushSync } from "react-dom";
import { appReducesMotion } from "../settings/SettingsProvider";

/**
 * Shared-element moves between a question card and the question screen, using
 * the View Transitions API. The card grows into the violet hero (`q-shell`) and
 * its title travels with it (`q-title`); Back runs it in reverse. Browsers
 * without the API, and reduced motion, just switch screens.
 */

type StartViewTransition = (update: () => void) => { finished: Promise<void> };

/** The question whose card should take the names on the way back. */
let returningTo: string | null = null;
export const isReturningTo = (questionId: string) => returningTo === questionId;

function starter(): StartViewTransition | null {
  if (typeof document === "undefined") return null;
  const start = (document as Document & { startViewTransition?: StartViewTransition }).startViewTransition;
  if (!start) return null;
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches || appReducesMotion()) return null;
  return start.bind(document);
}

/** Give an element a transition name for the next move; cleared when it ends. */
export function nameForTransition(el: HTMLElement, name: string) {
  el.style.viewTransitionName = name;
  el.dataset.vt = "";
}

function clearNames() {
  document.querySelectorAll<HTMLElement>("[data-vt]").forEach((el) => {
    el.style.viewTransitionName = "";
    delete el.dataset.vt;
  });
}

function run(update: () => void, after?: () => void) {
  const start = starter();
  if (!start) {
    update();
    return;
  }
  const t = start(() => flushSync(update));
  t.finished.finally(() => {
    after?.();
    clearNames();
  });
}

/** Open a question from its card: the card becomes the question screen's hero. */
export function openFromCard(card: HTMLElement, update: () => void) {
  if (starter()) {
    clearNames();
    nameForTransition(card, "q-shell");
    const title = card.querySelector<HTMLElement>("[data-vt-title]");
    if (title) nameForTransition(title, "q-title");
  }
  run(update);
}

/** Go back from a question: its card (if the screen behind has one) takes the hero's place. */
export function backToCard(questionId: string | null, update: () => void) {
  returningTo = questionId;
  run(update, () => (returningTo = null));
  // Without the API nothing will clear it.
  if (!starter()) returningTo = null;
}
