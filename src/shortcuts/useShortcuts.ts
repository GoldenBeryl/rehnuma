import { useEffect, useRef, type PointerEvent } from "react";
import { flushSync } from "react-dom";
import { useNav } from "../nav/NavProvider";
import type { ScreenTabId } from "../nav/navigation";

/** Tabs in bottom-bar order, without Ask (a sheet, not a screen). */
const TAB_ORDER: readonly ScreenTabId[] = ["home", "discover", "journey", "profile"];

/** Places where a sideways drag already means something: carousels, chip rows, the map, text. */
const OWNS_SIDEWAYS = "input, textarea, [contenteditable], .featured, .chip-row, .ask__topic-row, .campus-map, .map, [data-swipe-own]";

const typing = (el: Element | null) => !!el?.closest("input, textarea, select, [contenteditable]");

/**
 * Accelerators for people who use Rehnuma every day, invisible to a first-timer:
 * on a keyboard, N opens Ask and / jumps to Discover's search; on a phone, a sideways
 * swipe on a tab screen moves to the neighbouring tab. Listed under Profile → Help.
 */
export function useKeyboardShortcuts() {
  const { state, dispatch } = useNav();
  const latest = useRef(state);
  latest.current = state;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
      if (typing(document.activeElement)) return;
      const s = latest.current;
      if (s.askOpen || document.querySelector('[aria-modal="true"], [role="alertdialog"]')) return;
      if (e.key === "n" || e.key === "N") {
        e.preventDefault();
        dispatch({ type: "openAsk" });
      } else if (e.key === "/") {
        e.preventDefault();
        flushSync(() => dispatch({ type: "selectTab", tab: "discover" }));
        document.querySelector<HTMLInputElement>(".discover-search__input")?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [dispatch]);
}

/** Pointer handlers for a tab screen: a clear sideways swipe moves to the next or previous tab. */
export function useTabSwipe() {
  const { state, dispatch } = useNav();
  const start = useRef<{ x: number; y: number; id: number } | null>(null);
  const onTab = state.stack.length === 0 && !state.askOpen;

  const onPointerDown = (e: PointerEvent) => {
    if (!onTab || e.pointerType === "mouse") return;
    if ((e.target as Element).closest(OWNS_SIDEWAYS)) return;
    start.current = { x: e.clientX, y: e.clientY, id: e.pointerId };
  };
  const onPointerUp = (e: PointerEvent) => {
    const from = start.current;
    start.current = null;
    if (!from || from.id !== e.pointerId) return;
    const dx = e.clientX - from.x;
    const dy = e.clientY - from.y;
    // Long, and clearly more sideways than down: scrolling never changes tab.
    if (Math.abs(dx) < 70 || Math.abs(dx) < Math.abs(dy) * 2) return;
    const i = TAB_ORDER.indexOf(state.tab);
    const next = TAB_ORDER[i + (dx < 0 ? 1 : -1)];
    if (next) dispatch({ type: "selectTab", tab: next });
  };
  return { onPointerDown, onPointerUp, onPointerCancel: () => (start.current = null) };
}
