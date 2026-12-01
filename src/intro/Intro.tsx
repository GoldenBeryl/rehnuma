import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import { createPortal } from "react-dom";
import { Mascot } from "../components/Mascot";
import { levels } from "../data";
import { useIntro } from "./IntroProvider";
import "./intro.css";

const stroke = { fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round" } as const;

/** Small line icons for the highlight rows, drawn like the tab bar's. */
const ICONS = {
  anonymous: (
    <>
      <path {...stroke} d="M4 13h16M6 13l1.5-6.5h9L18 13" />
      <circle {...stroke} cx="8" cy="17" r="2.5" />
      <circle {...stroke} cx="16" cy="17" r="2.5" />
      <path {...stroke} d="M10.5 17h3" />
    </>
  ),
  mic: (
    <>
      <rect {...stroke} x="9" y="3.5" width="6" height="11" rx="3" />
      <path {...stroke} d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v2.5" />
    </>
  ),
  tracker: (
    <>
      <circle {...stroke} cx="5" cy="12" r="1.8" />
      <circle {...stroke} cx="12" cy="12" r="1.8" />
      <circle {...stroke} cx="19" cy="12" r="1.8" />
      <path {...stroke} d="M6.8 12h3.4M13.8 12h3.4" />
    </>
  ),
  undo: <path {...stroke} d="M9 7 4.5 11.5 9 16M4.5 11.5H15a4.5 4.5 0 0 1 0 9h-2" />,
  search: (
    <>
      <circle {...stroke} cx="11" cy="11" r="6" />
      <path {...stroke} d="m15.5 15.5 4 4" />
    </>
  ),
  map: (
    <>
      <path {...stroke} d="M12 20.5s-6-5.2-6-10a6 6 0 0 1 12 0c0 4.8-6 10-6 10Z" />
      <circle {...stroke} cx="12" cy="10.5" r="2.2" />
    </>
  ),
  access: (
    <>
      <circle {...stroke} cx="12" cy="4.5" r="1.6" />
      <path {...stroke} d="M5.5 8.5h13M12 8.5v5l-3 6.5M12 13.5l3 6.5" />
    </>
  ),
  bell: <path {...stroke} d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 1.5h-15L6 16.5ZM10 20.5h4" />,
  sun: (
    <>
      <circle {...stroke} cx="12" cy="12" r="3.8" />
      <path {...stroke} d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4" />
    </>
  ),
  clock: (
    <>
      <circle {...stroke} cx="12" cy="12" r="8.5" />
      <path {...stroke} d="M12 7.5V12l3 2" />
    </>
  ),
  text: <path {...stroke} d="M4 18 8.5 6l4.5 12M5.7 14h5.6M14.5 18l3-8 3 8M15.6 15.5h3.8" />,
  offline: (
    <>
      <path {...stroke} d="M3 9.5a13 13 0 0 1 18 0M6 13a8.5 8.5 0 0 1 12 0M9.2 16.3a4 4 0 0 1 5.6 0" />
      <path {...stroke} d="M3.5 3.5l17 17" />
    </>
  ),
} as const;

type Highlight = { icon: keyof typeof ICONS; label: string; detail: string };

const SLIDES: readonly { title: string; body: string; highlights?: readonly Highlight[] }[] = [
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
    body: "Tap Ask in the middle of the tab bar.",
    highlights: [
      { icon: "anonymous", label: "Anonymous", detail: "teachers see the question, not your name" },
      { icon: "mic", label: "Type or speak", detail: "voice typing you can edit before posting" },
      { icon: "tracker", label: "See it move", detail: "Sent, Seen, Writing, Answered" },
      { icon: "undo", label: "Undo", detail: "take back a post or edit it later" },
    ],
  },
  {
    title: "Find anything",
    body: "Discover holds the questions, the teachers and the campus.",
    highlights: [
      { icon: "search", label: "Search your way", detail: "English or Roman Urdu: 'canteen kahan'" },
      { icon: "map", label: "Campus map", detail: "any room, block and floor, with you-are-here" },
      { icon: "access", label: "Getting around", detail: "lifts, ramps and quiet rooms, block by block" },
      { icon: "bell", label: "Notifications", detail: "answers and replies, all in one place" },
    ],
  },
  {
    title: "Made for your day",
    body: "Home and Profile shape the app around you.",
    highlights: [
      { icon: "sun", label: "How's today?", detail: "pick a mood, Home follows it" },
      { icon: "clock", label: "Up next", detail: "your next class and its room" },
      { icon: "text", label: "Your settings", detail: "larger text, reduce motion, focus mode" },
      { icon: "offline", label: "Works offline", detail: "questions wait and post when you're back" },
    ],
  },
];

/**
 * First-run intro, five short screens over the app: who answers, then quick icon
 * highlights of asking, finding and the day. Skip any time (Skip or Escape); Next
 * and Back move through it; the last one ends with "Let's go".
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

      <div className="intro__art" key={index}>
        {index === 0 && (
          <span className="intro__crowd" aria-hidden="true">
            {levels.map((l, i) => (
              <Mascot key={l.id} name={l.mascot} size={i === 1 || i === 2 ? 86 : 70} label="" squashOnTap={false} />
            ))}
          </span>
        )}
        {index === 1 && (
          <ul className="intro__levels" aria-hidden="true">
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
        {slide.highlights && (
          <ul className="intro__highlights">
            {slide.highlights.map((h) => (
              <li key={h.label}>
                <span className="intro__icon" aria-hidden="true">
                  <svg width="22" height="22" viewBox="0 0 24 24">
                    {ICONS[h.icon]}
                  </svg>
                </span>
                <span>
                  <strong>{h.label}</strong>
                  {h.detail}
                </span>
              </li>
            ))}
          </ul>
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
