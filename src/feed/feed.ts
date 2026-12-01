import type { LevelId, Question } from "../data";
import { normaliseQuery } from "../search/normalise";
import { understandQuery } from "../search/romanUrdu";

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
  /** The course or topic it's about, e.g. "Operating Systems". */
  topic?: string;
  /** Asked while offline: keep it on the phone until the connection is back. */
  pending?: boolean;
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

/** Words too common to tell questions apart. */
const STOPWORDS = new Set(
  "the and for can does what when how are will with this that from have there should which about any you your our they been into get got its was were why who would could did has had not but all out one two use also than then them some just like need want know".split(
    " ",
  ),
);

/** The words in a draft worth matching on: three letters or more (or with a digit, like "cs12"), no stopwords. */
function keywords(text: string): string[] {
  const words = understandQuery(text)
    .toLowerCase()
    .split(/[^a-z0-9-]+/)
    .map((w) => w.replace(/-/g, ""))
    .filter((w) => (w.length >= 3 || /\d/.test(w)) && !STOPWORDS.has(w));
  return [...new Set(words)];
}

/**
 * Questions that look like the one being typed, for "Already asked?" in the Ask
 * sheet: most shared keywords first, answered before unanswered. A question
 * needs two shared keywords (one, if the draft only has one or two).
 */
export function similarQuestions(draft: string, questions: readonly Question[], limit = 3): Question[] {
  const keys = keywords(draft);
  if (keys.length === 0) return [];
  const needed = keys.length <= 2 ? 1 : 2;
  return questions
    .map((q) => {
      const hay = normaliseQuery(`${q.title} ${q.topic ?? ""} ${q.body}`);
      return { q, score: keys.filter((k) => hay.includes(k)).length };
    })
    .filter((m) => m.score >= needed)
    .sort((a, b) => b.score - a.score || Number(isAnswered(b.q)) - Number(isAnswered(a.q)))
    .slice(0, limit)
    .map((m) => m.q);
}
