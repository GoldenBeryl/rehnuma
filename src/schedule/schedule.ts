import { jumuah, type TimetableClass } from "../data";

/** How a class's day reads relative to "now": "Today", "Tomorrow" or a weekday name. */
export type DayLabel = "Today" | "Tomorrow" | (string & {});

export interface UpcomingClass {
  entry: TimetableClass;
  /** The class's start, as a real date. */
  startsAt: Date;
  endsAt: Date;
  dayLabel: DayLabel;
  /** True while the class is in progress. */
  isNow: boolean;
}

export interface UpNext {
  classes: UpcomingClass[];
  /** Today had classes and every one of them has finished. */
  doneForToday: boolean;
}

const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

function at(day: Date, hhmm: string): Date {
  const [h, m] = hhmm.split(":").map(Number);
  return new Date(day.getFullYear(), day.getMonth(), day.getDate(), h, m);
}

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function addDays(date: Date, days: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

function dayLabel(day: Date, today: Date): DayLabel {
  const diff = Math.round((startOfDay(day).getTime() - today.getTime()) / 86_400_000);
  if (diff === 0) return "Today";
  if (diff === 1) return "Tomorrow";
  return WEEKDAYS[day.getDay()];
}

/**
 * The next classes from `now`: anything not yet finished today, then following
 * days in order, rolling over weekends. Returns at most `limit` classes.
 */
export function upNext(timetable: readonly TimetableClass[], now: Date, limit = 3): UpNext {
  const today = startOfDay(now);
  const classes: UpcomingClass[] = [];

  // A week ahead is always enough to reach the next teaching day.
  for (let offset = 0; offset <= 7 && classes.length < limit; offset++) {
    const day = addDays(today, offset);
    const todays = timetable
      .filter((c) => c.day === day.getDay())
      .map((entry) => ({ entry, startsAt: at(day, entry.start), endsAt: at(day, entry.end) }))
      .filter((c) => c.endsAt > now)
      .sort((a, b) => a.startsAt.getTime() - b.startsAt.getTime());
    for (const c of todays) {
      if (classes.length >= limit) break;
      classes.push({ ...c, dayLabel: dayLabel(day, today), isNow: c.startsAt <= now });
    }
  }

  const hadClassesToday = timetable.some((c) => c.day === now.getDay());
  const doneForToday = hadClassesToday && !classes.some((c) => c.dayLabel === "Today");
  return { classes, doneForToday };
}

export interface JumuahBreak {
  startsAt: Date;
  endsAt: Date;
  dayLabel: DayLabel;
  place: string;
}

/**
 * The Jumu'ah break to show alongside Up next: today's if it's Friday and the
 * prayer hasn't finished, otherwise the Friday of any listed class. Null if
 * none of the listed days is a Friday.
 */
export function jumuahBreak(classes: readonly UpcomingClass[], now: Date): JumuahBreak | null {
  const today = startOfDay(now);
  const days = [today, ...classes.map((c) => startOfDay(c.startsAt))];
  for (const day of days) {
    if (day.getDay() !== jumuah.day) continue;
    const startsAt = at(day, jumuah.start);
    const endsAt = at(day, jumuah.end);
    if (endsAt <= now) continue;
    return { startsAt, endsAt, dayLabel: dayLabel(day, today), place: jumuah.place };
  }
  return null;
}

/** "8:30 AM" style time. */
export function formatClassTime(date: Date): string {
  const h = date.getHours() % 12 || 12;
  const m = String(date.getMinutes()).padStart(2, "0");
  return `${h}:${m} ${date.getHours() < 12 ? "AM" : "PM"}`;
}
