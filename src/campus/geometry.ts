/**
 * Campus geometry for FAST Lahore: the layout (blocks, floors, rooms, landmarks)
 * and room/block search. Pure data and functions, no React.
 *
 * Coordinates are **map units** on a north-up plane: x grows east, y grows
 * south, origin at the north-west corner. The plane is `CAMPUS_SIZE` units,
 * and one unit is `METRES_PER_UNIT` metres (the campus is roughly 300 m × 210 m).
 * Placements are approximate, transcribed from the "FAST LHR Map" reference.
 */

export interface Point {
  x: number;
  y: number;
}

/** An axis-aligned footprint in map units; (x, y) is the north-west corner. */
export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Room {
  /** Unique across the campus; coded rooms use their code ("CS-12"). */
  id: string;
  name: string;
}

export interface Floor {
  /** 0 is ground, negatives are basements, 1 is the 1st floor, and so on. */
  level: number;
  /** Short tab label: "Basement", "Ground", "1st". */
  label: string;
  /** Full name for screen readers and sentences: "1st floor". */
  name: string;
  rooms: Room[];
}

export type BlockId = "A" | "B" | "C" | "D" | "E" | "F";

export interface Block {
  id: BlockId;
  /** "C-Block" */
  name: string;
  /** What the block is known as: "CS Dept", "Library". */
  known: string;
  footprint: Rect;
  /** Floors bottom to top. Storeys above ground = floors with level >= 0. */
  floors: Floor[];
}

export type LandmarkKind = "gate" | "ground" | "court" | "parking" | "building" | "walkway" | "lawn";

export interface Landmark {
  id: string;
  name: string;
  kind: LandmarkKind;
  /** Gates are points; everything else has a footprint. */
  footprint?: Rect;
  point?: Point;
  /** Optional detail line ("Main entry", "Jummah 1:10 PM"). */
  note?: string;
}

export const CAMPUS_SIZE = { width: 300, height: 210 } as const;
/** Metres per map unit. Distances in metres are `units * METRES_PER_UNIT`. */
export const METRES_PER_UNIT = 1;

// ---------- Layout data ----------

const range = (prefix: string, from: number, to: number, sep = "-"): Room[] =>
  Array.from({ length: to - from + 1 }, (_, i) => {
    const id = `${prefix}${sep}${from + i}`;
    return { id, name: id };
  });
const named = (...names: string[]): Room[] => names.map((name) => ({ id: name, name }));

const floor = (level: number, rooms: Room[], basementName = "Basement"): Floor => {
  const ordinal = ["Ground", "1st", "2nd", "3rd", "4th"][level];
  if (level < 0) return { level, label: basementName, name: basementName, rooms };
  return { level, label: ordinal, name: `${ordinal} floor`, rooms };
};

