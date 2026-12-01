import { useEffect, useId, useRef, useState } from "react";
import { levelById, levels, type LevelId } from "../../data";
import { MascotSays } from "../../components/MascotSays";
import { useNav } from "../../nav/NavProvider";
import { useFeed } from "../../feed/FeedProvider";
import { filterQuestions, type AnswerStatus } from "../../feed/feed";
import { QuestionCard } from "../question/QuestionCard";
import { SkeletonCards } from "../../components/SkeletonCards";
import { useFirstLoad } from "../../session/SessionProvider";
import "../question/question.css";

/** Questions shown per page of the feed. */
const PAGE = 6;

const statusChips: { status: AnswerStatus; label: string }[] = [
  { status: "answered", label: "Answered" },
  { status: "unanswered", label: "Unanswered" },
];

/** Discover's full question feed with level and answered-state filter chips. */
export function FeedSection() {
  const { state, dispatch } = useNav();
  const { questions } = useFeed();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const headingId = useId();
  const loading = useFirstLoad("discover-feed");
  const level = state.discoverLevel;
  const status = state.discoverStatus;
  const shown = filterQuestions(questions, { level, status });
  const allSelected = level === null && status === null;
  // A page at a time: the first few, then "Show more". Changing a filter starts again from the top.
  const [limit, setLimit] = useState(PAGE);
  useEffect(() => setLimit(PAGE), [level, status]);
  const visible = shown.slice(0, limit);
  const moreCount = shown.length - visible.length;

  useEffect(() => {
    if (state.discoverAnchor !== "feed") return;
    headingRef.current?.scrollIntoView?.({ block: "start" });
    headingRef.current?.focus({ preventScroll: true });
    // Only on arrival; later filter changes shouldn't jump the page. Clearing the
    // anchor lets a later link (e.g. a Browse by level card) jump here again.
    dispatch({ type: "discoverAnchorReached" });
  }, [state.discoverAnchor, dispatch]);

  const setLevel = (id: LevelId | null) => dispatch({ type: "setDiscoverLevel", level: id });
  const setStatus = (s: AnswerStatus | null) => dispatch({ type: "setDiscoverStatus", status: s });

  return (
    <div className="feed" role="region" aria-labelledby={headingId} aria-busy={loading}>
      <div className="section-head">
        <h2 ref={headingRef} id={headingId} tabIndex={-1} className="section-head__title">
          All questions
        </h2>
        <span className="section-head__aside" aria-live="polite">
          {loading ? "" : `${shown.length} ${shown.length === 1 ? "question" : "questions"}`}
        </span>
      </div>

      <div className="chip-row" role="group" aria-label="Filter questions">
        <Chip
          label="All"
          pressed={allSelected}
          onClick={() => {
            setLevel(null);
            setStatus(null);
          }}
        />
        {levels.map((l) => (
          <Chip key={l.id} label={l.name} pressed={level === l.id} onClick={() => setLevel(level === l.id ? null : l.id)} />
        ))}
        <span className="chip-row__divider" aria-hidden="true" />
        {statusChips.map((c) => (
          <Chip
            key={c.status}
            label={c.label}
            pressed={status === c.status}
            onClick={() => setStatus(status === c.status ? null : c.status)}
          />
        ))}
      </div>

      {loading ? (
        <SkeletonCards count={3} />
      ) : shown.length > 0 ? (
        <ul className="question-list" aria-label="Questions">
          {visible.map((q) => (
            <li key={q.id}>
              <QuestionCard question={q} />
            </li>
          ))}
        </ul>
      ) : null}
      {!loading && moreCount > 0 && (
        <button type="button" className="pill-button feed__more" onClick={() => setLimit((n) => n + PAGE)}>
          Show {Math.min(moreCount, PAGE)} more
          <span className="feed__more-count"> of {moreCount} left</span>
        </button>
      )}
      {loading || shown.length > 0 ? null : (
        <div className="empty-state" role="status">
          <MascotSays name={level ? levelById(level).mascot : "sprout"} line="Nobody's asked this yet." />
          <p className="empty-state__title">Nothing here yet</p>
          <p className="empty-state__body">No questions match these filters. Be the first to ask.</p>
          <div className="empty-state__actions">
            <button type="button" className="pill-button pill-button--primary" onClick={() => dispatch({ type: "openAsk" })}>
              Ask a question
            </button>
            <button
              type="button"
              className="pill-button"
              onClick={() => {
                setLevel(null);
                setStatus(null);
              }}
            >
              Clear filters
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function Chip({ label, pressed, onClick }: { label: string; pressed: boolean; onClick: () => void }) {
  return (
    <button type="button" className="chip" aria-pressed={pressed} onClick={onClick}>
      {label}
    </button>
  );
}
