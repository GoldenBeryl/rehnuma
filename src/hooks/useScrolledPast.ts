import { useEffect, useState, type RefObject } from "react";

/**
 * True once `ref`'s element has scrolled out of view at the top of the screen's
 * scroll area (`.app__main`). Drives the compact titles that replace large ones.
 * Always false where IntersectionObserver isn't available (tests).
 */
export function useScrolledPast(ref: RefObject<HTMLElement | null>): boolean {
  const [past, setPast] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const root = el.closest(".app__main");
    const io = new IntersectionObserver(
      ([entry]) => setPast(!entry.isIntersecting && entry.boundingClientRect.top < (entry.rootBounds?.top ?? 0) + 1),
      { root, threshold: 0, rootMargin: "-48px 0px 0px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref]);
  return past;
}

/** True once the screen's scroll area (`.app__main` around `ref`) has scrolled at all. */
export function useHasScrolled(ref: RefObject<HTMLElement | null>): boolean {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const scroller = ref.current?.closest<HTMLElement>(".app__main");
    if (!scroller) return;
    const onScroll = () => setScrolled(scroller.scrollTop > 2);
    onScroll();
    scroller.addEventListener("scroll", onScroll, { passive: true });
    return () => scroller.removeEventListener("scroll", onScroll);
  }, [ref]);
  return scrolled;
}
