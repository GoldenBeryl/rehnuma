import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from "react";
import { reactions, seedReactions, seedQuestions, student, type Question, type ReactionId } from "../data";
import { useClock } from "../clock/clock";
import { ANONYMOUS_NAME, byNewest, type NewQuestion } from "./feed";

export interface Feed {
  /** Every question, newest first. Posted questions go on top. */
  questions: readonly Question[];
  getQuestion(id: string): Question | undefined;
  /** Post a question as the demo student. It goes to the top of the feed, unanswered. Session only. */
  post(input: NewQuestion): Question;
  /** Take a question back out of the feed (Undo after posting). */
  remove(id: string): void;
  /** The reactions on a question's answer: every reaction in order, with its count and whether the student added it. */
  reactionsFor(questionId: string): ReactionTally[];
  /** Add or take back the student's reaction. */
  toggleReaction(questionId: string, reaction: ReactionId): void;
  /** Whether the student has thanked the teacher for this answer. */
  thanked(questionId: string): boolean;
  sendThanks(questionId: string): void;
}

export interface ReactionTally {
  id: ReactionId;
  emoji: string;
  label: string;
  count: number;
  mine: boolean;
}

const FeedContext = createContext<Feed | null>(null);

const toLocalIso = (d: Date) => {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
};

/** In-memory question feed for the session, seeded with the demo questions. */
export function FeedProvider({ children, seed = seedQuestions }: { children: ReactNode; seed?: readonly Question[] }) {
  const clock = useClock();
  const [questions, setQuestions] = useState<readonly Question[]>(() => [...seed].sort(byNewest));
  const nextId = useRef(1);

  const post = useCallback(
    ({ level, text, body = "", anonymous }: NewQuestion): Question => {
      const question: Question = {
        id: `q-posted-${nextId.current++}`,
        level,
        title: text.trim(),
        body: body.trim(),
        author: anonymous ? ANONYMOUS_NAME : student.fullName,
        anonymous,
        section: student.section,
        askedAt: toLocalIso(clock()),
        answer: null,
        replies: [],
      };
      setQuestions((qs) => [question, ...qs]);
      return question;
    },
    [clock],
  );

  // The student's own responses this session, by question id.
  const [mine, setMine] = useState<Readonly<Record<string, readonly ReactionId[]>>>({});
  const [thanks, setThanks] = useState<ReadonlySet<string>>(() => new Set());

  const toggleReaction = useCallback((questionId: string, reaction: ReactionId) => {
    setMine((m) => {
      const current = m[questionId] ?? [];
      const next = current.includes(reaction) ? current.filter((r) => r !== reaction) : [...current, reaction];
      return { ...m, [questionId]: next };
    });
  }, []);
  const sendThanks = useCallback((questionId: string) => setThanks((t) => new Set(t).add(questionId)), []);

  const remove = useCallback((id: string) => setQuestions((qs) => qs.filter((q) => q.id !== id)), []);

  const value = useMemo<Feed>(
    () => ({
      questions,
      post,
      remove,
      getQuestion: (id) => questions.find((q) => q.id === id),
      reactionsFor: (questionId) =>
        reactions.map((r) => {
          const isMine = (mine[questionId] ?? []).includes(r.id);
          return { ...r, count: (seedReactions[questionId]?.[r.id] ?? 0) + (isMine ? 1 : 0), mine: isMine };
        }),
      toggleReaction,
      thanked: (questionId) => thanks.has(questionId),
      sendThanks,
    }),
    [questions, post, remove, mine, thanks, toggleReaction, sendThanks],
  );
  return <FeedContext.Provider value={value}>{children}</FeedContext.Provider>;
}

/** The session's question feed: read `questions`, look one up, or `post` a new one. */
export function useFeed(): Feed {
  const ctx = useContext(FeedContext);
  if (!ctx) throw new Error("useFeed must be used inside <FeedProvider>");
  return ctx;
}
