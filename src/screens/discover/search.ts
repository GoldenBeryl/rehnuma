import { blocks, defaultFloor, searchCampus, type Block, type Floor, type Room } from "../../campus/geometry";
import { teachers, type Question, type Teacher } from "../../data";

/** A place result: a room (with its block and floor) or a whole block. */
export type PlaceResult =
  | { kind: "room"; block: Block; floor: Floor; room: Room }
  | { kind: "block"; block: Block; floor: number };

export interface DiscoverResults {
  questions: Question[];
  teachers: Teacher[];
  places: PlaceResult[];
}

/** Shortest query that searches; one letter matches too much to be useful. */
export const MIN_QUERY = 2;
const LIMIT = { questions: 5, teachers: 4, places: 5 } as const;

/** Lower-case, letters and digits only, so "CS - 12", "cs12" and "CS-12" compare equal. */
const normalise = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");

const has = (key: string, ...fields: (string | null | undefined)[]) => fields.some((f) => f && normalise(f).includes(key));

/**
 * Everything on Discover that matches what the student typed: questions (title,
 * body, topic, answer), verified teachers (name, role, department) and campus
 * places (rooms by code or name, blocks by name or what they're known as).
 * Forgiving of case, spaces and punctuation. Empty for queries under two characters.
 */
export function searchDiscover(query: string, questions: readonly Question[]): DiscoverResults {
  const key = normalise(query);
  if (key.length < MIN_QUERY) return { questions: [], teachers: [], places: [] };

  const qs = questions.filter((q) => has(key, q.title, q.body, q.topic, q.answer?.text)).slice(0, LIMIT.questions);
  const ts = teachers.filter((t) => has(key, t.name, t.role, t.department)).slice(0, LIMIT.teachers);

  const places: PlaceResult[] = [];
  const exact = searchCampus(query);
  if (exact?.kind === "block") places.push({ kind: "block", block: exact.block, floor: defaultFloor(exact.block) });
  for (const block of blocks) {
    if (exact?.kind !== "block" && has(key, block.name, block.known)) places.push({ kind: "block", block, floor: defaultFloor(block) });
    for (const floor of block.floors)
      for (const room of floor.rooms) if (has(key, room.name)) places.push({ kind: "room", block, floor, room });
  }
  // An exact room code ("cs1") goes ahead of the rooms it is a prefix of ("CS-10").
  if (exact?.kind === "room") {
    const i = places.findIndex((p) => p.kind === "room" && p.room.id === exact.room.id);
    if (i > 0) places.unshift(...places.splice(i, 1));
  }

  return { questions: qs, teachers: ts, places: places.slice(0, LIMIT.places) };
}
