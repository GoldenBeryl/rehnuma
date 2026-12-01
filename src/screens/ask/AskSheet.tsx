import { useCallback, useEffect, useId, useRef, useState, type RefObject } from "react";
import { flushSync } from "react-dom";
import { Sheet } from "../../components/Sheet";
import { Mascot } from "../../components/Mascot";
import { Dialog } from "../../components/Dialog";
import { DictateButton } from "../../voice/DictateButton";
import { EmojiButton } from "../../components/EmojiPicker";
import { useNav } from "../../nav/NavProvider";
import { levelById, levels, student, timetable, type LevelId, type Question } from "../../data";
import { useFeed } from "../../feed/FeedProvider";
import { ANONYMOUS_NAME, isAnswered, similarQuestions } from "../../feed/feed";
import { useOncePerSession } from "../../session/SessionProvider";
import { useToast } from "../../toast/ToastProvider";
import { WhoToAsk } from "./WhoToAsk";
import { Switch } from "../../components/Switch";
import { identifyingDetails, listOf } from "../../feed/privacy";
import { useConnectivity } from "../../connectivity/ConnectivityProvider";
import "./ask.css";

/** How long "Posting…" shows before the question lands. Long enough to read, short enough not to wait. */
export const POSTING_MS = 600;
const TITLE_MAX = 280;
const BODY_MAX = 1000;

/**
 * The whole ask flow: the sheet while Ask is open, and the "Posted to <Level>"
 * toast after posting, with Undo. The first question of the session gets a
 * warmer toast and a little hop from the level's mascot.
 */
export function AskFlow() {
  const { state } = useNav();
  const { remove } = useFeed();
  const toast = useToast();
  const postedBefore = useRef(false);
  // A draft set aside to look at a similar question comes back when Ask opens again.
  const draft = useRef<Draft | null>(null);

  const onPosted = (question: Question) => {
    draft.current = null;
    const level = levelById(question.level);
    const first = !postedBefore.current;
    postedBefore.current = true;
    const undo = {
      label: "Undo",
      onAction: () => {
        remove(question.id);
        toast.show({ title: "Okay, your question is taken back" });
      },
    };
    if (question.pending) {
      toast.show({
        title: "Saved on your phone",
        detail: "It'll post as soon as you're back online.",
        action: undo,
      });
      return;
    }
    toast.show(
      first
        ? {
            title: "You asked your first question 🎉",
            detail: `Posted to ${level.name}`,
            mascot: level.mascot,
            action: undo,
          }
        : { title: `Posted to ${level.name}`, action: undo },
    );
  };

  return state.askOpen ? (
    <AskSheet
      onPosted={onPosted}
      initialDraft={draft.current}
      onKeepDraft={(d) => (draft.current = d)}
      onDiscard={() => (draft.current = null)}
    />
  ) : null;
}

/** Everything typed and picked in the sheet, kept while the student peeks at a similar question. */
export interface Draft {
  level: LevelId | null;
  text: string;
  body: string;
  anonymous: boolean;
  topic: string | null;
}

/** The student's own courses (from the timetable), offered as one-tap topics, plus the common non-course ones. */
const TOPICS: readonly string[] = [
  ...new Set(timetable.map((t) => t.course)),
  "Attendance",
  "Course planning",
  "Wellbeing",
];

/** Characters typed before "Already asked?" starts looking, and before the details tip shows. */
const SIMILAR_FROM = 12;
const COACH_FROM = 20;

/**
 * The Ask sheet: pick a level by mascot, write the question (optional details
 * and emoji), optionally ask anonymously, Post. Closing with something written
 * asks before throwing it away.
 */
