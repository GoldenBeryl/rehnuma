import { useEffect, useRef, useState, type RefObject } from "react";
import { levelById, mascotDisplayName, moodSuggestions, type MascotName, type MoodId } from "../../../data";
import { MascotZs, mascotImages } from "../../../components/Mascot";
import { SpeechBubble } from "../../../components/SpeechBubble";

/** The mascot for a mood: its suggested circle's mascot. Before a pick, Spark. */
export function mascotForMood(mood: MoodId | null): MascotName {
  return mood ? levelById(moodSuggestions[mood].level).mascot : "spark";
}

/** Mascot height in px: big enough to read as a character, small enough to roam the strip above the mood pills. */
const SIZE = 56;
/** Gap kept from the stage edges and from anything the mascot must not cover. */
const EDGE = 14;
/** Room the breathing pacer takes on the right of the stage (its width plus its inset). */
const BREATH_CLEAR = 104 + 16 + 10;

interface Props {
  mood: MoodId | null;
  reduced: boolean;
  /** The greeting and heading: the mascot never walks or hops over them. */
  avoid: RefObject<HTMLElement | null>;
  /** Asleep (late at night): rests in place with a slow droop and a floating "z". Tapping wakes it. */
  asleep?: boolean;
  onWake?: () => void;
  /** A short line to say in a bubble; a new `key` says it again. The mascot stands still while it talks. */
  line?: { text: string; key: number } | null;
}

/** How long a line stays up, in ms. */
export const LINE_MS = 3800;
/** A beat before the bubble opens, so a newly picked mascot has hopped in. */
const BUBBLE_DELAY_MS = 380;

/**
 * One mascot playing in the mood card's violet stage. It walks with a waddle,
 * pauses, hops, peeks, spins and waves on gentle random timers, turning to face
 * where it walks. All motion is Web Animations on DOM nodes; React only renders
 * when the mascot changes or is tapped. Under reduced motion it rests in place.
 */
