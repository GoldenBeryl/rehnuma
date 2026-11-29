import { useEffect, useRef } from "react";
import { Mascot } from "../../components/Mascot";
import { levelById, mascotDisplayName, teacherById, type Question, type Teacher } from "../../data";
import { useNow } from "../../clock/clock";
import { useNav } from "../../nav/NavProvider";
import { topOverlay } from "../../nav/navigation";
import { useFeed } from "../../feed/FeedProvider";
import { formatAgo } from "../../feed/time";
import { VerifiedBadge } from "./VerifiedBadge";
import "./question.css";

/** The shared question detail overlay: question, level mascot, verified answer (or waiting note) and replies. */
export function QuestionDetailScreen() {
  const { state, dispatch } = useNav();
  const { getQuestion } = useFeed();
  const overlay = topOverlay(state);
  const question = overlay?.screen === "question" ? getQuestion(overlay.questionId) : undefined;
  const back = () => dispatch({ type: "back" });

  return (
    <div className="screen question-detail">
      <div className="top-bar">
        <button type="button" className="back-button" onClick={back}>
          <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
            <path d="M12.5 4.5 7 10l5.5 5.5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Back
        </button>
      </div>
      {question ? <QuestionBody question={question} /> : <Missing />}
    </div>
  );
}

function QuestionBody({ question }: { question: Question }) {
  const now = useNow();
  const titleRef = useRef<HTMLHeadingElement>(null);
  const level = levelById(question.level);

  // Move focus to the title so screen readers start at the question.
  useEffect(() => titleRef.current?.focus({ preventScroll: true }), []);

  return (
    <>
      <header className="card card--violet bg-pattern question-hero">
        <div className="question-hero__mascot">
          <Mascot name={level.mascot} size={84} label={`${mascotDisplayName[level.mascot]}, ${level.name} level`} />
        </div>
        <div className="question-hero__tags">
          <span className="label">{level.name}</span>
          {question.topic && <span className="question-hero__topic">{question.topic}</span>}
        </div>
        <h1 ref={titleRef} tabIndex={-1} className="question-hero__title">
          {question.title}
        </h1>
        {question.body && <p className="question-hero__body">{question.body}</p>}
        <p className="question-hero__by">
          {question.author} · {formatAgo(question.askedAt, now)}
        </p>
      </header>

      {question.answer ? (
        <Answer teacher={teacherById(question.answer.teacherId)} text={question.answer.text} ago={formatAgo(question.answer.answeredAt, now)} />
      ) : (
        <section className="card waiting" aria-label="Answer">
          <span className="label label--pink">Waiting for an answer</span>
          <p className="waiting__body">
            {level.name} teachers usually reply within a day. We'll show their answer here, marked with a verified badge.
          </p>
        </section>
      )}

      <section className="replies" aria-labelledby="replies-title">
        <h2 id="replies-title" className="section-head__title">
          Replies <span className="replies__count">{question.replies.length}</span>
        </h2>
        {question.replies.length > 0 ? (
          <ul className="replies__list">
            {question.replies.map((r) => (
              <li key={r.id} className="reply">
                <span className="avatar" aria-hidden="true">
                  {initials(r.author)}
                </span>
                <div className="reply__main">
                  <p className="reply__who">
                    <span className="reply__name">{r.author}</span>
                    {r.teacherId && <VerifiedBadge compact />}
                    <span className="reply__time">{formatAgo(r.at, now)}</span>
                  </p>
                  <p className="reply__text">{r.text}</p>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="replies__empty">No replies yet.</p>
        )}
      </section>
    </>
  );
}

function Answer({ teacher, text, ago }: { teacher: Teacher; text: string; ago: string }) {
  return (
    <section className="card answer" aria-labelledby="answer-title">
      <h2 id="answer-title" className="eyebrow">
        Answer
      </h2>
      <div className="answer__who">
        <span className="avatar avatar--teacher" aria-hidden="true">
          {initials(teacher.name)}
        </span>
        <div>
          <p className="answer__name">{teacher.name}</p>
          <p className="answer__role">
            {teacher.role} · {ago}
          </p>
        </div>
      </div>
      <VerifiedBadge />
      <p className="answer__text">{text}</p>
    </section>
  );
}

function Missing() {
  return (
    <div className="empty-state" role="status">
      <p className="empty-state__title">This question isn't available</p>
      <p className="empty-state__body">It may have been removed. Go back to keep browsing.</p>
    </div>
  );
}

const initials = (name: string) =>
  name
    .replace(/^(Dr|Prof|Mr|Ms|Mrs)\.\s+/, "")
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
