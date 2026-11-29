import { useId, type CSSProperties } from "react";
import { teacherById, type Question } from "../../data";
import { useNow } from "../../clock/clock";
import { formatAgo } from "../../feed/time";
import "./question-progress.css";

export type ProgressStepId = "sent" | "seen" | "writing" | "answered";

export interface ProgressStep {
  id: ProgressStepId;
  label: string;
  /** Under the label: when it happened, or who. Empty for steps still to come. */
  detail: string;
  done: boolean;
}

/**
 * Where the student's own question is: Sent → Seen → Writing → Answered.
 * An answer completes every step, even if nobody was seen "writing" first.
 * Asked offline, nothing is done yet: it's saved on the phone.
 */
export function progressSteps(question: Question, now: Date): ProgressStep[] {
  const { answer, activity, pending } = question;
  const seer = activity ? teacherById(activity.seenBy) : null;
  const answerer = answer ? teacherById(answer.teacherId) : null;
  return [
    {
      id: "sent",
      label: pending ? "Not sent" : "Sent",
      detail: pending ? "Saved on your phone" : formatAgo(question.askedAt, now),
      done: !pending,
    },
    {
      id: "seen",
      label: "Seen",
      detail: seer && activity ? `${seer.shortName} · ${formatAgo(activity.seenAt, now)}` : answerer ? answerer.shortName : "",
      done: Boolean(activity || answer),
    },
    {
      id: "writing",
      label: "Writing",
      detail: activity?.writing && seer && !answer ? `${seer.shortName} now` : "",
      done: Boolean(activity?.writing || answer),
    },
    {
      id: "answered",
      label: "Answered",
      detail: answer ? formatAgo(answer.answeredAt, now) : "",
      done: Boolean(answer),
    },
  ];
}

/**
 * A step tracker on the student's own question, so waiting has a visible shape.
 * The step in progress is marked as the current one for screen readers too.
 */
export function QuestionProgress({ question }: { question: Question }) {
  const now = useNow();
  const titleId = useId();
  const steps = progressSteps(question, now);
  const doneCount = steps.filter((s) => s.done).length;
  // "Writing" is in progress while it's happening; otherwise the current step is the next one to come.
  const current = steps.findIndex((s) => !s.done);
  const active = question.activity?.writing && !question.answer ? 2 : current;

  return (
    <section className="card progress" aria-labelledby={titleId}>
      <div className="progress__head">
        <h2 id={titleId} className="eyebrow">
          Your question
        </h2>
        <span className="progress__count">
          {doneCount} of {steps.length}
        </span>
      </div>
      <ol className="progress__steps" style={{ "--done": Math.max(doneCount - 1, 0) / (steps.length - 1) } as CSSProperties}>
        {steps.map((s, i) => (
          <li
            key={s.id}
            className="progress__step"
            data-done={s.done || undefined}
            data-active={i === active || undefined}
            aria-current={i === active ? "step" : undefined}
          >
            <span className="progress__dot" aria-hidden="true">
              {s.done && i !== active ? <Tick /> : null}
            </span>
            <span className="progress__label">
              {s.label}
              <span className="visually-hidden">{s.done ? ", done" : i === active ? ", in progress" : ", to come"}</span>
            </span>
            {s.detail && <span className="progress__detail">{s.detail}</span>}
          </li>
        ))}
      </ol>
    </section>
  );
}

function Tick() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12">
      <path d="M2.5 6.2 5 8.5l4.5-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