export function AskSheet({
  onPosted,
  initialDraft = null,
  onKeepDraft = () => {},
  onDiscard = () => {},
}: {
  onPosted: (question: Question) => void;
  initialDraft?: Draft | null;
  onKeepDraft?: (draft: Draft) => void;
  onDiscard?: () => void;
}) {
  const { dispatch } = useNav();
  const { post, questions } = useFeed();
  const { online } = useConnectivity();
  const close = useCallback(() => dispatch({ type: "closeAsk" }), [dispatch]);
  const [level, setLevel] = useState<LevelId | null>(initialDraft?.level ?? null);
  const [text, setText] = useState(initialDraft?.text ?? "");
  const [body, setBody] = useState(initialDraft?.body ?? "");
  const [showDetails, setShowDetails] = useState(Boolean(initialDraft?.body));
  const [anonymous, setAnonymous] = useState(initialDraft?.anonymous ?? false);
  const [topic, setTopic] = useState<string | null>(initialDraft?.topic ?? null);
  const [coachOpen, finishCoach] = useOncePerSession("ask-coach");
  const [helping, setHelping] = useState(false);
  const similar = text.trim().length >= SIMILAR_FROM ? similarQuestions(text, questions) : [];
  const showCoach = coachOpen && !showDetails && text.trim().length >= COACH_FROM;
  const openDetails = () => {
    finishCoach();
    flushSync(() => setShowDetails(true));
    bodyRef.current?.focus();
  };
  const peek = (questionId: string) => {
    onKeepDraft({ level, text, body, anonymous, topic });
    dispatch({ type: "openQuestion", questionId });
  };
  const [posting, setPosting] = useState(false);
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  // What in an anonymous question might identify the asker; non-null while asking "Post anyway?".
  const [identifying, setIdentifying] = useState<string[] | null>(null);
  const editItRef = useRef<HTMLButtonElement>(null);
  const submit = () => {
    setPosting(true);
    finishCoach();
    postTimer.current = setTimeout(() => {
      const question = post({ level: level!, text, body, anonymous, topic: topic ?? undefined, pending: !online });
      onPosted(question);
      close();
    }, POSTING_MS);
  };
  const anonId = useId();
  const textId = useId();
  const bodyId = useId();
  const levelLabelId = useId();
  const textRef = useRef<HTMLTextAreaElement>(null);
  const bodyRef = useRef<HTMLTextAreaElement>(null);
  const keepEditingRef = useRef<HTMLButtonElement>(null);
  const postTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(postTimer.current), []);

  const canPost = level !== null && text.trim().length > 0;
  // Post is never disabled: pressing it too early says what's missing, beside the thing that's missing.
  const [tried, setTried] = useState(false);
  const levelMissing = tried && level === null;
  const textMissing = tried && text.trim().length === 0;
  const levelErrorId = useId();
  const textErrorId = useId();
  const dirty = text.trim().length > 0 || body.trim().length > 0;

  // The Sheet re-binds its listeners when onClose changes, so keep one stable callback that reads the latest state.
  const latest = useRef({ dirty, posting });
  latest.current = { dirty, posting };
  const requestClose = useCallback(() => {
    if (latest.current.posting) return;
    if (latest.current.dirty) setConfirmDiscard(true);
    else close();
  }, [close]);

  const discard = () => {
    // Let the dialog hand focus back before the sheet closes, so focus lands on the Ask tab.
    flushSync(() => setConfirmDiscard(false));
    onDiscard();
    close();
  };

  return (
    <>
      <Sheet title="Ask a question" onClose={requestClose}>
        <form
          className="ask"
          onSubmit={(e) => {
            e.preventDefault();
            if (posting) return;
            if (!canPost) {
              setTried(true);
              // Take them to the first thing missing.
              if (level === null) document.querySelector<HTMLInputElement>(".ask__level-input")?.focus();
              else textRef.current?.focus();
              return;
            }
            const found = anonymous ? identifyingDetails(`${text}\n${body}`) : [];
            if (found.length > 0) {
              setIdentifying(found);
              return;
            }
            submit();
          }}
        >
          <fieldset className="ask__levels" aria-describedby={levelMissing ? levelErrorId : undefined}>
            <legend id={levelLabelId} className="ask__legend">
              Who should answer?
            </legend>
            <div className="ask__level-grid">
              {levels.map((l) => (
                <label key={l.id} className="ask__level" data-selected={level === l.id || undefined}>
                  <input
                    type="radio"
                    name="ask-level"
                    className="ask__level-input"
                    value={l.id}
                    checked={level === l.id}
                    onChange={() => setLevel(l.id)}
                    aria-describedby={`${levelLabelId}-${l.id}`}
                  />
                  <Mascot name={l.mascot} size={48} label="" bob={level === l.id} />
                  <span className="ask__level-name">{l.name}</span>
                  <span id={`${levelLabelId}-${l.id}`} hidden>
                    {l.blurb}
                  </span>
                </label>
              ))}
            </div>
            {levelMissing && (
              <p id={levelErrorId} className="ask__error" role="alert">
                Pick who should answer: tap a mascot.
              </p>
            )}
            {helping ? (
              <WhoToAsk
                onPick={(picked) => {
                  setLevel(picked);
                  setHelping(false);
                  // Back to the form at the level the helper chose.
                  requestAnimationFrame(() => document.querySelector<HTMLInputElement>(`.ask__level-input[value="${picked}"]`)?.focus());
                }}
                onCancel={() => setHelping(false)}
              />
            ) : (
              <p className="ask__level-hint" aria-live="polite">
                {level ? (
                  <>
                    <strong>{levelById(level).name}:</strong> {levelById(level).blurb}
                  </>
                ) : (
                  "Not sure who should answer?"
                )}{" "}
                <button type="button" className="ask__coach-link" onClick={() => setHelping(true)}>
                  {level ? "Not sure?" : "Help me choose"}
                </button>
              </p>
            )}
          </fieldset>

          <fieldset className="ask__topics">
            <legend className="ask__legend">
              What's it about? <span className="ask__optional">Optional</span>
            </legend>
            <div className="ask__topic-row">
              {TOPICS.map((t) => (
                <button
                  key={t}
                  type="button"
                  className="chip"
                  aria-pressed={topic === t}
                  onClick={() => setTopic(topic === t ? null : t)}
                >
                  {t}
                </button>
              ))}
            </div>
          </fieldset>

          <label htmlFor={textId} className="ask__legend">
            Your question
          </label>
          <div className="ask__field">
            <textarea
              ref={textRef}
              id={textId}
              className="ask__text"
              rows={4}
              maxLength={TITLE_MAX}
              placeholder="e.g. Is the OS lab on Friday moved to CS-14?"
              value={text}
              onChange={(e) => setText(e.target.value)}
              onFocus={markTouched}
              aria-invalid={textMissing || undefined}
              aria-describedby={textMissing ? textErrorId : undefined}
            />
            <span className="ask__emoji">
              <DictateButton
                label="Speak your question"
                onText={(words) => setText((t) => (t.trim() ? `${t.trimEnd()} ${words}` : words).slice(0, TITLE_MAX))}
              />
              <EmojiButton
                label="Add emoji to your question"
                onPick={(emoji) => insertAtCursor(textRef, text, setText, emoji, TITLE_MAX)}
              />
            </span>
          </div>
          {textMissing && (
            <p id={textErrorId} className="ask__error" role="alert">
              Write your question first.
            </p>
          )}
          <CharsLeft value={text} max={TITLE_MAX} warnAt={40} full="That's the limit. Details can hold the rest." />

          {initialDraft && (
            <p className="ask__resume" role="status">
              Your draft is still here.
            </p>
          )}

          {similar.length > 0 && (
            <div className="ask__similar" role="region" aria-label="Already asked?">
              <p className="ask__similar-title">Already asked? These might help</p>
              <ul className="ask__similar-list">
                {similar.map((q) => (
                  <li key={q.id}>
                    <button type="button" className="ask__similar-item" onClick={() => peek(q.id)}>
                      <span className="ask__similar-q">{q.title}</span>
                      <span className="ask__similar-meta">{isAnswered(q) ? "Answered" : "Waiting for an answer"}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {showCoach && (
            <div className="ask__coach" role="note" aria-label="Tip">
              <span aria-hidden="true">💡</span>
              <p>
                Mentioning which lab, lecture or section helps teachers answer faster.{" "}
                <button type="button" className="ask__coach-link" onClick={openDetails}>
                  Add details
                </button>
              </p>
              <button type="button" className="icon-button ask__coach-close" aria-label="Dismiss tip" onClick={finishCoach}>
                <svg width="16" height="16" viewBox="0 0 20 20" aria-hidden="true">
                  <path d="M5 5l10 10M15 5 5 15" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                </svg>
              </button>
            </div>
          )}

          {showDetails ? (
            <>
              <label htmlFor={bodyId} className="ask__legend">
                Details <span className="ask__optional">(optional)</span>
              </label>
              <div className="ask__field">
                <textarea
                  ref={bodyRef}
                  id={bodyId}
                  className="ask__text ask__text--details"
                  rows={3}
                  maxLength={BODY_MAX}
                  placeholder="Anything that helps someone answer: what you tried, which section, when."
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  onFocus={markTouched}
                />
                <span className="ask__emoji">
                  <EmojiButton
                    label="Add emoji to your details"
                    onPick={(emoji) => insertAtCursor(bodyRef, body, setBody, emoji, BODY_MAX)}
                  />
                </span>
              </div>
              <CharsLeft value={body} max={BODY_MAX} warnAt={100} full="That's the limit for details." />
            </>
          ) : (
            <button type="button" className="ask__add-details" aria-expanded={false} onClick={openDetails}>
              <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
                <path d="M8 3.5v9M3.5 8h9" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
              Add details
            </button>
          )}

          <div className="ask__anon">
            <span id={anonId} className="ask__anon-label">
              Ask anonymously
              <span className="ask__anon-hint">Your name is hidden from everyone.</span>
            </span>
            <Switch checked={anonymous} onChange={setAnonymous} labelledBy={anonId} />
          </div>

          <div className="ask__footer">
            <span className="ask__as" aria-live="polite">
              Posting as {anonymous ? ANONYMOUS_NAME : student.fullName}
              {!canPost && !posting && (
                <span className="ask__next">{level === null ? "Next: pick who should answer" : "Next: write your question"}</span>
              )}
            </span>
            <button type="submit" className="ask__post" data-ready={canPost} disabled={posting} aria-busy={posting || undefined}>
              {posting ? (
                <>
                  <span className="ask__spinner" aria-hidden="true" />
                  Posting…
                </>
              ) : (
                "Post"
              )}
            </button>
          </div>
        </form>
      </Sheet>
      {identifying && (
        <Dialog
          role="alertdialog"
          title="This might identify you"
          description={`You're asking anonymously, but it mentions ${listOf(identifying)}.`}
          onDismiss={() => setIdentifying(null)}
          initialFocus={editItRef}
        >
          <div className="dialog__actions">
            <button
              ref={editItRef}
              type="button"
              className="dialog__button"
              onClick={() => {
                flushSync(() => setIdentifying(null));
                textRef.current?.focus();
              }}
            >
              Edit it
            </button>
            <button
              type="button"
              className="dialog__button dialog__button--primary"
              onClick={() => {
                setIdentifying(null);
                submit();
              }}
            >
              Post anyway
            </button>
          </div>
        </Dialog>
      )}
      {confirmDiscard && (
        <Dialog
          role="alertdialog"
          title="Discard your question?"
          description="What you've written so far won't be saved."
          onDismiss={() => setConfirmDiscard(false)}
          initialFocus={keepEditingRef}
        >
          <div className="dialog__actions">
            <button ref={keepEditingRef} type="button" className="dialog__button" onClick={() => setConfirmDiscard(false)}>
              Keep editing
            </button>
            <button type="button" className="dialog__button dialog__button--primary" onClick={discard}>
              Discard
            </button>
          </div>
        </Dialog>
      )}
    </>
  );
}

/** "12 characters left", shown only once the limit is close, so the field stays calm until it matters. */
function CharsLeft({ value, max, warnAt, full }: { value: string; max: number; warnAt: number; full: string }) {
  const left = max - value.length;
  if (left > warnAt) return null;
  return (
    <p className="ask__count" data-none={left <= 0 || undefined} aria-live="polite">
      {left <= 0 ? full : `${left} characters left`}
    </p>
  );
}

/** Remember that the field has had focus, so its caret position is real (an untouched field reports 0). */
const markTouched = (e: { currentTarget: HTMLTextAreaElement }) => {
  e.currentTarget.dataset.touched = "true";
};

/** Put an emoji where the caret is (or at the end of a field never focused), then put the caret after it. */
function insertAtCursor(ref: RefObject<HTMLTextAreaElement | null>, value: string, set: (v: string) => void, emoji: string, max: number) {
  const el = ref.current;
  const hasCaret = el !== null && el.dataset.touched === "true";
  const start = hasCaret ? el.selectionStart : value.length;
  const end = hasCaret ? el.selectionEnd : value.length;
  const next = value.slice(0, start) + emoji + value.slice(end);
  if (next.length <= max) flushSync(() => set(next));
  if (!el) return;
  el.focus();
  const pos = next.length <= max ? start + emoji.length : start;
  el.setSelectionRange(pos, pos);
}
