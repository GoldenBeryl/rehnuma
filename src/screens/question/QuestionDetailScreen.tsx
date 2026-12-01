import { useEffect, useId, useRef, useState, type KeyboardEvent, type RefObject } from "react";
import { Mascot } from "../../components/Mascot";
import { Dialog } from "../../components/Dialog";
import { levelById, seedWonderedSame, teacherById, type Question, type Teacher, type VoiceNote } from "../../data";
import { VoiceNotePlayer } from "../../voice/VoiceNotePlayer";
import { useNow } from "../../clock/clock";
import { useNav } from "../../nav/NavProvider";
import { topOverlay } from "../../nav/navigation";
import { useFeed } from "../../feed/FeedProvider";
import { formatAgo } from "../../feed/time";
import { useToast } from "../../toast/ToastProvider";
import { VerifiedBadge } from "./VerifiedBadge";
import { TypingDots } from "./TypingDots";
import { backToCard } from "../../motion/viewTransition";
import { useConnectivity } from "../../connectivity/ConnectivityProvider";
import { useHasScrolled, useScrolledPast } from "../../hooks/useScrolledPast";
import { OfficeHours, TeacherAvatar } from "./TeacherBits";
import { QuestionProgress } from "./QuestionProgress";
import "./question.css";
import "./teacher-bits.css";

/** The shared question detail overlay: question, level mascot, verified answer (or waiting note) and replies. */
export function QuestionDetailScreen() {
  const { state, dispatch } = useNav();
  const { getQuestion } = useFeed();
  const overlay = topOverlay(state);
  const question = overlay?.screen === "question" ? getQuestion(overlay.questionId) : undefined;
  const back = () => backToCard(question?.id ?? null, () => dispatch({ type: "back" }));
  const heroRef = useRef<HTMLElement>(null);
  const titlePassed = useScrolledPast(heroRef);
  const barRef = useRef<HTMLDivElement>(null);
  const scrolled = useHasScrolled(barRef);

  return (
    <div className="screen question-detail">
      <div ref={barRef} className="top-bar top-bar--sticky" data-scrolled={scrolled || undefined} data-titled={titlePassed || undefined}>
        <button type="button" className="back-button" onClick={back}>
          <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
            <path d="M12.5 4.5 7 10l5.5 5.5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Back
        </button>
        {question && (
          <span className="top-bar__title" aria-hidden="true">
            {question.title}
          </span>
        )}
        {question && <MoreMenu question={question} />}
      </div>
      {question ? <QuestionBody question={question} heroRef={heroRef} /> : <Missing />}
    </div>
  );
}

