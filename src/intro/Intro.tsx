import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import { createPortal } from "react-dom";
import { Mascot } from "../components/Mascot";
import { levels } from "../data";
import { useIntro } from "./IntroProvider";
import "./intro.css";

const SLIDES = [
  {
    title: "Salam! This is Rehnuma",
    body: "Ask anything about uni life. Real, verified teachers answer, and nobody judges a question.",
  },
  {
    title: "Four circles, four kinds of help",
    body: "Pick who should answer. Not sure? The Ask sheet can help you choose.",
  },
  {
    title: "Ask your way",
    body: "Post anonymously if you like: teachers see the question, not your name. Lost on campus? Find any room on the map.",
  },
] as const;

/**
 * First-run intro, three short screens over the app. Skip any time (Skip or
 * Escape); Next and Back move through it; the last one ends with "Let's go".
 */
export function Intro() {
  const { open, finish } = useIntro();
  const [index, setIndex] = useState(0);
  const titleId = useId();
  const nextRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  // The phone's screen (.app) only exists once the app has mounted. Portalling before
  // then fell back to <body>, so on first visit the intro covered the whole website.
  const [host, setHost] = useState<Element | null>(null);
  useLayoutEffect(() => setHost(document.querySelector(".app")), []);

  useEffect(() => {
    if (open && host) {
      setIndex(0);
      nextRef.current?.focus({ preventScroll: true });
    }
  }, [open, host]);
  useEffect(() => nextRef.current?.focus({ preventScroll: true }), [index]);

  if (!open || !host) return null;
  const slide = SLIDES[index];
  const last = index === SLIDES.length - 1;

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "Escape") {
      e.stopPropagation();
      finish();
      return;
    }
    // Keep Tab inside the intro while it's open.
    if (e.key !== "Tab" || !panelRef.current) return;
    const items = [...panelRef.current.querySelectorAll<HTMLElement>("button:not([disabled])")];
    const first = items[0];
    const last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  return createPortal(
    <div ref={panelRef} className="intro" role="dialog" aria-modal="true" aria-labelledby={titleId} onKeyDown={onKeyDown}>
      <div className="intro__top">
        <span className="intro__count">
          {index + 1} of {SLIDES.length}
        </span>
        <button type="button" className="intro__skip" onClick={finish}>
          Skip
        </button>
      </div>

      <div className="intro__art" aria-hidden="true" key={index}>
        {index === 0 && (
          <span className="intro__crowd">
            {levels.map((l, i) => (
              <Mascot key={l.id} name={l.mascot} size={i === 1 || i === 2 ? 86 : 70} label="" squashOnTap={false} />
            ))}
          </span>
        )}
        {index === 1 && (
          <ul className="intro__levels">
            {levels.map((l) => (
              <li key={l.id}>
                <Mascot name={l.mascot} size={44} label="" bob={false} squashOnTap={false} />
                <span>
                  <strong>{l.name}</strong>
                  {l.blurb}
                </span>
              </li>
            ))}
          </ul>
        )}
        {index === 2 && (
          <span className="intro__crowd">
            <Mascot name="buddy" size={96} label="" squashOnTap={false} expression="wave" />
          </span>
        )}
      </div>

      <div className="intro__text">
        <h2 id={titleId} className="intro__title">
          {slide.title}
        </h2>
        <p className="intro__body">{slide.body}</p>
        {index === 1 && (
          <p className="visually-hidden">
            {levels.map((l) => `${l.name}: ${l.blurb}.`).join(" ")}
          </p>
        )}
      </div>

      <div className="intro__dots" aria-hidden="true">
        {SLIDES.map((s, i) => (
          <span key={s.title} data-on={i === index || undefined} />
        ))}
      </div>

      <div className="intro__actions">
        {index > 0 ? (
          <button type="button" className="pill-button" onClick={() => setIndex(index - 1)}>
            Back
          </button>
        ) : (
          <span />
        )}
        <button
          ref={nextRef}
          type="button"
          className="pill-button pill-button--primary"
          onClick={() => (last ? finish() : setIndex(index + 1))}
        >
          {last ? "Let's go" : "Next"}
        </button>
      </div>
    </div>,
    host,
  );
}
