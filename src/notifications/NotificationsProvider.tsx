import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { student } from "../data";
import { useClock, useNow } from "../clock/clock";
import { useFeed } from "../feed/FeedProvider";
import { SettingsContext } from "../settings/SettingsProvider";
import { deriveNotifications, NEW_ON_START, type AppNotification } from "./notifications";

export interface ListedNotification extends AppNotification {
  unread: boolean;
}

export interface Notifications {
  items: readonly ListedNotification[];
  unreadCount: number;
  markRead(id: string): void;
  markAllRead(): void;
}

const NotificationsContext = createContext<Notifications | null>(null);

/** The student's notifications for the session: derived from the feed, with what they've read. */
export function NotificationsProvider({ children }: { children: ReactNode }) {
  const clock = useClock();
  const now = useNow();
  const { questions } = useFeed();
  // At start, everything but the newest few is already read: history, not news.
  const [read, setRead] = useState<ReadonlySet<string>>(
    () => new Set(deriveNotifications(questions, student.fullName, clock()).slice(NEW_ON_START).map((n) => n.id)),
  );

  // "When a teacher answers you" off: answers, Seen and Writing stay out of the list and the dot.
  const notifyAnswers = useContext(SettingsContext)?.settings.notifyAnswers ?? true;
  const list = useMemo(
    () =>
      deriveNotifications(questions, student.fullName, now).filter(
        (n) => notifyAnswers || !(n.kind === "answer" || n.kind === "seen" || n.kind === "writing"),
      ),
    [questions, now, notifyAnswers],
  );
  const markRead = useCallback((id: string) => setRead((r) => (r.has(id) ? r : new Set(r).add(id))), []);
  const markAllRead = useCallback(() => setRead((r) => new Set([...r, ...list.map((n) => n.id)])), [list]);

  const value = useMemo<Notifications>(() => {
    const items = list.map((n) => ({ ...n, unread: !read.has(n.id) }));
    return { items, unreadCount: items.filter((n) => n.unread).length, markRead, markAllRead };
  }, [list, read, markRead, markAllRead]);

  return <NotificationsContext.Provider value={value}>{children}</NotificationsContext.Provider>;
}

export function useNotifications(): Notifications {
  const ctx = useContext(NotificationsContext);
  if (!ctx) throw new Error("useNotifications must be used inside NotificationsProvider");
  return ctx;
}
