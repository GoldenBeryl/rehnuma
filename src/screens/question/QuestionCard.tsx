import { useId } from "react";
import { Mascot } from "../../components/Mascot";
import { levelById, teacherById, type Question } from "../../data";
import { useNow } from "../../clock/clock";
import { useNav } from "../../nav/NavProvider";
import { formatAgo } from "../../feed/time";
import { VerifiedBadge } from "./VerifiedBadge";
import { TypingDots } from "./TypingDots";
import "./question.css";

/**
 * One question in a list (Discover feed, Home "For you", search results).
 * The whole card is one button, named by the question's title, that opens its detail.
 */
export function QuestionCard({ question }: { question: Question }) {
  const { dispatch } = useNav();
  const now = useNow();
  const titleId = useId();
  const metaId = useId();
  const level = levelById(question.level);
  const teacher = question.answer ? teacherById(question.answer.teacherId) : null;
  const snippet = question.answer?.text ?? question.body;

  return (
    <button
      type="button"
      className="question-card"
      aria-labelledby={titleId}
      aria-describedby={metaId}
      onClick={() => dispatch({ type: "openQuestion", questionId: question.id })}
    >
      <span className="question-card__top">
        <span className="question-card__avatar" aria-hidden="true">
          <Mascot name={level.mascot} size={34} label="" bob={false} squashOnTap={false} />
        </span>
        <span className="question-card__level label">{level.name}</span>
        {question.topic && <span className="question-card__topic">{question.topic}</span>}
        <span className="question-card__time">{formatAgo(question.askedAt, now)}</span>
      </span>
      <span id={titleId} className="question-card__title">
        {question.title}
      </span>
      {snippet && <span className="question-card__snippet">{snippet}</span>}
      <span id={metaId} className="question-card__meta">
        {teacher ? (
          <>
            <span className="question-card__answered">Answered by {teacher.name}</span>
            <VerifiedBadge compact />
          </>
        ) : (
          <>
            <span className="question-card__waiting label label--pink">Waiting for an answer</span>
            {question.activity?.writing && (
              <span className="question-card__writing">
                <TypingDots /> {teacherById(question.activity.seenBy).shortName} is writing…
              </span>
            )}
          </>
        )}
        {question.replies.length > 0 && (
          <span className="question-card__replies">
            {question.replies.length} {question.replies.length === 1 ? "reply" : "replies"}
          </span>
        )}
      </span>
    </button>
  );
}
