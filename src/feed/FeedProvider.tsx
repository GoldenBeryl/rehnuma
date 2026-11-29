import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from "react";
import { seedQuestions, student, type Question } from "../data";
import { useClock } from "../clock/clock";
import { ANONYMOUS_NAME, byNewest, type NewQuestion } from "./feed";

export interface Feed {
  /** Every question, newest first. Posted questions go on top. */
  questions: readonly Question[];
  getQuestion(id: string): Question | undefined;
  /** Post a question as the demo student. It goes to the top of the feed, unanswered. Session only. */
  post(input: NewQuestion): Question;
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
    ({ level, text, anonymous }: NewQuestion): Question => {
      const question: Question = {
        id: `q-posted-${nextId.current++}`,
        level,
        title: text.trim(),
        body: "",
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

  const value = useMemo<Feed>(
    () => ({ questions, post, getQuestion: (id) => questions.find((q) => q.id === id) }),
    [questions, post],
  );
  return <FeedContext.Provider value={value}>{children}</FeedContext.Provider>;
}

/** The session's question feed: read `questions`, look one up, or `post` a new one. */
export function useFeed(): Feed {
  const ctx = useContext(FeedContext);
  if (!ctx) throw new Error("useFeed must be used inside <FeedProvider>");
  return ctx;
}