/** `heroRef` is the question title: it takes focus on open, and the top bar shows a compact title once it scrolls away. */
function QuestionBody({ question, heroRef }: { question: Question; heroRef: RefObject<HTMLElement | null> }) {
  const now = useNow();
    const level = levelById(question.level);

  // Move focus to the title so screen readers start at the question.
  useEffect(() => heroRef.current?.focus({ preventScroll: true }), [heroRef]);
  // Opening your own answered question counts as reading the answer.
  const { markAnswerRead } = useFeed();
  useEffect(() => {
    if (question.mine && question.answer) markAnswerRead(question.id);
  }, [question.id, question.mine, question.answer, markAnswerRead]);

  return (
    <>
      <header className="card card--violet bg-pattern question-hero">
        <div className="question-hero__mascot">
          <Mascot name={level.mascot} size={84} label={`${level.name} level`} />
        </div>
        <div className="question-hero__tags">
          <span className="label">{level.name}</span>
          {question.topic && <span className="question-hero__topic">{question.topic}</span>}
        </div>
        <h1 ref={heroRef as RefObject<HTMLHeadingElement>} tabIndex={-1} className="question-hero__title">
          {question.title}
        </h1>
        {question.body && <p className="question-hero__body">{question.body}</p>}
        <p className="question-hero__by">
          {question.author} · {formatAgo(question.askedAt, now)}
        </p>
        <WonderedSame question={question} />
      </header>

      {question.mine && <QuestionProgress question={question} />}

      {question.answer ? (
        <Answer
          questionId={question.id}
          teacher={teacherById(question.answer.teacherId)}
          text={question.answer.text}
          voice={question.answer.voice}
          ago={formatAgo(question.answer.answeredAt, now)}
        />
      ) : (
        <Waiting question={question} />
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

function Answer({ questionId, teacher, text, voice, ago }: { questionId: string; teacher: Teacher; text: string; voice?: VoiceNote; ago: string }) {
  return (
    <section className="card answer" aria-labelledby="answer-title">
      <h2 id="answer-title" className="eyebrow">
        Answer
      </h2>
      <div className="answer__who">
        <TeacherAvatar teacher={teacher} />
        <div>
          <p className="answer__name">{teacher.name}</p>
          <p className="answer__role">
            {teacher.role} · {ago}
          </p>
        </div>
      </div>
      <VerifiedBadge />
      {voice && <VoiceNotePlayer note={voice} from={teacher.name} />}
      {voice && <p className="voice-note__transcript-label">Transcript</p>}
      <p className="answer__text">{text}</p>
      <p className="answer__signoff">{teacher.signOff}</p>
      <OfficeHours teacher={teacher} />
      <Reactions questionId={questionId} />
      <div className="answer__actions">
        <span className="office-hours">{teacher.replyTime}</span>
        <SendThanks questionId={questionId} teacher={teacher} />
      </div>
    </section>
  );
}

/** The fixed set of reactions on an answer, with counts. Tapping one adds or takes back yours. */
function Reactions({ questionId }: { questionId: string }) {
  const { reactionsFor, toggleReaction } = useFeed();
  return (
    <div className="reactions" role="group" aria-label="Reactions">
      {reactionsFor(questionId).map((r) => (
        <button
          key={r.id}
          type="button"
          className="reaction"
          aria-pressed={r.mine}
          aria-label={`${r.label}, ${r.count} people${r.mine ? ". You reacted." : ""}`}
          onClick={() => toggleReaction(questionId, r.id)}
        >
          <span className="reaction__emoji" aria-hidden="true">
            {r.emoji}
          </span>
          <span aria-hidden="true">{r.count}</span>
        </button>
      ))}
    </div>
  );
}

function SendThanks({ questionId, teacher }: { questionId: string; teacher: Teacher }) {
  const { thanked, sendThanks } = useFeed();
  const toast = useToast();
  const sent = thanked(questionId);
  return (
    <button
      type="button"
      className="thanks-button"
      aria-disabled={sent}
      onClick={() => {
        if (sent) return;
        sendThanks(questionId);
        toast.show({ title: `${teacher.shortName} will see your thanks 💜` });
      }}
    >
      <span aria-hidden="true">{sent ? "💜" : "🙏"}</span>
      {sent ? "Thanks sent" : "Send thanks"}
    </button>
  );
}

/** "11 students in 4B wondered the same": a quiet reminder you're not the only one. */
function WonderedSame({ question }: { question: Question }) {
  const n = seedWonderedSame[question.id];
  if (!n) return null;
  const where = question.section ? ` in ${question.section}` : "";
  return (
    <p className="wondered">
      <span className="wondered__dots" aria-hidden="true">
        <span />
        <span />
        <span />
      </span>
      {`${n} students${where} wondered the same`}
    </p>
  );
}

const REPORT_REASONS = [
  { value: "harassment", label: "Harassment or bullying" },
  { value: "misinformation", label: "Misinformation" },
  { value: "not-appropriate", label: "Not appropriate for Rehnuma" },
  { value: "other", label: "Something else" },
] as const;

type MenuAction = "report" | "edit" | "take-back";

/**
 * The top bar's More button: a small menu. Your own unanswered question can be
 * edited or taken back; anyone else's can be reported. Your answered question
 * has nothing to change, so no menu.
 */
function MoreMenu({ question }: { question: Question }) {
  const [open, setOpen] = useState(false);
  const [dialog, setDialog] = useState<MenuAction | null>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLUListElement>(null);

  const items: { action: MenuAction; icon: string; label: string }[] = question.mine
    ? question.answer
      ? []
      : [
          { action: "edit", icon: "✏️", label: "Edit question" },
          { action: "take-back", icon: "↩️", label: "Take back question" },
        ]
    : [{ action: "report", icon: "🚩", label: "Report question" }];

  useEffect(() => {
    if (open) menuRef.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus();
  }, [open]);

  if (items.length === 0) return null;

  const close = () => {
    setOpen(false);
    buttonRef.current?.focus();
  };

  const onMenuKey = (e: KeyboardEvent) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const all = [...(menuRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? [])];
      const at = all.indexOf(document.activeElement as HTMLElement);
      all[(at + (e.key === "ArrowDown" ? 1 : -1) + all.length) % all.length]?.focus();
      return;
    }
    if (e.key === "Escape" || e.key === "Tab") {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
      }
      close();
    }
  };

  return (
    <div className="more">
      <button
        ref={buttonRef}
        type="button"
        className="icon-button"
        aria-label="More"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => (open ? close() : setOpen(true))}
      >
        <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
          <circle cx="4.5" cy="10" r="1.6" fill="currentColor" />
          <circle cx="10" cy="10" r="1.6" fill="currentColor" />
          <circle cx="15.5" cy="10" r="1.6" fill="currentColor" />
        </svg>
      </button>
      {open && (
        <ul ref={menuRef} className="more__menu" role="menu" aria-label="More" onKeyDown={onMenuKey}>
          {items.map((item) => (
            <li key={item.action} role="none">
              <button
                type="button"
                role="menuitem"
                className="more__item"
                onClick={() => {
                  // Focus goes back to More first, so the dialog returns it there when it closes.
                  close();
                  setDialog(item.action);
                }}
              >
                <span aria-hidden="true">{item.icon}</span>
                {item.label}
              </button>
            </li>
          ))}
        </ul>
      )}
      {dialog === "report" && <ReportDialog onClose={() => setDialog(null)} />}
      {dialog === "edit" && <EditDialog question={question} onClose={() => setDialog(null)} />}
      {dialog === "take-back" && <TakeBackDialog question={question} onClose={() => setDialog(null)} />}
    </div>
  );
}

