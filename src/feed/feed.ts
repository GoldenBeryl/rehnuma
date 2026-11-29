import type { LevelId, Question } from "../data";

/** Answered-state filter. Null means either. */
export type AnswerStatus = "answered" | "unanswered";

export interface FeedFilter {
  /** Null or omitted: every level. */
  level?: LevelId | null;
  /** Null or omitted: answered and unanswered. */
  status?: AnswerStatus | null;
}

/** What a student supplies when posting (the Ask sheet). */
export interface NewQuestion {
  level: LevelId;
  /** The question itself (the title). */
  text: string;
  /** Optional extra detail under the title. */
  body?: string;
  anonymous: boolean;
}

/** Name shown instead of the student's when they ask anonymously. */
export const ANONYMOUS_NAME = "Anonymous student";

export const isAnswered = (q: Question): boolean => q.answer !== null;

/** Questions matching the filter, order kept (the feed is newest first). */
export function filterQuestions(questions: readonly Question[], { level, status }: FeedFilter = {}): Question[] {
  return questions.filter(
    (q) =>
      (!level || q.level === level) &&
      (!status || (status === "answered") === isAnswered(q)),
  );
}

/** Home's "For you": the most recent answered questions from the student's section. */
export function forYou(questions: readonly Question[], section: string, count = 3): Question[] {
  return questions.filter((q) => q.section === section && isAnswered(q)).slice(0, count);
}

/** Newest first by when it was asked. */
export const byNewest = (a: Question, b: Question) => b.askedAt.localeCompare(a.askedAt);
