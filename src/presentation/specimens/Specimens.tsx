import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { Mascot } from "../../components/Mascot";
import { SpeechBubble } from "../../components/SpeechBubble";
import { usePrefersReducedMotion } from "../../hooks/usePrefersReducedMotion";
import type { MascotName } from "../../data";
import "./specimens.css";

/**
 * Single interface elements, lifted out of the app and played on a loop beside a
 * "why" slide, so the audience sees the one behaviour the slide is about. They are
 * drawn with the app's own tokens and mascots. Under reduced motion each holds
 * its most telling state.
 */
export type SpecimenId =
  | "mood"
  | "safety-note"
  | "mascots"
  | "shapes"
  | "palette"
  | "type"
  | "groups"
  | "tracker"
  | "typing"
  | "buttons"
  | "post-error"
  | "toast-undo"
  | "discard"
  | "privacy"
  | "bell"
  | "no-streak"
  | "greeting"
  | "roman-search"
  | "offline"
  | "wondered"
  | "anonymous"
  | "celebration"
  | "reduce-motion"
  | "contrast"
  | "hierarchy"
  | "emotion-levels";

/** Steps 0..count-1 on a loop; the `hold` step when motion is reduced. */
function useLoop(count: number, ms: number, hold = count - 1): number {
  const reduced = usePrefersReducedMotion();
  const [step, setStep] = useState(0);
  useEffect(() => {
    if (reduced) return;
    const t = window.setInterval(() => setStep((s) => (s + 1) % count), ms);
    return () => window.clearInterval(t);
  }, [count, ms, reduced]);
  return reduced ? hold : step;
}

/** A slide can name the rule a card shows (e.g. "Nielsen 1 · Visibility of system status") in place of its usual tag. */
const TagOverride = createContext<string | null>(null);

/** An element on a slide, optionally captioned with the rule it follows on that slide. */
export type SlideElement = SpecimenId | { id: SpecimenId; rule: string };

/** A labelled card on the stage: the element, its name, and the principle it serves. */
function Card({ name, tag, children, wide }: { name: string; tag: string; children: ReactNode; wide?: boolean }) {
  const rule = useContext(TagOverride);
  return (
    <figure className="spec" data-wide={wide || undefined}>
      {/* What it is and the rule it follows come first, then the element itself. */}
      <figcaption className="spec__caption">
        <span className="spec__tag" data-rule={rule ? true : undefined}>
          {rule ?? tag}
        </span>
        <span className="spec__name">{name}</span>
      </figcaption>
      <div className="spec__body">{children}</div>
    </figure>
  );
}

const MOODS: { name: string; mascot: MascotName; line: string; expression: "calm" | "happy" | "curious" | "sad" }[] = [
  { name: "Calm", mascot: "sprout", line: "Nice and steady.", expression: "calm" },
  { name: "Motivated", mascot: "spark", line: "Let's go!", expression: "happy" },
  { name: "Curious", mascot: "buddy", line: "Ooh, what's new?", expression: "curious" },
  { name: "Overwhelmed", mascot: "sage", line: "Deep breath with me.", expression: "sad" },
];

function MoodSpec() {
  const step = useLoop(4, 2200, 3);
  return (
    <Card name="Mood picker" tag="Affect labelling · Norman: visceral" wide>
      <div className="spec-mood">
        <p className="spec-mood__q">How's today feeling?</p>
        <div className="spec-mood__row">
          {MOODS.map((m, i) => (
            <span key={m.name} className="spec-mood__pick" data-on={i === step || undefined}>
              {i === step && (
                <span className="spec-mood__says">
                  <SpeechBubble tail="bottom" decorative>
                    {m.line}
                  </SpeechBubble>
                </span>
              )}
              <span className="spec-mood__face">
                <Mascot name={m.mascot} size={40} label="" squashOnTap={false} expression={i === step ? m.expression : "idle"} />
              </span>
              <span className="spec-mood__word">{m.name}</span>
            </span>
          ))}
        </div>
      </div>
    </Card>
  );
}

