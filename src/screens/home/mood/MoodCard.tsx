import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { useClock, useNow } from "../../../clock/clock";
import { levelById, moods, student, type MoodId } from "../../../data";
import { useNav } from "../../../nav/NavProvider";
import { MoodScene } from "./MoodScene";
import { LINE_MS, MoodMascot } from "./MoodMascot";
import { dayKey, loadMood, moodOfDay, overwhelmedStreak, saveMood, timeOfDay } from "./moodOfDay";
import { SafetyNet } from "./SafetyNet";
import { usePrefersReducedMotion } from "../../../hooks/usePrefersReducedMotion";
import "./mood-card.css";

/**
 * Home's mood card: a compact violet stage (greeting, "How's today feeling?",
 * four moods, a quiet scene for the chosen mood and a mascot at play) over a quote and a
 * suggestion for the day. The pick is remembered until local midnight.
 */
export function MoodCard() {
  const clock = useClock();
  const now = useNow();
  const reduced = usePrefersReducedMotion();
  const { dispatch } = useNav();
  const [pick, setPick] = useState(() => {
    const today = clock();
    return { mood: loadMood(today), day: dayKey(today) };
  });
  const [announcement, setAnnouncement] = useState("");
  const [line, setLine] = useState<{ text: string; key: number } | null>(null);
  const [woken, setWoken] = useState(false);
  const asleep = isSleepyHour(now) && !woken;
  const radios = useRef<(HTMLButtonElement | null)[]>([]);
  const head = useRef<HTMLDivElement>(null);

  // A pick from yesterday doesn't count today, even if the app stayed open overnight.
  const mood = pick.day === dayKey(now) ? pick.mood : null;
  const today = mood ? moodOfDay(mood, now) : null;

  const choose = (id: MoodId) => {
    const at = clock();
    setPick({ mood: id, day: dayKey(at) });
    saveMood(id, at);
    const name = moods.find((m) => m.id === id)!.name;
    setAnnouncement(`Feeling ${name.toLowerCase()} today. Your quote and suggestion are updated.`);
    setLine((l) => ({ text: moodLines[id], key: (l?.key ?? 0) + 1 }));
  };

  // The mascot's line fades after a few seconds.
  useEffect(() => {
    if (!line) return;
    const t = window.setTimeout(() => setLine(null), LINE_MS);
    return () => window.clearTimeout(t);
  }, [line]);

  // Arrow keys move through the moods, as in any radio group.
  const onKeyDown = (e: KeyboardEvent, index: number) => {
    const step = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const next = (index + step + moods.length) % moods.length;
    choose(moods[next].id);
    radios.current[next]?.focus();
  };

  const focusable = mood ?? moods[0].id;

  return (
    <div className="mood-card" data-mood={mood ?? "none"}>
      <div className="mood-card__stage" data-tint={timeOfDay(now)}>
        <div className="mood-card__tint" aria-hidden="true" />
        <MoodScene key={mood ?? "none"} mood={mood} reduced={reduced} />

        <MoodMascot mood={mood} reduced={reduced} avoid={head} asleep={asleep} onWake={() => setWoken(true)} line={line} />

        <div className="mood-card__head" ref={head}>
          <h1 className="mood-card__hello">
            {greeting(now)}, {student.firstName}
          </h1>
          <p className="mood-card__ask" id="mood-ask">
            How's today feeling?
          </p>
        </div>

        <div className="mood-card__moods" role="radiogroup" aria-labelledby="mood-ask">
          {moods.map((m, i) => (
            <button
              key={m.id}
              ref={(el) => {
                radios.current[i] = el;
              }}
              type="button"
              role="radio"
              aria-checked={mood === m.id}
              tabIndex={m.id === focusable ? 0 : -1}
              className="mood-word"
              onClick={() => choose(m.id)}
              onKeyDown={(e) => onKeyDown(e, i)}
            >
              <svg className="mood-word__mark" viewBox="0 0 100 32" preserveAspectRatio="none" aria-hidden="true">
                <path d="M2 13.5C18 9.5 46 10 98 11.5l-1.5 13.5C70 27.5 34 26.5 3.5 28Z" />
              </svg>
              <span className="mood-word__text">{m.name}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="mood-card__foot">
        {today ? (
          <div className="mood-card__today" key={mood}>
            <figure className="mood-quote">
              <blockquote className="mood-quote__body">
                {today.quote.urdu && (
                  <p className="mood-quote__urdu urdu" lang="ur" dir="rtl">
                    {today.quote.urdu.split("\n").map((line) => (
                      <span key={line}>{line}</span>
                    ))}
                  </p>
                )}
                <p className="mood-quote__text" lang="en">
                  {today.quote.urdu ? today.quote.text : `“${today.quote.text}”`}
                </p>
              </blockquote>
              <figcaption className="mood-quote__by">
                {today.quote.author}
                {today.quote.source && <span className="mood-quote__source"> · {today.quote.source}</span>}
              </figcaption>
            </figure>
            <button
              type="button"
              className="mood-suggestion"
              onClick={() => dispatch({ type: "openDiscover", level: today.suggestion.level })}
            >
              <span className="label mood-suggestion__level">{levelById(today.suggestion.level).name}</span>
              <span className="mood-suggestion__text">{today.suggestion.text}</span>
              <svg className="mood-suggestion__arrow" width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
                <path d="M6 3.5 10.5 8 6 12.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <SafetyNet streak={overwhelmedStreak(now, mood)} />
          </div>
        ) : (
          <p className="mood-card__invite">
            Pick the one that fits. You'll get a line to carry today and a good place to start.
          </p>
        )}
      </div>

      <p className="visually-hidden" role="status">
        {announcement}
      </p>
    </div>
  );
}

/** What the mascot says right after a pick: a few warm words, no advice. */
const moodLines: Record<MoodId, string> = {
  calm: "Nice and easy today.",
  motivated: "Let's go, one step at a time!",
  curious: "Ooh, what shall we find?",
  overwhelmed: "Deep breath with me.",
};

/** The hello mixes languages the way students do: Roman Urdu by time of day. */
export function greeting(now: Date): string {
  const h = now.getHours();
  if (h >= 5 && h < 12) return "Subah bakhair";
  if (h >= 12 && h < 17) return "Salam";
  if (h >= 17 && h < 21) return "Shaam bakhair";
  return "Shab bakhair";
}

/** Late at night (23:00 to 05:00) the mascot dozes. */
function isSleepyHour(now: Date): boolean {
  const h = now.getHours();
  return h >= 23 || h < 5;
}
