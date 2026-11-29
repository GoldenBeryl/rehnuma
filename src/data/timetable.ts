/**
 * Abdullah's weekly timetable (BSCS semester 4, section 4B), using FAST Lahore's
 * 80-minute slots and real-style room names. Teaching days are Monday to Friday.
 */
export type Weekday = 1 | 2 | 3 | 4 | 5; // Monday = 1, as in Date#getDay()

/** Campus blocks, as letters. The map ticket turns these into places. */
export type BlockLetter = "A" | "B" | "C" | "D" | "E" | "F";

export interface TimetableClass {
  id: string;
  courseCode: string;
  course: string;
  day: Weekday;
  /** 24-hour "HH:MM", local time. */
  start: string;
  end: string;
  room: string;
  block: BlockLetter;
}

const OS = { courseCode: "CS2006", course: "Operating Systems" };
const DB = { courseCode: "CS2005", course: "Database Systems" };
const TOA = { courseCode: "CS3005", course: "Theory of Automata" };
const PS = { courseCode: "MT2005", course: "Probability & Statistics" };
const SE = { courseCode: "SE2001", course: "Software Engineering" };
const COAL = { courseCode: "EE2003", course: "Computer Organization & Assembly" };

export const timetable: readonly TimetableClass[] = [
  // Monday
  { id: "mon-1", ...OS, day: 1, start: "08:30", end: "09:50", room: "CS-12", block: "C" },
  { id: "mon-2", ...DB, day: 1, start: "10:00", end: "11:20", room: "A-104", block: "A" },
  { id: "mon-3", ...TOA, day: 1, start: "11:30", end: "12:50", room: "CS-7", block: "C" },
  { id: "mon-4", ...PS, day: 1, start: "13:00", end: "14:20", room: "B-206", block: "B" },
  // Tuesday
  { id: "tue-1", ...SE, day: 2, start: "08:30", end: "09:50", room: "E-301", block: "E" },
  { id: "tue-2", ...COAL, day: 2, start: "10:00", end: "11:20", room: "B-112", block: "B" },
  { id: "tue-3", ...OS, day: 2, start: "11:30", end: "12:50", room: "CS-12", block: "C" },
  // Wednesday
  { id: "wed-1", ...DB, day: 3, start: "10:00", end: "11:20", room: "A-104", block: "A" },
  { id: "wed-2", ...TOA, day: 3, start: "11:30", end: "12:50", room: "CS-7", block: "C" },
  { id: "wed-3", ...PS, day: 3, start: "14:30", end: "15:50", room: "B-206", block: "B" },
  // Thursday
  { id: "thu-1", ...SE, day: 4, start: "08:30", end: "09:50", room: "E-301", block: "E" },
  { id: "thu-2", ...COAL, day: 4, start: "11:30", end: "12:50", room: "D-Lab 2", block: "D" },
  { id: "thu-3", ...DB, day: 4, start: "13:00", end: "14:20", room: "F-205", block: "F" },
  // Friday (short day for Jummah)
  { id: "fri-1", ...OS, day: 5, start: "08:30", end: "09:50", room: "CS-12", block: "C" },
  { id: "fri-2", ...TOA, day: 5, start: "10:00", end: "11:20", room: "CS-7", block: "C" },
  { id: "fri-3", ...SE, day: 5, start: "11:30", end: "12:50", room: "E-301", block: "E" },
];

/** Friday's congregational prayer. Classes end early on Fridays to make room for it. */
export const jumuah = { day: 5 as Weekday, start: "13:10", end: "14:00", place: "Masjid" } as const;