function SafetyNoteSpec() {
  const step = useLoop(3, 2000, 2);
  return (
    <Card name="Three heavy days" tag="Care without alarm">
      <div className="spec-week spec-week--small">
        {["Sat", "Sun", "Mon"].map((d, i) => (
          <span key={d} className="spec-week__day" data-on={i <= step || undefined}>
            <span className="spec-week__face">{i <= step && <Mascot name="sage" size={24} label="" bob={false} squashOnTap={false} />}</span>
            {d}
          </span>
        ))}
      </div>
      <div className="spec-note" data-shown={step === 2 || undefined}>
        <strong>A heavy few days.</strong> Dr. Sana keeps Mon–Thu 11–1 for exactly this. <u>Not now</u>
      </div>
    </Card>
  );
}

function MascotsSpec() {
  return (
    <Card name="Four mascots, four circles" tag="Baby schema · lowers threat" wide>
      <div className="spec-mascots">
        {(["sage", "spark", "sprout", "buddy"] as const).map((m, i) => (
          <span key={m} className="spec-mascots__one">
            <Mascot name={m} size={64} label="" expression={i % 2 ? "happy" : "wave"} />
            <span>{["Advisory", "Panel", "Class", "Room"][i]}</span>
          </span>
        ))}
      </div>
    </Card>
  );
}

function ShapesSpec() {
  const step = useLoop(2, 2600, 1);
  return (
    <Card name="Round over sharp" tag="Bar & Neta 2006 · curved feels safe">
      <div className="spec-shapes" data-step={step}>
        <span className="spec-shapes__box">Post</span>
        <span className="spec-shapes__arrow" aria-hidden="true">→</span>
        <span className="spec-shapes__pebble">Post</span>
      </div>
    </Card>
  );
}

function PaletteSpec() {
  const step = useLoop(4, 1500, 0);
  return (
    <Card name="Lime means selected" tag="Pre-attentive colour · one job each">
      <div className="spec-palette">
        <div className="spec-palette__tabs">
          {["Home", "Ask", "Discover", "Journey"].map((t, i) => (
            <span key={t} data-on={i === step || undefined}>
              {t}
            </span>
          ))}
        </div>
        <div className="spec-palette__chips">
          <span style={{ background: "var(--violet)" }}>Violet · brand</span>
          <span style={{ background: "var(--ink)", color: "var(--surface)" }}>Ink · text</span>
          <span style={{ background: "var(--lime)" }}>Lime · selected</span>
        </div>
      </div>
    </Card>
  );
}

function TypeSpec() {
  return (
    <Card name="Type with jobs" tag="Warm headings · plain reading" wide>
      <div className="spec-type">
        <p className="spec-type__display">How's today feeling?</p>
        <p className="spec-type__body">Office hours Mon–Thu 11–1 · Student Affairs, A-Block</p>
        <p className="spec-type__urdu urdu" lang="ur" dir="rtl">
          خودی کو کر بلند اتنا
        </p>
        <SpeechBubble tail="left" decorative>
          See you tomorrow!
        </SpeechBubble>
      </div>
    </Card>
  );
}

function GroupsSpec() {
  const step = useLoop(2, 2400, 1);
  return (
    <Card name="Tinted groups" tag="Gestalt: common region">
      <div className="spec-groups" data-grouped={step === 1 || undefined}>
        {[
          ["Today", "today", 3],
          ["Your people", "people", 2],
          ["Campus", "campus", 1],
        ].map(([name, tint, n]) => (
          <div key={name as string} className="spec-groups__group" data-tint={tint}>
            <span className="spec-groups__label">{name}</span>
            {Array.from({ length: n as number }, (_, i) => (
              <span key={i} className="spec-groups__row" />
            ))}
          </div>
        ))}
      </div>
    </Card>
  );
}

const TRACK = ["Sent", "Seen", "Writing", "Answered"];
function TrackerSpec() {
  const step = useLoop(4, 1600, 2);
  return (
    <Card name="Question tracker" tag="Labour illusion · visibility of status" wide>
      <ol className="spec-track">
        {TRACK.map((t, i) => (
          <li key={t} data-state={i < step ? "done" : i === step ? "now" : "todo"}>
            <span className="spec-track__dot">{i < step ? "✓" : ""}</span>
            {t}
          </li>
        ))}
      </ol>
      <p className="spec-track__line">
        {["Sent to Room. Teachers get it now.", "Mahnoor saw it 2m ago.", "Mahnoor is writing an answer…", "Mahnoor answered."][step]}
      </p>
    </Card>
  );
}