export const blocks: Block[] = [
  {
    id: "A",
    name: "A-Block",
    known: "Admin",
    footprint: { x: 104, y: 133, w: 113, h: 29 },
    floors: [floor(0, named("Admin Office", "Accounts", "Registrar", "Student Affairs")), floor(1, range("A", 101, 106))],
  },
  {
    id: "B",
    name: "B-Block",
    known: "Civil Dept",
    footprint: { x: 23, y: 155, w: 55, h: 38 },
    floors: [
      floor(-1, range("CE Lab", 1, 5, " ")),
      floor(0, [...named("Girls Common Room"), ...range("Eng Lab", 1, 6, " "), ...named("CS Lab 9")]),
      floor(1, [...range("CE", 6, 11), ...range("B", 111, 114), ...named("Drawing Lab")]),
      floor(2, [...range("CE", 12, 14), ...range("B", 204, 207)]),
    ],
  },
  {
    id: "C",
    name: "C-Block",
    known: "CS Dept",
    footprint: { x: 219, y: 87, w: 26, h: 69 },
    floors: [
      floor(-1, [...range("CS", 1, 4), ...named("FYP Lab")]),
      floor(0, named("Auditorium", "Medical Centre", "CS Office")),
      floor(1, range("CS", 5, 9)),
      floor(2, range("CS", 10, 16)),
    ],
  },
  {
    id: "D",
    name: "D-Block",
    known: "Electrical & Management",
    footprint: { x: 115, y: 78, w: 104, h: 29 },
    floors: [
      floor(-1, [...named("Micro Lab"), ...range("E-Lab", 1, 4, " ")]),
      floor(0, [...named("Student Lounge"), ...range("D-Lab", 1, 3, " ")]),
      floor(1, [...range("CS Lab", 6, 8, " "), ...named("Physics Lab", "Embedded Lab"), ...range("E&M", 1, 5)]),
      floor(2, [...range("E&M", 6, 10), ...range("CS Lab", 10, 12, " ")]),
    ],
  },
  {
    id: "E",
    name: "E-Block",
    known: "Library",
    footprint: { x: 23, y: 110, w: 55, h: 43 },
    floors: [
      floor(0, named("Circulation Desk", "Main Reading Hall")),
      floor(1, named("Quiet Reading Hall", "Digital Library")),
      floor(2, range("E", 201, 204)),
      floor(3, range("E", 301, 304)),
    ],
  },
  {
    id: "F",
    name: "F-Block",
    known: "New Building",
    footprint: { x: 29, y: 3, w: 104, h: 58 },
    floors: [
      floor(-2, named("Student Car Parking"), "Basement II"),
      floor(-1, named("Faculty Parking"), "Basement I"),
      floor(0, named("Cafe")),
      floor(1, named("Faculty Offices", "Academic Office")),
      floor(2, [...range("F", 201, 206), ...range("NF", 201, 210)]),
      floor(3, [...range("NF", 301, 310), ...range("CS Lab", 13, 15, " ")]),
    ],
  },
];

export const landmarks: Landmark[] = [
  { id: "highway", name: "Highway", kind: "walkway", footprint: { x: 79, y: 70, w: 16, h: 132 }, note: "Main walkway" },
  { id: "cricket", name: "Cricket Ground", kind: "ground", footprint: { x: 152, y: 20, w: 136, h: 52 } },
  { id: "futsal", name: "Futsal", kind: "court", footprint: { x: 213, y: 4, w: 41, h: 14 } },
  { id: "basketball", name: "Basketball", kind: "court", footprint: { x: 196, y: 4, w: 15, h: 14 } },
  { id: "badminton", name: "Badminton", kind: "court", footprint: { x: 230, y: 160, w: 14, h: 12 } },
  { id: "car-parking", name: "Car Parking", kind: "parking", footprint: { x: 137, y: 6, w: 12, h: 64 } },
  { id: "bike-parking", name: "Bike Parking", kind: "parking", footprint: { x: 152, y: 4, w: 42, h: 14 } },
  { id: "cafe", name: "New FAST Cafe", kind: "building", footprint: { x: 249, y: 166, w: 19, h: 20 } },
  { id: "masjid", name: "Masjid", kind: "building", footprint: { x: 29, y: 196, w: 43, h: 11 }, note: "Jummah 1:10 PM" },
  { id: "bookshop", name: "Book & PhotoCopy", kind: "building", footprint: { x: 5, y: 34, w: 22, h: 27 } },
  { id: "lawn-d", name: "Lawn", kind: "lawn", footprint: { x: 100, y: 110, w: 115, h: 18 } },
  { id: "lawn-a", name: "Lawn", kind: "lawn", footprint: { x: 100, y: 166, w: 140, h: 22 } },
  { id: "gate-3", name: "Gate 3", kind: "gate", point: { x: 2, y: 78 }, note: "Bike and car entry" },
  { id: "gate-5", name: "Gate 5", kind: "gate", point: { x: 173, y: 207 }, note: "Main entry" },
];

/** Where "you are here" starts: Gate 5, the main entry. */
export const START_POINT: Point = { x: 173, y: 207 };

// ---------- Lookups ----------

export function getBlock(id: string | null | undefined): Block | undefined {
  return blocks.find((b) => b.id === id);
}

