import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from "react";
import { reactions, seedReactions, seedQuestions, student, type Question, type ReactionId, type VoiceNote } from "../data";
import { useClock } from "../clock/clock";
import { ANONYMOUS_NAME, byNewest, type NewQuestion } from "./feed";

export interface Feed {
  /** Every question, newest first. Posted questions go on top. */
  questions: readonly Question[];
  getQuestion(id: string): Question | undefined;
  /** Post a question as the demo student. It goes to the top of the feed, unanswered. Session only. */
  post(input: NewQuestion): Question;
  /** Take a question back out of the feed (Undo after posting, or "Take back" later). */
  remove(id: string): void;
  /** Change the student's own question's title and details. */
  edit(id: string, changes: { title: string; body: string }): void;
  /** Whether the student has already nudged teachers about this question. */
  nudged(questionId: string): boolean;
  /** Send one quiet reminder about an unanswered question. Once per question. */
  nudge(questionId: string): void;
  /** Send everything asked while offline. Returns how many went. */
  sendPending(): number;
  /** The student's own questions answered in the last two days that they haven't read yet. */
  unreadAnswers(now: Date): Question[];
  /** The student has seen this answer (opened it, or set the note aside). */
  markAnswerRead(questionId: string): void;
  /** The reactions on a question's answer: every reaction in order, with its count and whether the student added it. */
  reactionsFor(questionId: string): ReactionTally[];
  /** Add or take back the student's reaction. */
  toggleReaction(questionId: string, reaction: ReactionId): void;
  /** Teacher side: a teacher opened the question (and, with `writing`, has an answer in progress). */
  markSeen(questionId: string, teacherId: string, writing: boolean): void;
  /** Teacher side: post a verified answer. It replaces any activity, and the asker is notified. */
  answer(questionId: string, teacherId: string, text: string, voice?: VoiceNote): void;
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

/** An answer counts as new for two days; older ones aren't news. */
const NEW_ANSWER_MS = 2 * 24 * 3_600_000;

const toLocalIso = (d: Date) => {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
};

/** In-memory question feed for the session, seeded with the demo questions. */
export function FeedProvider({ children, seed = seedQuestions }: { children: ReactNode; seed?: readonly Question[] }) {
  const clock = useClock();
  // The student's own seed questions are theirs whether they asked by name or anonymously.
  const [questions, setQuestions] = useState<readonly Question[]>(() =>
    [...seed].map((q) => (q.author === student.fullName ? { ...q, mine: true } : q)).sort(byNewest),
  );
  const nextId = useRef(1);

  const post = useCallback(
    ({ level, text, body = "", anonymous, topic, pending = false }: NewQuestion): Question => {
      const question: Question = {
        id: `q-posted-${nextId.current++}`,
        level,
        title: text.trim(),
        body: body.trim(),
        author: anonymous ? ANONYMOUS_NAME : student.fullName,
        anonymous,
        section: student.section,
        ...(topic ? { topic } : {}),
        askedAt: toLocalIso(clock()),
        answer: null,
        replies: [],
        mine: true,
        ...(pending ? { pending: true } : {}),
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
  const edit = useCallback(
    (id: string, { title, body }: { title: string; body: string }) =>
      setQuestions((qs) => qs.map((q) => (q.id === id && q.mine ? { ...q, title: title.trim(), body: body.trim() } : q))),
    [],
  );
  const markSeen = useCallback(
    (questionId: string, teacherId: string, writing: boolean) =>
      setQuestions((qs) =>
        qs.map((q) => {
          if (q.id !== questionId || q.answer) return q;
          const seenAt = q.activity?.seenBy === teacherId ? q.activity.seenAt : toLocalIso(clock());
          return { ...q, activity: { seenBy: teacherId, seenAt, ...(writing ? { writing: true } : {}) } };
        }),
      ),
    [clock],
  );
  const answer = useCallback(
    (questionId: string, teacherId: string, text: string, voice?: VoiceNote) =>
      setQuestions((qs) =>
        qs.map((q) => {
          if (q.id !== questionId) return q;
          // The answer ends the writing; who saw it, and when, stays.
          const activity = q.activity ? { seenBy: q.activity.seenBy, seenAt: q.activity.seenAt } : undefined;
          return { ...q, activity, answer: { teacherId, text: text.trim(), answeredAt: toLocalIso(clock()), ...(voice ? { voice } : {}) } };
        }),
      ),
    [clock],
  );
  const [nudges, setNudges] = useState<ReadonlySet<string>>(() => new Set());
  const nudge = useCallback((questionId: string) => setNudges((n) => new Set(n).add(questionId)), []);
  // Read through a ref so the count is right even before the state update lands.
  const latest = useRef(questions);
  latest.current = questions;
  const [readAnswers, setReadAnswers] = useState<ReadonlySet<string>>(() => new Set());
  const markAnswerRead = useCallback(
    (questionId: string) => setReadAnswers((r) => (r.has(questionId) ? r : new Set(r).add(questionId))),
    [],
  );
  const sendPending = useCallback(() => {
    const count = latest.current.filter((q) => q.pending).length;
    if (count > 0) setQuestions((qs) => qs.map((q) => (q.pending ? { ...q, pending: false } : q)));
    return count;
  }, []);

  const value = useMemo<Feed>(
    () => ({
      questions,
      post,
      remove,
      edit,
      nudged: (questionId) => nudges.has(questionId),
      nudge,
      sendPending,
      unreadAnswers: (now) =>
        questions.filter((q) => {
          if (!q.mine || !q.answer || readAnswers.has(q.id)) return false;
          const age = now.getTime() - new Date(q.answer.answeredAt).getTime();
          return age >= 0 && age <= NEW_ANSWER_MS;
        }),
      markAnswerRead,
      getQuestion: (id) => questions.find((q) => q.id === id),
      reactionsFor: (questionId) =>
        reactions.map((r) => {
          const isMine = (mine[questionId] ?? []).includes(r.id);
          return { ...r, count: (seedReactions[questionId]?.[r.id] ?? 0) + (isMine ? 1 : 0), mine: isMine };
        }),
      toggleReaction,
      markSeen,
      answer,
      thanked: (questionId) => thanks.has(questionId),
      sendThanks,
    }),
    [questions, post, remove, edit, nudges, nudge, sendPending, readAnswers, markAnswerRead, mine, thanks, toggleReaction, sendThanks, markSeen, answer],
  );
  return <FeedContext.Provider value={value}>{children}</FeedContext.Provider>;
}

/** The session's question feed: read `questions`, look one up, or `post` a new one. */
export function useFeed(): Feed {
  const ctx = useContext(FeedContext);
  if (!ctx) throw new Error("useFeed must be used inside <FeedProvider>");
  return ctx;
}