function TypingSpec() {
  return (
    <Card name="Someone is there" tag="Social presence">
      <div className="spec-typing">
        <span className="spec-avatar">UR</span>
        <span>
          Mr. Usman is writing
          <span className="spec-typing__dots" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
        </span>
      </div>
    </Card>
  );
}

function ButtonsSpec() {
  const step = useLoop(4, 1300, 2);
  const label = ["Post", "Post", "Posting…", "Posted ✓"][step];
  return (
    <Card name="Every press answers" tag="Feedback · Norman, Nielsen 1">
      <div className="spec-buttons">
        <span className="spec-btn" data-state={["rest", "pressed", "busy", "done"][step]}>
          {step === 2 && <span className="spec-btn__spin" aria-hidden="true" />}
          {label}
        </span>
        <span className="spec-buttons__states">
          {["Rest", "Pressed", "Busy", "Done"].map((s, i) => (
            <span key={s} data-on={i === step || undefined}>
              {s}
            </span>
          ))}
        </span>
      </div>
    </Card>
  );
}

function PostErrorSpec() {
  const step = useLoop(3, 1800, 2);
  return (
    <Card name="Never greyed out" tag="Nielsen 9 · say what's missing">
      <div className="spec-form">
        <span className="spec-field" data-invalid={step === 2 || undefined}>
          e.g. Is the OS lab moved to CS-14?
        </span>
        {step === 2 && <span className="spec-error">Write your question first.</span>}
        <span className="spec-btn spec-btn--lime" data-state={step === 1 ? "pressed" : "rest"}>
          Post
        </span>
      </div>
    </Card>
  );
}

function ToastUndoSpec() {
  const step = useLoop(4, 1700, 1);
  return (
    <Card name="Undo over 'Are you sure?'" tag="Raskin · forgiveness">
      <div className="spec-toast-stage">
        {step >= 1 && (
          <div className="spec-toast" key={step >= 3 ? "b" : "a"}>
            {step >= 3 ? (
              "Taken back. Your draft is safe."
            ) : (
              <>
                Posted to Class <span className="spec-toast__action" data-pressed={step === 2 || undefined}>Undo</span>
              </>
            )}
          </div>
        )}
      </div>
    </Card>
  );
}

function DiscardSpec() {
  return (
    <Card name="Confirm only what's lost" tag="Safe default focused">
      <div className="spec-dialog">
        <strong>Discard your question?</strong>
        <span>What you wrote will be gone.</span>
        <span className="spec-dialog__actions">
          <span className="spec-btn spec-btn--ghost">Discard</span>
          <span className="spec-btn spec-btn--focus">Keep editing</span>
        </span>
      </div>
    </Card>
  );
}

function PrivacySpec() {
  const step = useLoop(3, 2000, 2);
  return (
    <Card name="This might identify you" tag="Error prevention as care" wide>
      <div className="spec-privacy">
        <p className="spec-privacy__text">
          Can I retake Quiz 2? My roll no. is <mark data-on={step >= 1 || undefined}>22L-1234</mark>
        </p>
        <span className="spec-privacy__anon">Anonymous ●</span>
        {step === 2 && (
          <div className="spec-dialog spec-dialog--inline">
            <strong>This might identify you</strong>
            <span>Your roll number is in the question.</span>
            <span className="spec-dialog__actions">
              <span className="spec-btn spec-btn--focus">Edit it</span>
              <span className="spec-btn spec-btn--ghost">Post anyway</span>
            </span>
          </div>
        )}
      </div>
    </Card>
  );
}

function BellSpec() {
  const step = useLoop(3, 1800, 1);
  return (
    <Card name="A dot, not a number" tag="Calm technology · periphery">
      <div className="spec-bell">
        <span className="spec-bell__btn">
          <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15L6 16.5Z" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
            <path d="M10 20.5a2 2 0 0 0 4 0" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
          </svg>
          {step === 1 && <span className="spec-bell__dot" />}
        </span>
        <span className="spec-bell__tabbar">
          <span>Home</span>
          <span>Ask</span>
          <span className="spec-bell__tab">
            Discover
            {step === 1 && <span className="spec-bell__dot spec-bell__dot--tab" />}
          </span>
        </span>
        <span className="spec-bell__vs">
          <s>12</s> not a count to clear
        </span>
      </div>
    </Card>
  );
}

