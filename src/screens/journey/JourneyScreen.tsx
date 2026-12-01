import { moods, seedWonderedSame, type MoodId } from "../../data";
import { useNow } from "../../clock/clock";
import { useFeed } from "../../feed/FeedProvider";
import { Mascot } from "../../components/Mascot";
import { QuestionCard } from "../question/QuestionCard";
import { moodOn } from "../home/mood/moodOfDay";
import { mascotForMood } from "../home/mood/MoodCard";
import "../home/home.css";
import "../question/question.css";
import "./journey.css";

const DAY = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const DAY_LONG = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

/**
 * Journey: a quiet record of the semester, not a scoreboard. The week's moods,
 * what the student has shared and received, and their own questions. No
 * streaks, nothing to keep up.
 */
export function JourneyScreen() {
  const now = useNow();
  const { questions, thanked } = useFeed();
  const mine = questions.filter((q) => q.mine);
  const answered = mine.filter((q) => q.answer).length;
  const thanks = questions.filter((q) => thanked(q.id)).length;
  const wondered = mine.reduce((sum, q) => sum + (seedWonderedSame[q.id] ?? 0), 0);

  const week = Array.from({ length: 7 }, (_, i) => {
    const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (6 - i));
    return { day, mood: moodOn(day, now) };
  });
  const heavy = week.filter((d) => d.mood === "overwhelmed").length;

  return (
    <div className="screen screen--journey">
      <header className="screen-header">
        <p className="eyebrow">Spring 2026</p>
        <h1 className="screen-header__title">Your journey</h1>
        <p className="journey__sub">A quiet record of your semester. No streaks, nothing to keep up.</p>
      </header>

      <section className="home-group" data-group="today" aria-labelledby="journey-week">
        <h2 id="journey-week" className="section-head__title">
          This week
        </h2>
        <ol className="mood-week">
          {week.map(({ day, mood }) => (
            <li key={day.toDateString()} aria-label={`${DAY_LONG[day.getDay()]}: ${mood ? moodName(mood) : "no check-in"}`}>
              <span className="mood-week__face" data-empty={!mood || undefined} aria-hidden="true">
                {mood && <Mascot name={mascotForMood(mood)} size={26} label="" bob={false} squashOnTap={false} />}
              </span>
              <span className="mood-week__day" aria-hidden="true">
                {DAY[day.getDay()]}
              </span>
            </li>
          ))}
        </ol>
        <p className="journey__note">
          {heavy >= 2
            ? "A heavy few days. That's allowed. Advisory is there whenever you want to talk."
            : "Every check-in counts, even the quiet ones."}
        </p>
      </section>

      <section className="home-group" data-group="people" aria-labelledby="journey-shared">
        <h2 id="journey-shared" className="section-head__title">
          What you've shared
        </h2>
        <dl className="journey-stats">
          <Stat value={mine.length} label={mine.length === 1 ? "question asked" : "questions asked"} />
          <Stat value={answered} label={answered === 1 ? "answer received" : "answers received"} />
          <Stat value={thanks} label={thanks === 1 ? "thank-you sent" : "thank-yous sent"} />
          <Stat value={wondered} label="classmates in 4B had the same questions as you" />
        </dl>
      </section>

      <section className="home-group" data-group="campus" aria-labelledby="journey-questions">
        <h2 id="journey-questions" className="section-head__title">
          Your questions
        </h2>
        {mine.length > 0 ? (
          <ul className="question-list" aria-label="Your questions">
            {mine.map((q) => (
              <li key={q.id}>
                <QuestionCard question={q} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="journey__note">Nothing yet. When you ask, your questions gather here.</p>
        )}
      </section>
    </div>
  );
}

function Stat({ value, label }: { value: number; label: string }) {
  return (
    <div className="journey-stat">
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}

const moodName = (id: MoodId) => moods.find((m) => m.id === id)!.name;
