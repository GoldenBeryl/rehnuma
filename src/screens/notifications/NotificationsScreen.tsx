import { useEffect, useRef } from "react";
import { initialsOf, teacherById } from "../../data";
import { useNow } from "../../clock/clock";
import { useNav } from "../../nav/NavProvider";
import { formatAgo } from "../../feed/time";
import { Mascot } from "../../components/Mascot";
import { useNotifications, type ListedNotification } from "../../notifications/NotificationsProvider";
import { TeacherAvatar } from "../question/TeacherBits";
import "../question/question.css";
import "./notifications.css";

/** Notifications, opened from the bell on Home: New first, then Earlier. Tapping one goes to it. */
export function NotificationsScreen() {
  const { dispatch } = useNav();
  const { items, unreadCount, markAllRead } = useNotifications();
  const titleRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => titleRef.current?.focus({ preventScroll: true }), []);
  const fresh = items.filter((n) => n.unread);
  const earlier = items.filter((n) => !n.unread);

  return (
    <div className="screen notifications">
      <div className="top-bar">
        <button type="button" className="back-button" onClick={() => dispatch({ type: "back" })}>
          <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
            <path d="M12.5 4.5 7 10l5.5 5.5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Back
        </button>
      </div>
      <header className="notifications__header">
        <h1 ref={titleRef} tabIndex={-1} className="screen-header__title notifications__title">
          Notifications
        </h1>
        {unreadCount > 0 && (
          <button type="button" className="text-button" onClick={markAllRead}>
            Mark all as read
          </button>
        )}
      </header>

      {items.length === 0 || (fresh.length === 0 && earlier.length === 0) ? (
        <Empty />
      ) : (
        <>
          {fresh.length > 0 ? <Group title="New" items={fresh} /> : <Empty compact />}
          {earlier.length > 0 && <Group title="Earlier" items={earlier} />}
        </>
      )}
    </div>
  );
}

function Group({ title, items }: { title: string; items: readonly ListedNotification[] }) {
  const id = `notifications-${title.toLowerCase()}`;
  return (
    <section aria-labelledby={id} className="notifications__group">
      <h2 id={id} className="eyebrow">
        {title}
      </h2>
      <ul className="notifications__list">
        {items.map((n) => (
          <Row key={n.id} item={n} />
        ))}
      </ul>
    </section>
  );
}

function Row({ item }: { item: ListedNotification }) {
  const now = useNow();
  const { dispatch } = useNav();
  const { markRead } = useNotifications();
  const teacher = item.teacherId ? safeTeacher(item.teacherId) : null;
  return (
    <li>
      <button
        type="button"
        className="notification"
        data-unread={item.unread || undefined}
        onClick={() => {
          markRead(item.id);
          dispatch(item.go);
        }}
      >
        <span className="notification__icon" aria-hidden="true">
          {teacher ? (
            <TeacherAvatar teacher={teacher} size={40} />
          ) : item.person ? (
            <span className="notification__glyph">{initialsOf(item.person)}</span>
          ) : (
            <KindIcon kind={item.kind} />
          )}
        </span>
        <span className="notification__text">
          <span className="notification__title">
            {item.unread && <span className="visually-hidden">New: </span>}
            {item.title}
          </span>
          <span className="notification__detail">{item.kind === "class" ? item.detail : `“${item.detail}”`}</span>
          <span className="notification__time">{item.kind === "class" ? "Reminder" : formatAgo(item.at, now)}</span>
        </span>
        {item.unread && <span className="notification__dot" aria-hidden="true" />}
      </button>
    </li>
  );
}

function Empty({ compact = false }: { compact?: boolean }) {
  return (
    <div className="notifications__empty" data-compact={compact || undefined} role="status">
      {!compact && (
        <span aria-hidden="true">
          <Mascot name="sprout" size={64} label="" expression="calm" squashOnTap={false} />
        </span>
      )}
      <p className="notifications__empty-title">You're all caught up</p>
      {!compact && <p className="notifications__empty-body">When a teacher sees or answers your question, it shows up here.</p>}
    </div>
  );
}

function KindIcon({ kind }: { kind: ListedNotification["kind"] }) {
  return (
    <span className="notification__glyph" data-kind={kind}>
      <svg width="20" height="20" viewBox="0 0 20 20">
        <rect x="3" y="4.5" width="14" height="12" rx="3" fill="none" stroke="currentColor" strokeWidth="1.6" />
        <path d="M3 8.5h14M7 3v3M13 3v3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    </span>
  );
}

/** Replies can come from students; only teachers have avatars. */
function safeTeacher(id: string) {
  try {
    return teacherById(id);
  } catch {
    return null;
  }
}
