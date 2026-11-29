import { useCallback, useEffect, useId, useRef, useState } from "react";
import { Sheet } from "../../components/Sheet";
import { Mascot } from "../../components/Mascot";
import { useNav } from "../../nav/NavProvider";
import { levelById, levels, student, type LevelId } from "../../data";
import { useFeed } from "../../feed/FeedProvider";
import { ANONYMOUS_NAME } from "../../feed/feed";
import "./ask.css";

/** How long the "Posted to <Level>" message stays up. */
const POSTED_MESSAGE_MS = 3200;

/**
 * The whole ask flow: the sheet while Ask is open, and the brief "Posted to <Level>"
 * message after posting (it outlives the sheet, so it lives here rather than inside it).
 */
export function AskFlow() {
  const { state } = useNav();
  const [postedTo, setPostedTo] = useState<{ level: LevelId; key: number } | null>(null);
  const posts = useRef(0);

  useEffect(() => {
    if (!postedTo) return;
    const t = setTimeout(() => setPostedTo(null), POSTED_MESSAGE_MS);
    return () => clearTimeout(t);
  }, [postedTo]);

  return (
    <>
      {state.askOpen && <AskSheet onPosted={(level) => setPostedTo({ level, key: ++posts.current })} />}
      {postedTo && (
        <div key={postedTo.key} className="ask-toast" role="status">
          <svg className="ask-toast__tick" width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
            <path d="M4 9.5 7.5 13 14 5.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Posted to {levelById(postedTo.level).name}
        </div>
      )}
    </>
  );
}

/** The Ask sheet: pick a level by mascot, write the question, optionally ask anonymously, Post. */
export function AskSheet({ onPosted }: { onPosted: (level: LevelId) => void }) {
  const { dispatch } = useNav();
  const { post } = useFeed();
  const close = useCallback(() => dispatch({ type: "closeAsk" }), [dispatch]);
  const [level, setLevel] = useState<LevelId | null>(null);
  const [text, setText] = useState("");
  const [anonymous, setAnonymous] = useState(false);
  const anonId = useId();
  const textId = useId();
  const levelLabelId = useId();

  const canPost = level !== null && text.trim().length > 0;

  return (
    <Sheet title="Ask a question" onClose={close}>
      <form
        className="ask"
        onSubmit={(e) => {
          e.preventDefault();
          if (!canPost) return;
          post({ level, text, anonymous });
          onPosted(level);
          close();
        }}
      >
        <fieldset className="ask__levels">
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
        </fieldset>

        <label htmlFor={textId} className="ask__legend">
          Your question
        </label>
        <textarea
          id={textId}
          className="ask__text"
          rows={4}
          maxLength={280}
          placeholder="e.g. Is the OS lab on Friday moved to CS-14?"
          value={text}
          onChange={(e) => setText(e.target.value)}
        />

        <div className="ask__anon">
          <span id={anonId} className="ask__anon-label">
            Ask anonymously
            <span className="ask__anon-hint">Your name is hidden from everyone.</span>
          </span>
          <button
            type="button"
            role="switch"
            className="switch"
            aria-checked={anonymous}
            aria-labelledby={anonId}
            onClick={() => setAnonymous((a) => !a)}
          >
            <span className="switch__thumb" aria-hidden="true" />
          </button>
        </div>

        <div className="ask__footer">
          <span className="ask__as" aria-live="polite">
            Posting as {anonymous ? ANONYMOUS_NAME : student.fullName}
          </span>
          <button type="submit" className="ask__post" disabled={!canPost}>
            Post
          </button>
        </div>
      </form>
    </Sheet>
  );
}