function EditDialog({ question, onClose }: { question: Question; onClose: () => void }) {
  const { edit } = useFeed();
  const toast = useToast();
  const [title, setTitle] = useState(question.title);
  const [body, setBody] = useState(question.body);
  const titleId = useId();
  const bodyId = useId();
  return (
    <Dialog title="Edit your question" description="Teachers see the new wording straight away." onDismiss={onClose}>
      <form
        className="edit-question"
        onSubmit={(e) => {
          e.preventDefault();
          if (!title.trim()) return;
          edit(question.id, { title, body });
          onClose();
          toast.show({ title: "Question updated" });
        }}
      >
        <label htmlFor={titleId} className="edit-question__label">
          Your question
        </label>
        <textarea id={titleId} rows={3} maxLength={280} value={title} onChange={(e) => setTitle(e.target.value)} />
        <label htmlFor={bodyId} className="edit-question__label">
          Details (optional)
        </label>
        <textarea id={bodyId} rows={3} maxLength={1000} value={body} onChange={(e) => setBody(e.target.value)} />
        <div className="dialog__actions">
          <button type="button" className="dialog__button" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="dialog__button dialog__button--primary" disabled={!title.trim()}>
            Save
          </button>
        </div>
      </form>
    </Dialog>
  );
}

function TakeBackDialog({ question, onClose }: { question: Question; onClose: () => void }) {
  const { remove } = useFeed();
  const { dispatch } = useNav();
  const toast = useToast();
  const keepRef = useRef<HTMLButtonElement>(null);
  return (
    <Dialog
      role="alertdialog"
      title="Take back your question?"
      description="It will be removed for everyone, along with any replies."
      onDismiss={onClose}
      initialFocus={keepRef}
    >
      <div className="dialog__actions">
        <button ref={keepRef} type="button" className="dialog__button" onClick={onClose}>
          Keep it
        </button>
        <button
          type="button"
          className="dialog__button dialog__button--primary"
          onClick={() => {
            onClose();
            dispatch({ type: "back" });
            remove(question.id);
            toast.show({ title: "Your question is taken back" });
          }}
        >
          Take back
        </button>
      </div>
    </Dialog>
  );
}

