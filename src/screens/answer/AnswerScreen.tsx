import { useEffect, useId, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { levelById, seedWonderedSame, teacherById, type Question, type Teacher } from "../../data";
import { useNow } from "../../clock/clock";
import { useNav } from "../../nav/NavProvider";
import { topOverlay } from "../../nav/navigation";
import { useFeed } from "../../feed/FeedProvider";
import { formatAgo } from "../../feed/time";
import { useToast } from "../../toast/ToastProvider";
import { Dialog } from "../../components/Dialog";
import { VerifiedBadge } from "../question/VerifiedBadge";
import { OfficeHours, TeacherAvatar } from "../question/TeacherBits";
import "../ask/ask.css";
import "../question/question.css";
import "./answer.css";

/** How long "Posting…" shows, as on the student side. */
export const ANSWER_POSTING_MS = 600;
/** An answer shorter than this is probably a "yes" that needs a reason. */
export const ANSWER_MIN = 20;
const ANSWER_MAX = 2000;

/** One-tap openings teachers use all the time (accelerators for frequent answerers). */
const starters = ["Good question.", "Short answer: yes.", "Short answer: no.", "Come to my office hours and we'll sort it out."];

/**
 * Teacher side (prototype): a verified teacher answers one question. Opening it
 * marks the question "Seen"; typing marks it "Writing", so the student's tracker
 * moves while they wait. Posting sends the answer and notifies the asker.
 */
export function AnswerScreen() {
  const { state, dispatch } = useNav();
  const { getQuestion } = useFeed();
  const overlay = topOverlay(state);
  const question = overlay?.screen === "answer" ? getQuestion(overlay.questionId) : undefined;
  const teacher = overlay?.screen === "answer" ? teacherById(overlay.teacherId) : undefined;

  if (!question || !teacher) {
    return (
      <div className="screen answer-screen">
        <BackBar onBack={() => dispatch({ type: "back" })} />
        <div className="empty-state" role="status">
          <p className="empty-state__title">This question isn't available</p>
          <p className="empty-state__body">It may have been taken back by the student.</p>
        </div>
      </div>
    );
  }
  return <AnswerForm key={question.id} question={question} teacher={teacher} />;
}

function AnswerForm({ question, teacher }: { question: Question; teacher: Teacher }) {
  const now = useNow();
  const { dispatch } = useNav();
  const { markSeen, answer } = useFeed();
  const toast = useToast();
  const level = levelById(question.level);
  const [text, setText] = useState("");
  const [tried, setTried] = useState(false);
  const [posting, setPosting] = useState(false);
  const [confirmLeave, setConfirmLeave] = useState(false);
  const textRef = useRef<HTMLTextAreaElement>(null);
  const keepRef = useRef<HTMLButtonElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const textId = useId();
  const hintId = useId();
  const errorId = useId();
  const titleId = useId();
  const alreadyAnswered = Boolean(question.answer);

  // Opening the question is what "Seen" means to the student.
  useEffect(() => {
    if (!alreadyAnswered) markSeen(question.id, teacher.id, false);
  }, [alreadyAnswered, markSeen, question.id, teacher.id]);

  // Writing starts with the first character, and stops if the field is emptied.
  const writing = text.trim().length > 0;
  useEffect(() => {
    if (!alreadyAnswered && !posting) markSeen(question.id, teacher.id, writing);
  }, [writing, alreadyAnswered, posting, markSeen, question.id, teacher.id]);

  useEffect(() => () => clearTimeout(timer.current), []);

  const length = text.trim().length;
  const problem = length === 0 ? "Write your answer first." : length < ANSWER_MIN ? `A little more, please: at least ${ANSWER_MIN} characters, so the student gets a reason too.` : null;

  const leave = () => {
    if (posting) return;
    if (writing) {
      setConfirmLeave(true);
      return;
    }
    dispatch({ type: "back" });
  };

  const discard = () => {
    flushSync(() => setConfirmLeave(false));
    markSeen(question.id, teacher.id, false);
    dispatch({ type: "back" });
  };

  const submit = () => {
    if (posting) return;
    if (problem) {
      setTried(true);
      textRef.current?.focus();
      return;
    }
    setPosting(true);
    timer.current = setTimeout(() => {
      answer(question.id, teacher.id, text);
      dispatch({ type: "back" });
      toast.show({
        title: "Answer posted",
        detail: `${question.anonymous ? "The student" : question.author.split(" ")[0]} gets a notification now.`,
        action: { label: "View", onAction: () => dispatch({ type: "openQuestion", questionId: question.id }) },
      });
    }, ANSWER_POSTING_MS);
  };

  const wondered = seedWonderedSame[question.id];

  return (
    <div className="screen answer-screen">
      <BackBar onBack={leave} />

      <div className="answer-screen__as" role="note">
        <span className="label label--blue">Teacher view · prototype</span>
        <div className="answer-screen__who">
          <TeacherAvatar teacher={teacher} size={40} />
          <div>
            <p className="answer-screen__name">
              Answering as {teacher.name} <VerifiedBadge compact />
            </p>
            <p className="answer-screen__role">{teacher.role}</p>
          </div>
        </div>
      </div>

      <section className="card answer-screen__question" aria-labelledby={titleId}>
        <div className="question-hero__tags">
          <span className="label">{level.name}</span>
          {question.topic && <span className="answer-screen__topic">{question.topic}</span>}
        </div>
        <h1 id={titleId} className="answer-screen__title">
          {question.title}
        </h1>
        {question.body && <p className="answer-screen__body">{question.body}</p>}
        <p className="answer-screen__meta">
          {question.author}
          {question.section ? ` · ${question.section}` : ""} · {formatAgo(question.askedAt, now)}
          {wondered ? ` · ${wondered} wondered the same` : ""}
        </p>
      </section>

      {alreadyAnswered ? (
        <p className="answer-screen__done" role="status">
          This question already has an answer.
        </p>
      ) : (
        <form
          className="answer-screen__form"
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
          noValidate
        >
          <label htmlFor={textId} className="ask__legend">
            Your answer
          </label>
          <div className="answer-screen__starters" role="group" aria-label="Start with">
            {starters.map((s) => (
              <button
                key={s}
                type="button"
                className="answer-screen__starter"
                onClick={() => {
                  const next = text.trim() ? `${text.trimEnd()} ${s}` : s;
                  setText(next.slice(0, ANSWER_MAX));
                  textRef.current?.focus();
                }}
              >
                {s}
              </button>
            ))}
          </div>
          <textarea
            ref={textRef}
            id={textId}
            className="ask__text answer-screen__text"
            rows={6}
            maxLength={ANSWER_MAX}
            placeholder="Answer the way you would in office hours: the short answer first, then why."
            value={text}
            onChange={(e) => setText(e.target.value)}
            aria-invalid={(tried && Boolean(problem)) || undefined}
            aria-describedby={tried && problem ? `${errorId} ${hintId}` : hintId}
          />
          {tried && problem && (
            <p id={errorId} className="ask__error" role="alert">
              {problem}
            </p>
          )}
          <div id={hintId} className="answer-screen__hint">
            <p>Students see it with your verified badge, then your sign-off and office hours:</p>
            <p className="answer-screen__signoff">{teacher.signOff}</p>
            <OfficeHours teacher={teacher} />
          </div>

          <div className="ask__footer answer-screen__footer">
            <span className="ask__as">{length > 0 ? `${length} characters` : "Not started"}</span>
            <button type="submit" className="ask__post" data-ready={!problem} disabled={posting} aria-busy={posting || undefined}>
              {posting ? (
                <>
                  <span className="ask__spinner" aria-hidden="true" />
                  Posting…
                </>
              ) : (
                "Post answer"
              )}
            </button>
          </div>
        </form>
      )}

      {confirmLeave && (
        <Dialog
          role="alertdialog"
          title="Discard your answer?"
          description="What you've written won't be saved, and the student will stop seeing that you're writing."
          onDismiss={() => setConfirmLeave(false)}
          initialFocus={keepRef}
        >
          <div className="dialog__actions">
            <button ref={keepRef} type="button" className="dialog__button" onClick={() => setConfirmLeave(false)}>
              Keep writing
            </button>
            <button type="button" className="dialog__button dialog__button--primary" onClick={discard}>
              Discard
            </button>
          </div>
        </Dialog>
      )}
    </div>
  );
}

function BackBar({ onBack }: { onBack: () => void }) {
  return (
    <div className="top-bar">
      <button type="button" className="back-button" onClick={onBack}>
        <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
          <path d="M12.5 4.5 7 10l5.5 5.5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        Back
      </button>
    </div>
  );
}
