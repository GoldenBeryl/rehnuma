import { HandUnderline } from "../../components/HandDrawn";
import { useId } from "react";
import { student } from "../../data";
import { useNav } from "../../nav/NavProvider";
import { useFeed } from "../../feed/FeedProvider";
import { forYou } from "../../feed/feed";
import { QuestionCard } from "../question/QuestionCard";
import { SkeletonCards } from "../../components/SkeletonCards";
import { useFirstLoad } from "../../session/SessionProvider";

/** Home "For you": the three latest answered questions from Abdullah's section, with See all to Discover's feed. */
export function ForYouSection() {
  const { dispatch } = useNav();
  const { questions } = useFeed();
  const titleId = useId();
  const loading = useFirstLoad("for-you");
  const picks = forYou(questions, student.section, 3);

  const seeAll = () => {
    dispatch({ type: "setDiscoverStatus", status: null });
    dispatch({ type: "openDiscover", level: null, anchor: "feed" });
  };

  return (
    <div role="region" aria-labelledby={titleId} aria-busy={loading}>
      <div className="section-head">
        <div>
          <h2 id={titleId} className="section-head__title">
            <HandUnderline>For you</HandUnderline>
          </h2>
          <p className="section-head__sub">Answered in your {student.section} classes</p>
        </div>
        <button type="button" className="text-button" onClick={seeAll}>
          See all<span className="visually-hidden"> questions</span>
        </button>
      </div>
      {loading ? (
        <SkeletonCards count={3} />
      ) : picks.length > 0 ? (
        <ul className="question-list" aria-label="Answered for you">
          {picks.map((q) => (
            <li key={q.id}>
              <QuestionCard question={q} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="replies__empty">No answers from your classes yet.</p>
      )}
    </div>
  );
}