function ReportDialog({ onClose }: { onClose: () => void }) {
  const [reason, setReason] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const toast = useToast();

  return (
    <Dialog title="Report this question" description="Only the Rehnuma moderators will see this." onDismiss={onClose}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!reason) return;
          onClose();
          toast.show({ title: "Report sent. Thanks for keeping Rehnuma kind." });
        }}
      >
        <fieldset className="report__reasons" role="radiogroup" aria-label="What's wrong?">
          <legend>What's wrong?</legend>
          {REPORT_REASONS.map((r) => (
            <label key={r.value} className="report__reason">
              <input type="radio" name="report-reason" value={r.value} checked={reason === r.value} onChange={() => setReason(r.value)} />
              {r.label}
            </label>
          ))}
        </fieldset>
        <label className="report__note">
          Anything else? (optional)
          <textarea value={note} onChange={(e) => setNote(e.target.value)} maxLength={300} />
        </label>
        <div className="dialog__actions">
          <button type="button" className="dialog__button" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="dialog__button dialog__button--primary" disabled={!reason}>
            Send report
          </button>
        </div>
      </form>
    </Dialog>
  );
}

/** Hours before the asker may send one gentle nudge. */
const NUDGE_AFTER_HOURS = 24;

/**
 * An unanswered question: who has seen it, whether they're writing, and, for
 * your own question after a day, one gentle nudge.
 */
function Waiting({ question }: { question: Question }) {
  if (question.pending) return <NotSentYet />;
  return <WaitingForAnswer question={question} />;
}

/** Asked while offline: say plainly what happened and offer Retry. */
function NotSentYet() {
  const { online } = useConnectivity();
  const { sendPending } = useFeed();
  const toast = useToast();
  return (
    <section className="card waiting" aria-label="Answer">
      <span className="label">Not sent yet</span>
      <p className="waiting__body">
        You were offline when you asked, so it's saved on your phone. It posts by itself as soon as you're back online.
      </p>
      <button
        type="button"
        className="pill-button pill-button--primary waiting__retry"
        onClick={() => {
          if (!online) {
            toast.show({ title: "Still offline", detail: "We'll keep it safe and try again when you're connected." });
            return;
          }
          sendPending();
          toast.show({ title: "Posted", detail: "Teachers can see it now." });
        }}
      >
        Retry now
      </button>
    </section>
  );
}

function WaitingForAnswer({ question }: { question: Question }) {
  const now = useNow();
  const { nudged, nudge } = useFeed();
  const toast = useToast();
  const level = levelById(question.level);
  const activity = question.activity;
  const seer = activity ? teacherById(activity.seenBy) : null;
  const hoursWaiting = (now.getTime() - new Date(question.askedAt).getTime()) / 3_600_000;
  const canNudge = question.mine && hoursWaiting >= NUDGE_AFTER_HOURS;
  const sent = nudged(question.id);

  return (
    <section className="card waiting" aria-label="Answer">
      <span className="label label--pink">Waiting for an answer</span>
      {seer && activity ? (
        <div className="waiting__presence">
          <p className="waiting__seen">
            <EyeIcon />
            Seen by {seer.name} · {formatAgo(activity.seenAt, now)}
          </p>
          {activity.writing && (
            <p className="waiting__writing">
              <TypingDots />
              {`${seer.shortName} is writing an answer`}
            </p>
          )}
        </div>
      ) : (
        <p className="waiting__seen">
          <EyeIcon />
          Not seen yet
        </p>
      )}
      <p className="waiting__body">
        {level.name} teachers usually reply within a day. We'll show their answer here, marked with a verified badge.
      </p>
      {canNudge && (
        <div className="waiting__nudge">
          <p className="waiting__nudge-text">
            <strong>Still stuck?</strong> Send {level.name} teachers one quiet reminder. Nobody sees who nudged.
          </p>
          <button
            type="button"
            className="pill-button"
            aria-disabled={sent}
            onClick={() => {
              if (sent) return;
              nudge(question.id);
              toast.show({ title: `We'll send ${level.name} teachers one quiet reminder.` });
            }}
          >
            {sent ? "Nudged · we'll let you know" : "Nudge gently"}
          </button>
        </div>
      )}
    </section>
  );
}

function EyeIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
      <path d="M1.5 8S4 3.5 8 3.5 14.5 8 14.5 8 12 12.5 8 12.5 1.5 8 1.5 8Z" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
      <circle cx="8" cy="8" r="2" fill="currentColor" />
    </svg>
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
