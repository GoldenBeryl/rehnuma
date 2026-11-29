import { teacherById, timetable, type Question } from "../data";
import { formatClassTime, upNext } from "../schedule/schedule";
import type { NavAction } from "../nav/navigation";
import { selectionForRoom } from "../campus/mapLink";

export type NotificationKind = "answer" | "writing" | "seen" | "reply" | "class";

export interface AppNotification {
  /** Stable while the thing it's about doesn't change, so read state survives re-renders. */
  id: string;
  kind: NotificationKind;
  /** The line itself, e.g. "Mahnoor answered your question". */
  title: string;
  /** The question's title, or the class's room and time. */
  detail: string;
  /** When it happened (ISO local), for ordering and "2h ago". */
  at: string;
  /** Where tapping it goes. */
  go: NavAction;
  /** Who it's about, for the avatar; null for reminders. */
  teacherId: string | null;
  /** A student who replied, for an initials avatar. */
  person?: string;
}

const toLocalIso = (d: Date) => {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}:00`;
};

/**
 * Everything worth telling the student, newest first: answers, "seen" and
 * "writing" on their own questions, replies from others, and their next class.
 * Derived from the feed, so it is always in step with the question screens.
 */
export function deriveNotifications(questions: readonly Question[], studentName: string, now: Date): AppNotification[] {
  const list: AppNotification[] = [];
  for (const q of questions) {
    if (!q.mine || q.pending) continue;
    const open: NavAction = { type: "openQuestion", questionId: q.id };
    if (q.answer) {
      const t = teacherById(q.answer.teacherId);
      list.push({ id: `answer:${q.id}`, kind: "answer", title: `${t.shortName} answered your question`, detail: q.title, at: q.answer.answeredAt, go: open, teacherId: t.id });
    } else if (q.activity) {
      const t = teacherById(q.activity.seenBy);
      list.push(
        q.activity.writing
          ? { id: `writing:${q.id}`, kind: "writing", title: `${t.shortName} is writing an answer`, detail: q.title, at: q.activity.seenAt, go: open, teacherId: t.id }
          : { id: `seen:${q.id}`, kind: "seen", title: `${t.shortName} saw your question`, detail: q.title, at: q.activity.seenAt, go: open, teacherId: t.id },
      );
    }
    for (const r of q.replies) {
      if (r.author === studentName) continue;
      list.push({ id: `reply:${q.id}:${r.id}`, kind: "reply", title: `${r.author} replied`, detail: q.title, at: r.at, go: open, teacherId: r.teacherId ?? null, person: r.author });
    }
  }

  const next = upNext(timetable, now, 1).classes[0];
  if (next) {
    const { entry } = next;
    const when = next.isNow ? "now" : `${next.dayLabel === "Today" || next.dayLabel === "Tomorrow" ? next.dayLabel.toLowerCase() : next.dayLabel} at ${formatClassTime(next.startsAt)}`;
    list.push({
      id: `class:${entry.id}:${next.startsAt.toDateString()}`,
      kind: "class",
      title: `${entry.course} ${next.isNow ? "is on now" : `is ${when}`}`,
      detail: `${entry.room}, ${entry.block}-Block · tap for the map`,
      at: toLocalIso(now),
      go: { type: "openMap", select: selectionForRoom(entry.room) },
      teacherId: null,
    });
  }

  return list.sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime());
}

/** On first open, only the few newest count as new; the rest is history. */
export const NEW_ON_START = 3;
