import { Fragment, useCallback, useEffect, useRef, useState } from "react";
import { App } from "../App";
import { slides } from "./slides";
import { SlideTableView, SlideVisual } from "./Visuals";
import { Specimens } from "./specimens/Specimens";
import type { Scene } from "./Director";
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
  // What the phone is showing: the slide's own scene, or the last demo button pressed.
  // The nonce makes pressing the same button again replay it.
  const [run, setRun] = useState<{ slideId: string; scene: Scene; nonce: number; label: string | null }>({
    slideId: slide.id,
    scene: slide.scene,
    nonce: 0,
    label: null,
  });
  const current = run.slideId === slide.id ? run : { slideId: slide.id, scene: slide.scene, nonce: 0, label: null };
  // Slides with elements show them by default; the phone is one tap away.
  const [phoneOnElements, setPhoneOnElements] = useState(false);
  const showElements = Boolean(slide.elements?.length) && !phoneOnElements;

  const go = useCallback((next: number) => {
    const clamped = Math.max(0, Math.min(slides.length - 1, next));
    setIndex(clamped);
    setPhoneOnElements(false);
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
          {slide.lead && <p className="deck__lead">{slide.lead}</p>}
          {slide.bullets.length > 0 && (
          <ul className="deck__bullets">
            {slide.bullets.map((b) => (
              <li key={b}>{b}</li>
            ))}
          </ul>
          )}
          {slide.points && (
            <dl className="deck__points">
              {slide.points.map((p) => (
                <div key={p.term} className="deck__point">
                  <dt>{p.term}</dt>
                  <dd>{p.text}</dd>
                </div>
              ))}
            </dl>
          )}
          {slide.visual && <SlideVisual kind={slide.visual} />}
          {slide.table && <SlideTableView table={slide.table} />}
          {slide.actions && (
            <div className="deck__actions" role="group" aria-label="Show in the app">
              <span className="deck__actions-label">Show me</span>
              {slide.actions.map((a) => (
                <button
                  key={a.label}
                  type="button"
                  className="deck__action"
                  aria-pressed={current.label === a.label}
                  onClick={() => {
                    setPhoneOnElements(true);
                    setRun((r) => ({ slideId: slide.id, scene: a.scene, nonce: r.nonce + 1, label: a.label }));
                  }}
                >
                  {a.label}
                </button>
              ))}
            </div>
          )}
          {slide.sources && (
            <p className="deck__sources">
              <span>Sources</span> {slide.sources.join(" · ")}
            </p>
          )}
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

      <div className="deck__live" data-showing={showElements ? "elements" : "phone"}>
        {slide.elements?.length ? (
          <div className="deck__switch" role="group" aria-label="Right side shows">
            <button type="button" aria-pressed={showElements} onClick={() => setPhoneOnElements(false)}>
              Elements
            </button>
            <button type="button" aria-pressed={!showElements} onClick={() => setPhoneOnElements(true)}>
              Live app
            </button>
          </div>
        ) : (
          <p className="deck__live-label">Live app · tap around</p>
        )}
        {showElements && <Specimens key={slide.id} ids={slide.elements!} />}
        {/* The app stays mounted under the elements, so its state carries through the talk. */}
        <div className="deck__phone" hidden={showElements} aria-label="Live app">
          <App intro={false} scene={{ ...current.scene, nonce: current.nonce }} />
        </div>
      </div>
    </div>
  );
}