function NoStreakSpec() {
  return (
    <Card name="A record, not a scoreboard" tag="Self-determination · no guilt" wide>
      <div className="spec-week">
        {(["sprout", "spark", null, "buddy", "sage", null, "sprout"] as (MascotName | null)[]).map((m, i) => (
          <span key={i} className="spec-week__day" data-on={m ? true : undefined}>
            <span className="spec-week__face">{m && <Mascot name={m} size={24} label="" bob={false} squashOnTap={false} />}</span>
            {["Tue", "Wed", "Thu", "Fri", "Sat", "Sun", "Mon"][i]}
          </span>
        ))}
      </div>
      <p className="spec-week__note">
        <s>🔥 Streak lost!</s> Every check-in counts, even the quiet ones.
      </p>
    </Card>
  );
}

const GREETINGS = [
  ["Subah bakhair", "6 am"],
  ["Salam", "12 pm"],
  ["Shaam bakhair", "6 pm"],
  ["Shab bakhair", "11 pm"],
];
function GreetingSpec() {
  const step = useLoop(4, 1600, 0);
  return (
    <Card name="Greets you like home does" tag="Match the real world · Nielsen 2">
      <div className="spec-greet" data-tint={step}>
        <span className="spec-greet__time">{GREETINGS[step][1]}</span>
        <span className="spec-greet__hello" key={step}>
          {GREETINGS[step][0]}, Abdullah
        </span>
      </div>
    </Card>
  );
}

function RomanSearchSpec() {
  const query = "lab kahan hai";
  const step = useLoop(query.length + 6, 160, query.length + 5);
  const typed = query.slice(0, Math.min(step, query.length));
  return (
    <Card name="Search in Roman Urdu" tag="Speak the user's language">
      <div className="spec-search">
        <span className="spec-search__box">
          {typed}
          <span className="spec-search__caret" />
        </span>
        {step > query.length && (
          <ul className="spec-search__results">
            <li>📍 CS-12 Lab · C-Block, 1st floor</li>
            <li>📍 Physics Lab · B-Block</li>
          </ul>
        )}
      </div>
    </Card>
  );
}

function OfflineSpec() {
  const step = useLoop(4, 1900, 2);
  return (
    <Card name="When the Wi-Fi drops" tag="Reliable · Nielsen 9" wide>
      <div className="spec-offline">
        <span className="spec-offline__wifi" data-off={step === 1 || step === 2 || undefined}>
          Wi-Fi {step === 1 || step === 2 ? "off" : "on"}
        </span>
        {(step === 1 || step === 2) && <div className="spec-offline__banner">You're offline. You can still read. New questions wait and post when you're back.</div>}
        <div className="spec-offline__card">
          <span className="spec-offline__title">Can we swap lab machines in CS-12?</span>
          {step === 2 && <span className="spec-label spec-label--pink">Not sent yet · Retry</span>}
          {step === 3 && <span className="spec-label spec-label--lime">Sent ✓</span>}
          {step === 0 && <span className="spec-label">Draft</span>}
          {step === 1 && <span className="spec-label">Posting…</span>}
        </div>
      </div>
    </Card>
  );
}

function WonderedSpec() {
  return (
    <Card name="You're not the only one" tag="Normalising · social proof">
      <div className="spec-wondered">
        <span className="spec-wondered__dots" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        11 students in 4B wondered the same
      </div>
    </Card>
  );
}

function AnonymousSpec() {
  const step = useLoop(2, 2000, 1);
  return (
    <Card name="Ask anonymously" tag="Lowers the cost of asking">
      <div className="spec-anon">
        <span>
          <strong>Ask anonymously</strong>
          <small>Your name is hidden from everyone.</small>
        </span>
        <span className="spec-switch" data-on={step === 1 || undefined} />
      </div>
      <p className="spec-anon__as">Posting as {step === 1 ? "Anonymous student" : "Abdullah Khan"}</p>
    </Card>
  );
}

function CelebrationSpec() {
  const step = useLoop(2, 2200, 1);
  return (
    <Card name="The first question" tag="Peak–end rule · pleasurable">
      <div className="spec-celebrate">
        {step === 1 && (
          <>
            <span className="spec-celebrate__mascot">
              <Mascot name="spark" size={44} label="" expression="happy" />
            </span>
            <div className="spec-toast spec-toast--warm">Your first question! Teachers can see it now.</div>
          </>
        )}
      </div>
    </Card>
  );
}