export function MoodMascot({ mood, reduced, avoid, asleep = false, onWake, line = null }: Props) {
  const wanted = mascotForMood(mood);
  const [shown, setShown] = useState<MascotName>(wanted);
  const [happy, setHappy] = useState(0);
  const root = useRef<HTMLButtonElement>(null);
  const flip = useRef<HTMLSpanElement>(null);
  const body = useRef<HTMLSpanElement>(null);
  const shadow = useRef<HTMLSpanElement>(null);
  const engine = useRef<{ jump: () => void; leave: () => Promise<void>; hold: () => void } | null>(null);
  /** Until when (performance.now) the mascot stands still to talk; shared so a mascot that hops in mid-line waits too. */
  const holdUntil = useRef(0);
  const [saying, setSaying] = useState<{ text: string; key: number; side: "left" | "right" } | null>(null);
  const resting = reduced || asleep;
  // Sage keeps to a slow pace beside the breathing pacer; read live by the engine.
  const calm = useRef(mood === "overwhelmed");
  calm.current = mood === "overwhelmed";

  // A new mood's mascot: the old one hops out, the new one hops in.
  useEffect(() => {
    if (wanted === shown) return;
    let live = true;
    const leaving = engine.current?.leave() ?? Promise.resolve();
    leaving.then(() => live && setShown(wanted));
    return () => {
      live = false;
    };
  }, [wanted, shown]);

  // The choreography: a small state machine on timers.
  useEffect(() => {
    const el = root.current;
    const b = body.current;
    const f = flip.current;
    const s = shadow.current;
    if (!el || !b || !f || !s || resting || typeof el.animate !== "function") {
      engine.current = null;
      return;
    }

    let alive = true;
    let x = 0;
    let running: Animation[] = [];
    let wake: (() => void) | null = null;
    let timer = 0;
    let jumpQueued = false;

    const play = (target: Element, frames: Keyframe[], opts: KeyframeAnimationOptions) => {
      const a = target.animate(frames, opts);
      running.push(a);
      return a.finished.then(
        () => {
          running = running.filter((r) => r !== a);
        },
        () => {
          running = running.filter((r) => r !== a);
        },
      );
    };
    const rest = (ms: number) =>
      new Promise<void>((resolve) => {
        wake = resolve;
        timer = window.setTimeout(resolve, ms);
      });
    const interrupt = () => {
      // Keep wherever a walk got to, then stop everything.
      const m = new DOMMatrixReadOnly(getComputedStyle(el).transform === "none" ? undefined : getComputedStyle(el).transform);
      x = m.m41;
      place();
      for (const a of running) a.cancel();
      running = [];
      window.clearTimeout(timer);
      wake?.();
    };
    const place = () => {
      el.style.transform = `translateX(${x}px)`;
    };
    const face = (dir: 1 | -1) => {
      f.style.transform = `scaleX(${dir})`;
    };

    /** Where the mascot may stand, and how high it may hop at a given x. */
    const bounds = () => {
      const stage = el.offsetParent as HTMLElement | null;
      const width = stage?.clientWidth ?? 320;
      const w = el.offsetWidth || SIZE;
      const head = avoid.current;
      const headBottom = head ? head.offsetTop + head.offsetHeight : 0;
      const headRight = head ? head.offsetLeft + textWidth(head) : 0;
      const top = el.offsetTop;
      // If the heading reaches down into the strip, stay to its right.
      let min = headBottom + 2 > top ? headRight + 6 : EDGE;
      let max = width - EDGE - w;
      if (calm.current) max = width - BREATH_CLEAR - w;
      if (max < min) min = max;
      const hopRoom = (at: number) => (at >= headRight + 4 ? 22 : Math.max(0, Math.min(22, top - headBottom - 4)));
      return { min, max, hopRoom };
    };
    const pick = (lo: number, hi: number) => lo + Math.random() * (hi - lo);

    const walk = async () => {
      const { min, max } = bounds();
      const slow = calm.current;
      let to = pick(min, max);
      if (slow) to = Math.max(min, Math.min(max, x + pick(-24, 24)));
      const dist = Math.abs(to - x);
      if (dist < 8) return rest(600);
      face(to < x ? -1 : 1);
      const ms = (dist / (slow ? 12 : 38)) * 1000;
      const waddle = b.animate(
        [
          { transform: "translateY(0) rotate(-5deg)" },
          { transform: "translateY(-3px) rotate(0deg)" },
          { transform: "translateY(0) rotate(5deg)" },
          { transform: "translateY(-3px) rotate(0deg)" },
          { transform: "translateY(0) rotate(-5deg)" },
        ],
        { duration: slow ? 1400 : 560, iterations: Infinity },
      );
      running.push(waddle);
      await play(el, [{ transform: `translateX(${x}px)` }, { transform: `translateX(${to}px)` }], {
        duration: ms,
        easing: "cubic-bezier(0.45, 0, 0.55, 1)",
      });
      if (!alive || jumpQueued) return;
      x = to;
      place();
      waddle.cancel();
    };

    const hop = (height: number, ms = 620) =>
      Promise.all([
        play(
          b,
          [
            { transform: "translateY(0) scale(1, 1)" },
            { transform: "translateY(0) scale(1.1, 0.88)", offset: 0.18 },
            { transform: `translateY(${-height}px) scale(0.95, 1.06)`, offset: 0.5, easing: "ease-in" },
            { transform: "translateY(0) scale(1.08, 0.92)", offset: 0.82 },
            { transform: "translateY(0) scale(1, 1)" },
          ],
          { duration: ms, easing: "ease-out" },
        ),
        play(s, [{ transform: "scale(1)" }, { transform: "scale(0.6)", opacity: 0.5, offset: 0.5 }, { transform: "scale(1)" }], {
          duration: ms,
        }),
      ]);

    const peek = () =>
      play(
        b,
        [
          { transform: "rotate(0deg)" },
          { transform: "rotate(-11deg) translateX(-2px)", offset: 0.3 },
          { transform: "rotate(-11deg) translateX(-2px)", offset: 0.65 },
          { transform: "rotate(0deg)" },
        ],
        { duration: calm.current ? 2400 : 1500, easing: "ease-in-out" },
      );

    const spin = () =>
      play(
        b,
        [
          { transform: "translateY(0) rotateY(0deg)" },
          { transform: "translateY(-6px) rotateY(180deg)", offset: 0.5 },
          { transform: "translateY(0) rotateY(360deg)" },
        ],
        { duration: 760, easing: "ease-in-out" },
      );

    const wave = () =>
      play(
        b,
        [
          { transform: "rotate(0deg)" },
          { transform: "rotate(9deg)", offset: 0.2 },
          { transform: "rotate(-6deg)", offset: 0.4 },
          { transform: "rotate(9deg)", offset: 0.6 },
          { transform: "rotate(-6deg)", offset: 0.8 },
          { transform: "rotate(0deg)" },
        ],
        { duration: calm.current ? 2000 : 1200, easing: "ease-in-out" },
      );

    const jump = async () => {
      jumpQueued = false;
      const room = bounds().hopRoom(x);
      await hop(Math.max(10, room + 4), 760);
    };

    const step = async () => {
      if (jumpQueued) return jump();
      const holding = holdUntil.current - performance.now();
      if (holding > 0) return rest(holding);
      const r = Math.random();
      if (calm.current) {
        // Sage mostly sits and breathes with you.
        if (r < 0.55) return rest(pick(2600, 5200));
        if (r < 0.75) return walk();
        if (r < 0.9) return peek();
        return wave();
      }
      if (r < 0.38) return walk();
      if (r < 0.58) return rest(pick(900, 2400));
      if (r < 0.72) return hop(bounds().hopRoom(x));
      if (r < 0.82) return peek();
      if (r < 0.9) return spin();
      return wave();
    };

    const run = async () => {
      const { min, max } = bounds();
      x = calm.current ? max : pick(min, max);
      place();
      face(Math.random() < 0.5 ? -1 : 1);
      await play(
        b,
        [
          { transform: "translateY(-18px)", opacity: 0 },
          { transform: "translateY(2px) scale(1.06, 0.94)", opacity: 1, offset: 0.7 },
          { transform: "none", opacity: 1 },
        ],
        { duration: 360, easing: "ease-out" },
      );
      while (alive) {
        await step();
        if (alive && !jumpQueued) await rest(pick(250, 700));
      }
    };

    engine.current = {
      jump: () => {
        jumpQueued = true;
        interrupt();
      },
      hold: interrupt,
      leave: () => {
        interrupt();
        alive = false;
        return play(b, [{ transform: "none", opacity: 1 }, { transform: "translateY(-16px) scale(0.9)", opacity: 0 }], {
          duration: 200,
          easing: "ease-in",
          fill: "forwards",
        });
      },
    };
    run();

    return () => {
      alive = false;
      engine.current = null;
      window.clearTimeout(timer);
      wake?.();
      for (const a of running) a.cancel();
      b.getAnimations().forEach((a) => a.cancel());
    };
  }, [shown, resting, avoid]);

  // While it talks it stands still. The bubble opens a beat later (after a new
  // mascot has hopped in), towards the roomier side of the stage.
  useEffect(() => {
    setSaying(null);
    if (!line) return;
    holdUntil.current = performance.now() + LINE_MS;
    engine.current?.hold();
    const t = window.setTimeout(() => {
      const el = root.current;
      const stage = el?.offsetParent as HTMLElement | null;
      let side: "left" | "right" = "left";
      if (el && stage?.clientWidth) {
        const left = el.getBoundingClientRect().left - stage.getBoundingClientRect().left;
        side = stage.clientWidth - (left + el.offsetWidth) >= left ? "right" : "left";
      }
      setSaying({ ...line, side });
    }, BUBBLE_DELAY_MS);
    return () => window.clearTimeout(t);
  }, [line]);

  // The happy sparkle fades after a moment.
  useEffect(() => {
    if (!happy) return;
    const t = window.setTimeout(() => setHappy(0), 900);
    return () => window.clearTimeout(t);
  }, [happy]);

  const name = mascotDisplayName[shown];
  return (
    <button
      ref={root}
      type="button"
      className="mood-mascot"
      data-resting={resting || undefined}
      data-asleep={asleep || undefined}
      aria-label={asleep ? `${name} is asleep. Tap to wake ${name}.` : `${name} is playing. Tap to make ${name} jump.`}
      onClick={() => {
        if (asleep) onWake?.();
        else engine.current?.jump();
        setHappy((n) => n + 1);
      }}
    >
      <span ref={shadow} className="mood-mascot__shadow" aria-hidden="true" />
      <span ref={flip} className="mood-mascot__flip">
        <span ref={body} className="mood-mascot__body">
          <img className="mood-mascot__img" src={mascotImages[shown]} alt="" draggable={false} style={{ height: SIZE }} />
        </span>
      </span>
      {asleep && <MascotZs />}
      {saying && (
        <span key={saying.key} className="mood-mascot__says" data-side={saying.side}>
          {/* The card's live region announces the pick; the bubble is the mascot's voice on top. */}
          <SpeechBubble tail={saying.side === "right" ? "left" : "right"} decorative>
            {saying.text}
          </SpeechBubble>
        </span>
      )}
      {happy > 0 && (
        <span key={happy} className="mood-mascot__joy" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
      )}
    </button>
  );
}

/** How far right the element's text actually reaches (a block's box is wider than its words). */
function textWidth(el: HTMLElement): number {
  let right = 0;
  for (const child of Array.from(el.children) as HTMLElement[]) {
    const range = document.createRange();
    range.selectNodeContents(child);
    const r = range.getBoundingClientRect?.();
    if (r && r.width) right = Math.max(right, r.right - el.getBoundingClientRect().left);
  }
  return right || el.offsetWidth;
}
