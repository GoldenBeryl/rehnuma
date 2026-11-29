import { moodSuggestions, quotesByMood, seedMoodHistory, type MoodId, type MoodSuggestion, type Quote } from "../../../data";

/** Local calendar day, "2026-03-02". The mood and its quote are per day. */
export function dayKey(date: Date): string {
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${m}-${d}`;
}

/** Whole days since 1 Jan 1970 for the local date, so the quote turns over at local midnight. */
function dayNumber(date: Date): number {
  return Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000);
}

/** Today's quote and suggestion for a mood: the same all day, the next in the pool tomorrow. */
export function moodOfDay(mood: MoodId, date: Date): { quote: Quote; suggestion: MoodSuggestion } {
  const pool = quotesByMood[mood];
  return { quote: pool[dayNumber(date) % pool.length], suggestion: moodSuggestions[mood] };
}

export type TimeOfDay = "dawn" | "day" | "dusk" | "night";

/** The faint tint behind the card. Lahore-ish hours; exact sunrise doesn't matter here. */
export function timeOfDay(date: Date): TimeOfDay {
  const h = date.getHours() + date.getMinutes() / 60;
  if (h >= 5 && h < 8) return "dawn";
  if (h >= 8 && h < 17) return "day";
  if (h >= 17 && h < 19.5) return "dusk";
  return "night";
}

const STORAGE_KEY = "rehnuma.mood";
const moodIds: readonly MoodId[] = ["calm", "motivated", "curious", "overwhelmed"];

/** The mood picked today, or null if none was picked today (older picks are ignored). */
export function loadMood(today: Date): MoodId | null {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null") as { mood?: string; day?: string } | null;
    if (saved?.day === dayKey(today) && moodIds.includes(saved.mood as MoodId)) return saved.mood as MoodId;
  } catch {
    // storage blocked or garbled: start fresh
  }
  return null;
}

export function saveMood(mood: MoodId, today: Date): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ mood, day: dayKey(today) }));
    const history = loadHistory();
    history[dayKey(today)] = mood;
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
  } catch {
    // storage unavailable: the pick lasts for this session only
  }
}

const HISTORY_KEY = "rehnuma.moodHistory";

function loadHistory(): Record<string, MoodId> {
  try {
    const saved = JSON.parse(localStorage.getItem(HISTORY_KEY) ?? "{}") as Record<string, string>;
    return Object.fromEntries(Object.entries(saved).filter(([, m]) => moodIds.includes(m as MoodId))) as Record<string, MoodId>;
  } catch {
    return {};
  }
}

/**
 * How many days in a row, ending today, have been Overwhelmed: today's pick,
 * then earlier days from storage, falling back to the demo seed.
 */
export function overwhelmedStreak(today: Date, todaysMood: MoodId | null): number {
  if (todaysMood !== "overwhelmed") return 0;
  const history = loadHistory();
  let streak = 1;
  for (let back = 1; back <= 14; back++) {
    const day = new Date(today.getFullYear(), today.getMonth(), today.getDate() - back);
    const mood = history[dayKey(day)] ?? seedMoodHistory.find((s) => s.daysAgo === back)?.mood;
    if (mood !== "overwhelmed") break;
    streak++;
  }
  return streak;
}

const DISMISS_KEY = "rehnuma.safetyNet.dismissed";

/** The safety net was set aside today ("Not now"); it may come back another day. */
export function safetyNetDismissed(today: Date): boolean {
  try {
    return localStorage.getItem(DISMISS_KEY) === dayKey(today);
  } catch {
    return false;
  }
}

export function dismissSafetyNet(today: Date): void {
  try {
    localStorage.setItem(DISMISS_KEY, dayKey(today));
  } catch {
    // storage unavailable: it stays dismissed for this view only
  }
}

/** The mood checked in on `day`: today's pick, then storage, then the demo seed. Null if none. */
export function moodOn(day: Date, today: Date): MoodId | null {
  const back = Math.round((Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()) - Date.UTC(day.getFullYear(), day.getMonth(), day.getDate())) / 86_400_000);
  if (back === 0) return loadMood(today);
  const history = loadHistory();
  return history[dayKey(day)] ?? seedMoodHistory.find((s) => s.daysAgo === back)?.mood ?? null;
}
