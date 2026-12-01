import { useId } from "react";
import { Mascot } from "../../components/Mascot";
import { levelById, student, teacherById, type Question } from "../../data";
import { useNow } from "../../clock/clock";
import { useFeed } from "../../feed/FeedProvider";
import { formatAgo } from "../../feed/time";
import { useNav } from "../../nav/NavProvider";
import { useOncePerSession } from "../../session/SessionProvider";
import "./answer-banner.css";

/** The student's own question most recently answered by now, if any. */
export function latestAnswerForStudent(questions: readonly Question[], now: Date): Question | null {
  let best: Question | null = null;
  for (const q of questions) {
    if (q.author !== student.fullName || !q.answer) continue;
    const at = new Date(q.answer.answeredAt).getTime();
    if (at > now.getTime()) continue;
    if (!best || at > new Date(best.answer!.answeredAt).getTime()) best = q;
  }
  return best;
}

/**
 * Home's "Your question got an answer": a soft note about the student's latest
 * answered question. Shown once per session: reading it or dismissing it puts it away.
 */
export function AnswerBanner() {
  const now = useNow();
  const { questions, markAnswerRead } = useFeed();
  const { dispatch } = useNav();
  const [show, finish] = useOncePerSession("answer-banner");
  const titleId = useId();
  const question = latestAnswerForStudent(questions, now);
  if (!show || !question?.answer) return null;

  const teacher = teacherById(question.answer.teacherId);
  const level = levelById(question.level);
  const open = () => {
    finish();
    dispatch({ type: "openQuestion", questionId: question.id });
  };

  return (
    <div role="region" aria-labelledby={titleId} className="answer-banner">
      <span className="answer-banner__mascot" aria-hidden="true">
        <Mascot name={level.mascot} size={46} label="" bob={false} squashOnTap={false} expression="happy" />
      </span>
      <div className="answer-banner__text">
        <h2 id={titleId} className="answer-banner__title">
          Your question got an answer
        </h2>
        <p className="answer-banner__question">“{question.title}”</p>
        <p className="answer-banner__by">
          {teacher.name} replied {agoInSentence(formatAgo(question.answer.answeredAt, now))}
        </p>
        <button type="button" className="answer-banner__open" onClick={open}>
          Read the answer
          <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true">
            <path
              d="M6 3.5 10.5 8 6 12.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>
      <button
        type="button"
        className="answer-banner__dismiss icon-button"
        aria-label="Dismiss"
        onClick={() => {
          finish();
          markAnswerRead(question.id);
        }}
      >
        <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
          <path d="m3.5 3.5 7 7m0-7-7 7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      </button>
    </div>
  );
}

/** "Just now" reads lower-case mid-sentence; dates keep their capital ("2 Mar"), as on every card. */
const agoInSentence = (ago: string) => (ago === "Just now" ? "just now" : ago);
