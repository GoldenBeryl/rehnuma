import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from "react";
import { Mascot } from "../../components/Mascot";
import { levelById, teacherById, type Question } from "../../data";
import { useFeed } from "../../feed/FeedProvider";
import { useNav } from "../../nav/NavProvider";
import { usePrefersReducedMotion } from "../home/mood/usePrefersReducedMotion";
import { VerifiedBadge } from "../question/VerifiedBadge";
import { featuredQuestions } from "./featured";
import "../question/question.css";
import "./discover.css";

/**
 * Featured carousel: trending or important questions. Swipe the track (scroll
 * snap), use Previous / Next, the position dots, or the arrow keys. Only the
 * current slide is reachable by keyboard and screen readers.
 */
export function FeaturedSection() {
  const { getQuestion } = useFeed();
  const reduced = usePrefersReducedMotion();
  const slides = featuredQuestions.flatMap(({ questionId, reason }) => {
    const question = getQuestion(questionId);
    return question ? [{ question, reason }] : [];
  });
  const [index, setIndex] = useState(0);
  const trackRef = useRef<HTMLDivElement>(null);
  const settle = useRef<number | null>(null);
  const count = slides.length;

  const goTo = useCallback(
    (i: number) => {
      const next = Math.max(0, Math.min(count - 1, i));
      setIndex(next);
      const track = trackRef.current;
      const slide = track?.children[next] as HTMLElement | undefined;
      if (track && slide) track.scrollTo?.({ left: slide.offsetLeft - track.offsetLeft, behavior: reduced ? "auto" : "smooth" });
    },
    [count, reduced],
  );

  // A swipe moves the track directly; once it settles, follow it.
  const onScroll = () => {
    if (settle.current) cancelAnimationFrame(settle.current);
    settle.current = requestAnimationFrame(() => {
      const track = trackRef.current;
      if (!track || !track.clientWidth) return;
      const first = track.children[0] as HTMLElement | undefined;
      const step = (track.children[1] as HTMLElement | undefined)?.offsetLeft ?? 0;
      const width = step && first ? step - first.offsetLeft : track.clientWidth;
      setIndex(Math.max(0, Math.min(count - 1, Math.round(track.scrollLeft / width))));
    });
  };
  useEffect(() => () => void (settle.current && cancelAnimationFrame(settle.current)), []);

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "ArrowRight") goTo(index + 1);
    else if (e.key === "ArrowLeft") goTo(index - 1);
    else return;
    e.preventDefault();
  };

  if (count === 0) return null;

  return (
    <section className="featured" aria-roledescription="carousel" aria-label="Featured questions" onKeyDown={onKeyDown}>
      <div className="section-head">
        <h2 className="section-head__title">Featured</h2>
        <div className="featured__controls">
          <button type="button" className="featured__arrow" aria-label="Previous featured question" disabled={index === 0} onClick={() => goTo(index - 1)}>
            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
              <path d="M10 3.5 5.5 8l4.5 4.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <button type="button" className="featured__arrow" aria-label="Next featured question" disabled={index === count - 1} onClick={() => goTo(index + 1)}>
            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
              <path d="M6 3.5 10.5 8 6 12.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
      </div>

      <div ref={trackRef} className="featured__track" data-reduced={reduced || undefined} onScroll={onScroll}>
        {slides.map(({ question, reason }, i) => (
          <div
            key={question.id}
            className="featured__slide"
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${count}`}
            aria-hidden={i !== index || undefined}
            inert={i !== index}
          >
            <FeaturedCard question={question} reason={reason} />
          </div>
        ))}
      </div>

      <p className="visually-hidden" aria-live="polite">
        Featured question {index + 1} of {count}
      </p>

      <div className="featured__dots" role="group" aria-label="Choose a featured question">
        {slides.map(({ question }, i) => (
          <button
            key={question.id}
            type="button"
            className="featured__dot"
            aria-label={`Show featured question ${i + 1}`}
            aria-current={i === index ? "true" : undefined}
            onClick={() => goTo(i)}
          />
        ))}
      </div>
    </section>
  );
}

function FeaturedCard({ question, reason }: { question: Question; reason: string }) {
  const { dispatch } = useNav();
  const level = levelById(question.level);
  const teacher = question.answer ? teacherById(question.answer.teacherId) : null;
  return (
    <button type="button" className="featured-card" onClick={() => dispatch({ type: "openQuestion", questionId: question.id })}>
      <span className="featured-card__top">
        <span className="featured-card__reason">{reason}</span>
        <span className="featured-card__level">{level.name}</span>
      </span>
      <span className="featured-card__title">{question.title}</span>
      <span className="featured-card__meta">
        {teacher ? (
          <>
            <span>Answered by {teacher.name}</span>
            <VerifiedBadge compact />
          </>
        ) : (
          <span>Waiting for an answer</span>
        )}
      </span>
      <span className="featured-card__mascot" aria-hidden="true">
        <Mascot name={level.mascot} size={76} label="" bob={false} squashOnTap={false} />
      </span>
    </button>
  );
}
