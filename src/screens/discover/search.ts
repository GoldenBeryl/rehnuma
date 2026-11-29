import { blocks, searchCampus, type CampusMatch } from "../../campus/geometry";
import { normaliseQuery } from "../../search/normalise";
import { understandQuery } from "../../search/romanUrdu";
import { teachers, type Question, type Teacher } from "../../data";

export interface DiscoverResults {
  questions: Question[];
  teachers: Teacher[];
  places: CampusMatch[];
}

/** Shortest query that searches; one letter matches too much to be useful. */
export const MIN_QUERY = 2;
const LIMIT = { questions: 5, teachers: 4, places: 5 } as const;

const hasKey = (key: string, fields: (string | null | undefined)[]) => fields.some((f) => f && normaliseQuery(f).includes(key));

/**
 * Whether the fields match the query: the whole query run together ("cs 12" ~ "CS-12"),
 * or else every word of it somewhere ("lab cs 12" ~ "Can we swap lab machines in CS-12?").
 */
const matcher = (query: string) => {
  const whole = normaliseQuery(query);
  const words = query.split(/\s+/).map(normaliseQuery).filter((w) => w.length >= MIN_QUERY);
  return (...fields: (string | null | undefined)[]) =>
    hasKey(whole, fields) || (words.length > 1 && words.every((w) => hasKey(w, fields)));
};

/**
 * Everything on Discover that matches what the student typed: questions (title,
 * body, topic, answer), verified teachers (name, role, department) and campus
 * places (rooms by code or name, blocks by name or what they're known as).
 * Forgiving of case, spaces and punctuation. Empty for queries under two characters.
 */
export function searchDiscover(raw: string, questions: readonly Question[]): DiscoverResults {
  const query = understandQuery(raw);
  const key = normaliseQuery(query);
  if (key.length < MIN_QUERY) return { questions: [], teachers: [], places: [] };
  const has = matcher(query);

  const qs = questions.filter((q) => has(q.title, q.body, q.topic, q.answer?.text)).slice(0, LIMIT.questions);
  const ts = teachers.filter((t) => has(t.name, t.role, t.department)).slice(0, LIMIT.teachers);

  const places: CampusMatch[] = [];
  const exact = searchCampus(query);
  if (exact?.kind === "block") places.push(exact);
  for (const block of blocks) {
    if (exact?.kind !== "block" && has(block.name, block.known)) places.push({ kind: "block", block });
    for (const floor of block.floors)
      for (const room of floor.rooms) if (has(room.name)) places.push({ kind: "room", block, floor, room });
  }
  // An exact room code ("cs1") goes ahead of the rooms it is a prefix of ("CS-10").
  if (exact?.kind === "room") {
    const i = places.findIndex((p) => p.kind === "room" && p.room.id === exact.room.id);
    if (i > 0) places.unshift(...places.splice(i, 1));
  }

  return { questions: qs, teachers: ts, places: places.slice(0, LIMIT.places) };
}
