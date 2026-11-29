import { Fragment, useCallback, useEffect, useRef, useState } from "react";
import { App } from "../App";
import { slides } from "./slides";
import { SlideTableView, SlideVisual } from "./Visuals";
import "./presentation.css";

const STORE = "rehnuma.slide";

/**
 * The interactive walkthrough: slides on the left, the live app on the right.
 * Each slide moves the app to its scene; the audience can still tap around.
 * ← / → (or the buttons) change slides. A sheet the
 * scene opens may take focus, so keys still work unless you're on a control in the phone.
 */
export function Presentation() {
  const [index, setIndex] = useState(() => {
    const saved = Number(sessionStorage.getItem(STORE));
    return Number.isInteger(saved) && saved >= 0 && saved < slides.length ? saved : 0;
  });
  const titleRef = useRef<HTMLHeadingElement>(null);
  const slide = slides[index];

  const go = useCallback((next: number) => {
    const clamped = Math.max(0, Math.min(slides.length - 1, next));
    setIndex(clamped);
    sessionStorage.setItem(STORE, String(clamped));
  }, []);

  // Keyboard: arrows and Page keys change slides, unless you're inside the phone or typing.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      // Leave keys alone while typing, or while on a control inside the phone (its own arrows, e.g. the mood radios).
      if (t?.closest("input, textarea, select, [contenteditable]")) return;
      if (t?.closest(".phone") && t.closest('button, a, [role="radio"], [role="switch"], [role="slider"], [role="menuitem"]')) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "ArrowRight" || e.key === "PageDown") go(index + 1);
      else if (e.key === "ArrowLeft" || e.key === "PageUp") go(index - 1);
      else if (e.key === "Home") go(0);
      else if (e.key === "End") go(slides.length - 1);
      else return;
      e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [index, go]);

  useEffect(() => titleRef.current?.focus({ preventScroll: true }), [index]);

  return (
    <div className="deck">
      <section className="deck__slide" aria-roledescription="slide" aria-labelledby="slide-title">
        <div className="deck__inner" key={slide.id}>
          <p className="deck__section">{slide.section}</p>
          <h1 id="slide-title" ref={titleRef} tabIndex={-1} className="deck__title">
            {slide.title}
          </h1>
          {slide.bullets.length > 0 && (
          <ul className="deck__bullets">
            {slide.bullets.map((b) => (
              <li key={b}>{b}</li>
            ))}
          </ul>
          )}
          {slide.visual && <SlideVisual kind={slide.visual} />}
          {slide.table && <SlideTableView table={slide.table} />}
        </div>

        <footer className="deck__controls">
          <button type="button" className="deck__nav" onClick={() => go(index - 1)} disabled={index === 0} aria-label="Previous slide">
            ←
          </button>
          <p className="deck__count" aria-live="polite">
            {index + 1} / {slides.length}
          </p>
          <div className="deck__dots" role="group" aria-label="Go to slide">
            {slides.map((s, i) => (
              <Fragment key={s.id}>
                {/* A bar where the demo ends and the design part begins. */}
                {i > 0 && slides[i - 1].part !== s.part && (
                  <span className="deck__split" aria-hidden="true">
                    |
                  </span>
                )}
                <button
                  type="button"
                  className="deck__dot"
                  aria-label={`${i + 1}. ${s.title}`}
                  aria-current={i === index ? "step" : undefined}
                  onClick={() => go(i)}
                />
              </Fragment>
            ))}
          </div>
          <button type="button" className="deck__nav deck__nav--next" onClick={() => go(index + 1)} disabled={index === slides.length - 1} aria-label="Next slide">
            →
          </button>
        </footer>
      </section>

      <div className="deck__live" aria-label="Live app">
        <p className="deck__live-label">Live app · tap around</p>
        <App intro={false} scene={slide.scene} />
      </div>
    </div>
  );
}