export function blockCentre(block: Block): Point {
  const { x, y, w, h } = block.footprint;
  return { x: x + w / 2, y: y + h / 2 };
}

/** Storeys above ground (ground counts as one). */
export function storeys(block: Block): number {
  return block.floors.filter((f) => f.level >= 0).length;
}

/** The floor a block opens on: ground if it has one, else its lowest. */
export function defaultFloor(block: Block): number {
  return block.floors.some((f) => f.level === 0) ? 0 : block.floors[0].level;
}

// ---------- Search ----------

export type CampusMatch =
  | { kind: "room"; block: Block; floor: Floor; room: Room }
  | { kind: "block"; block: Block };

/** Lower-case and drop everything but letters and digits: "CS - 12" → "cs12". */
const normalise = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");

const roomIndex = new Map<string, Extract<CampusMatch, { kind: "room" }>>();
for (const block of blocks)
  for (const fl of block.floors)
    for (const room of fl.rooms) roomIndex.set(normalise(room.name), { kind: "room", block, floor: fl, room });

const blockIndex = new Map<string, Block>();
for (const block of blocks) {
  const id = block.id.toLowerCase();
  for (const key of [`${id}block`, `block${id}`, normalise(block.known)]) blockIndex.set(key, block);
}

/**
 * Find a room or block from what a student typed. Forgiving of case, spaces
 * and punctuation ("cs12", "CS 12" and "CS-12" all find CS-12; "c block" and
 * "library" find blocks). Returns null when nothing matches.
 */
export function searchCampus(query: string): CampusMatch | null {
  const key = normalise(query);
  if (!key) return null;
  const room = roomIndex.get(key);
  if (room) return room;
  const block = blockIndex.get(key);
  return block ? { kind: "block", block } : null;
}

/** Look a room up by its id (as stored in map navigation state). */
export function findRoomById(roomId: string): Extract<CampusMatch, { kind: "room" }> | null {
  for (const block of blocks)
    for (const fl of block.floors) {
      const room = fl.rooms.find((r) => r.id === roomId);
      if (room) return { kind: "room", block, floor: fl, room };
    }
  return null;
}

// ---------- Distance and direction ----------

export type CompassPoint = "north" | "north-east" | "east" | "south-east" | "south" | "south-west" | "west" | "north-west";
const COMPASS_POINTS: CompassPoint[] = ["north", "north-east", "east", "south-east", "south", "south-west", "west", "north-west"];

export interface Direction {
  /** Straight-line distance in metres. */
  metres: number;
  /** Degrees clockwise from north, 0 ≤ bearing < 360. */
  bearing: number;
  /** The nearest of the eight compass points. */
  label: CompassPoint;
}

/** Distance and direction from one map point to another. */
export function directionTo(from: Point, to: Point): Direction {
  const east = to.x - from.x;
  const north = from.y - to.y; // y grows south
  const metres = Math.hypot(east, north) * METRES_PER_UNIT;
  const bearing = ((Math.atan2(east, north) * 180) / Math.PI + 360) % 360;
  return { metres, bearing, label: COMPASS_POINTS[Math.round(bearing / 45) % 8] };
}

/**
 * Distance and direction from a point to a block's centre. `inside` is true
 * when the point is within the block's footprint (you're already there).
 */
export function directionToBlock(from: Point, block: Block): Direction & { inside: boolean } {
  const { x, y, w, h } = block.footprint;
  const inside = from.x >= x && from.x <= x + w && from.y >= y && from.y <= y + h;
  return { ...directionTo(from, blockCentre(block)), inside };
}

/** Round metres the way you'd say them: nearest 5 under 50 m, else nearest 10. */
export function approxMetres(metres: number): number {
  const step = metres < 50 ? 5 : 10;
  return Math.round(metres / step) * step;
}

/** Keep a point on the campus plane. */
export function clampToCampus(p: Point): Point {
  return {
    x: Math.min(CAMPUS_SIZE.width, Math.max(0, p.x)),
    y: Math.min(CAMPUS_SIZE.height, Math.max(0, p.y)),
  };
}