function ReduceMotionSpec() {
  const step = useLoop(2, 2600, 1);
  return (
    <Card name="Reduce motion" tag="Universal usability">
      <div className="spec-reduce" data-reduce={step === 1 || undefined}>
        <Mascot name="buddy" size={48} label="" bob={step === 0} squashOnTap={false} />
        <span className="spec-anon">
          <strong>Reduce motion</strong>
          <span className="spec-switch" data-on={step === 1 || undefined} />
        </span>
      </div>
    </Card>
  );
}

function ContrastSpec() {
  return (
    <Card name="Contrast, computed" tag="WCAG AA from the tokens">
      <ul className="spec-contrast">
        <li style={{ background: "var(--surface)" }}>Ink on page 15.3 : 1</li>
        <li style={{ background: "var(--violet)" }}>Ink on violet 7.1 : 1</li>
        <li style={{ background: "var(--ink)", color: "var(--surface)" }}>White on ink 16.4 : 1</li>
      </ul>
    </Card>
  );
}

const NEEDS = [
  ["Pleasurable", "mascots, the first-question moment, Iqbal"],
  ["Usable", "one tap to ask, Help me choose"],
  ["Reliable", "offline questions kept, nothing lost"],
  ["Functional", "verified teachers answer"],
];
function HierarchySpec() {
  const step = useLoop(5, 1100, 4);
  return (
    <Card name="Earn delight from the bottom up" tag="Walter, Designing for Emotion" wide>
      <div className="spec-pyramid">
        {NEEDS.map(([level, how], i) => (
          <div key={level} className="spec-pyramid__tier" data-on={3 - i < step || undefined} style={{ width: `${55 + i * 15}%` }}>
            <strong>{level}</strong>
            <span>{how}</span>
          </div>
        ))}
      </div>
    </Card>
  );
}

const LEVELS = [
  ["Visceral", "first glance", "soft clay mascots, rounded violet"],
  ["Behavioural", "in use", "every press answers, nothing greyed out"],
  ["Reflective", "afterwards", "no streaks, a line to carry today"],
];
function EmotionLevelsSpec() {
  const step = useLoop(3, 2000, 2);
  return (
    <Card name="Three levels of emotion" tag="Norman, Emotional Design" wide>
      <ol className="spec-levels">
        {LEVELS.map(([name, when, what], i) => (
          <li key={name} data-on={i === step || undefined}>
            <strong>{name}</strong> <small>{when}</small>
            <span>{what}</span>
          </li>
        ))}
      </ol>
    </Card>
  );
}

const REGISTRY: Record<SpecimenId, () => ReactNode> = {
  mood: MoodSpec,
  "safety-note": SafetyNoteSpec,
  mascots: MascotsSpec,
  shapes: ShapesSpec,
  palette: PaletteSpec,
  type: TypeSpec,
  groups: GroupsSpec,
  tracker: TrackerSpec,
  typing: TypingSpec,
  buttons: ButtonsSpec,
  "post-error": PostErrorSpec,
  "toast-undo": ToastUndoSpec,
  discard: DiscardSpec,
  privacy: PrivacySpec,
  bell: BellSpec,
  "no-streak": NoStreakSpec,
  greeting: GreetingSpec,
  "roman-search": RomanSearchSpec,
  offline: OfflineSpec,
  wondered: WonderedSpec,
  anonymous: AnonymousSpec,
  celebration: CelebrationSpec,
  "reduce-motion": ReduceMotionSpec,
  contrast: ContrastSpec,
  hierarchy: HierarchySpec,
  "emotion-levels": EmotionLevelsSpec,
};

/** The right-hand stage for a "why" slide: its elements, arriving one after another. */
export function Specimens({ ids }: { ids: readonly SlideElement[] }) {
  return (
    <div className="specimens" aria-label="Interface elements from the app">
      {ids.map((el, i) => {
        const id = typeof el === "string" ? el : el.id;
        const Spec = REGISTRY[id];
        return (
          <div key={id} className="specimens__item" style={{ animationDelay: `${i * 120}ms` }}>
            <TagOverride.Provider value={typeof el === "string" ? null : el.rule}>
              <Spec />
            </TagOverride.Provider>
          </div>
        );
      })}
    </div>
  );
}
