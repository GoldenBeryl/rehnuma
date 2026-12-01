import { useEffect, useRef } from "react";
import { seedWonderedSame, type Question } from "../../data";
import { useFeed } from "../../feed/FeedProvider";
import { useNav } from "../../nav/NavProvider";
import { QuestionCard } from "../question/QuestionCard";
import "./my-questions.css";

/**
 * Every question the student asked (anonymous ones too), newest first, opened from
 * Profile → Your questions. Each card opens the question; under it, how people
 * responded: reactions on the answer, thanks sent, and who wondered the same.
 */
export function MyQuestionsScreen() {
  const { dispatch } = useNav();
  const { questions, reactionsFor } = useFeed();
  const titleRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => titleRef.current?.focus({ preventScroll: true }), []);

  const mine = questions.filter((q) => q.mine);
  const answered = mine.filter((q) => q.answer).length;
  const reacts = mine.reduce((sum, q) => sum + (q.answer ? reactionsFor(q.id).reduce((n, r) => n + r.count, 0) : 0), 0);

  return (
    <div className="screen my-questions">
      <div className="top-bar">
        <button type="button" className="back-button" onClick={() => dispatch({ type: "back" })}>
          <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
            <path d="M12.5 4.5 7 10l5.5 5.5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Back
        </button>
      </div>
      <header className="my-questions__header">
        <h1 ref={titleRef} tabIndex={-1} className="screen-header__title my-questions__title">
          Your questions
        </h1>
        {mine.length > 0 && (
          <p className="my-questions__summary">
            {mine.length} asked · {answered} answered · {reacts} {reacts === 1 ? "reaction" : "reactions"}
          </p>
        )}
      </header>

      {mine.length === 0 ? (
        <div className="my-questions__empty">
          <p>You haven't asked anything yet. No question is too small.</p>
          <button type="button" className="pill-button pill-button--primary" onClick={() => dispatch({ type: "openAsk" })}>
            Ask a question
          </button>
        </div>
      ) : (
        <ul className="my-questions__list">
          {mine.map((q) => (
            <li key={q.id} className="my-question">
              <QuestionCard question={q} />
              <Responses question={q} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** Under each card: reactions on the answer, thanks, and how many wondered the same. */
function Responses({ question }: { question: Question }) {
  const { reactionsFor, thanked } = useFeed();
  const wondered = seedWonderedSame[question.id];
  const tallies = question.answer ? reactionsFor(question.id).filter((r) => r.count > 0) : [];

  return (
    <div className="my-question__responses">
      {question.answer ? (
        tallies.length > 0 ? (
          <ul className="my-question__reacts" aria-label="Reactions to the answer">
            {tallies.map((r) => (
              <li key={r.id} data-mine={r.mine || undefined}>
                <span aria-hidden="true">{r.emoji}</span>
                <span className="visually-hidden">{r.label}:</span> {r.count}
              </li>
            ))}
          </ul>
        ) : (
          <span>No reactions yet</span>
        )
      ) : (
        <span>Reactions show once it's answered</span>
      )}
      {question.answer && thanked(question.id) && <span className="my-question__thanks">Thanks sent 💜</span>}
      {wondered ? <span>{wondered} wondered the same</span> : null}
    </div>
  );
}
