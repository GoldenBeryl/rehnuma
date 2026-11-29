import { useNav } from "../../nav/NavProvider";
import { useNotifications } from "../../notifications/NotificationsProvider";
import "./notifications.css";

/** Home's bell: opens Notifications; a lime count shows what's new. */
export function Bell() {
  const { dispatch } = useNav();
  const { unreadCount } = useNotifications();
  return (
    <button
      type="button"
      className="bell"
      aria-label={unreadCount > 0 ? `Notifications, ${unreadCount} new` : "Notifications"}
      onClick={() => dispatch({ type: "openNotifications" })}
    >
      <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
        <path
          d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15L6 16.5Z"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
        <path d="M10 20.5a2 2 0 0 0 4 0" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      </svg>
      {unreadCount > 0 && (
        <span className="bell__count" aria-hidden="true">
          {unreadCount > 9 ? "9+" : unreadCount}
        </span>
      )}
    </button>
  );
}
