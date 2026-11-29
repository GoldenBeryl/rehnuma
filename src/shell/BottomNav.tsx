import { useRef, useState, type ReactNode } from "react";
import { NavLean, pickMascot, type Lean } from "./NavLean";
import "./nav-lean.css";
import { useNav } from "../nav/NavProvider";
import { useFeed } from "../feed/FeedProvider";
import { useNow } from "../clock/clock";
import type { TabId } from "../nav/navigation";

interface TabDef {
  id: TabId;
  label: string;
  icon: ReactNode;
}

const stroke = { fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round" } as const;

const tabs: TabDef[] = [
  {
    id: "home",
    label: "Home",
    icon: <path {...stroke} d="M4 10.5 12 4l8 6.5V19a1 1 0 0 1-1 1h-4.5v-5.5h-5V20H5a1 1 0 0 1-1-1v-8.5Z" />,
  },
  {
    id: "ask",
    label: "Ask",
    icon: (
      <>
        <path {...stroke} d="M5 5.5h14a1.5 1.5 0 0 1 1.5 1.5v8.5A1.5 1.5 0 0 1 19 17h-7l-4.5 3.5V17H5a1.5 1.5 0 0 1-1.5-1.5V7A1.5 1.5 0 0 1 5 5.5Z" />
        <path {...stroke} d="M12 8.5v5M9.5 11h5" />
      </>
    ),
  },
  {
    id: "discover",
    label: "Discover",
    icon: (
      <>
        <circle {...stroke} cx="12" cy="12" r="8.5" />
        <path {...stroke} d="m15.5 8.5-2.2 4.8-4.8 2.2 2.2-4.8 4.8-2.2Z" />
      </>
    ),
  },
  {
    id: "journey",
    label: "Journey",
    icon: (
      <>
        <circle {...stroke} cx="6" cy="18" r="2" />
        <circle {...stroke} cx="18" cy="6" r="2" />
        <path {...stroke} d="M8 18h6.5a3 3 0 0 0 0-6h-5a3 3 0 0 1 0-6H16" />
      </>
    ),
  },
  {
    id: "profile",
    label: "Profile",
    icon: (
      <>
        <circle {...stroke} cx="12" cy="8.5" r="3.5" />
        <path {...stroke} d="M5 19.5c1.2-3.3 3.8-5 7-5s5.8 1.7 7 5" />
      </>
    ),
  },
];

/**
 * Five equal, flat tabs. The current screen is marked in lime and announced as
 * the current page. Tapping a tab sends a random mascot up to lean on the bar
 * beside it for a moment (not for Ask, whose sheet covers the bar).
 */
export function BottomNav() {
  const { state, dispatch } = useNav();
  const [lean, setLean] = useState<Lean | null>(null);
  const leans = useRef(0);
  const now = useNow();
  const unread = useFeed().unreadAnswers(now).length;

  const sendMascot = (index: number) => {
    setLean((previous) => ({
      key: ++leans.current,
      name: pickMascot(previous?.name ?? null),
      at: (index + 0.5) / tabs.length,
      // Stand on the roomier side: right of the left-hand tabs, left of the right-hand ones.
      side: index < 3 ? "right" : "left",
    }));
  };

  return (
    <nav className="bottom-nav" aria-label="Main">
      {lean && <NavLean key={lean.key} lean={lean} onDone={() => setLean(null)} />}
      {unread > 0 && (
        <span id="home-unread" hidden>
          {unread === 1 ? "1 new answer to your question" : `${unread} new answers to your questions`}
        </span>
      )}
      {tabs.map((tab, index) => {
        const isAsk = tab.id === "ask";
        const current = !isAsk && state.tab === tab.id && state.stack.length === 0;
        return (
          <button
            key={tab.id}
            type="button"
            className="bottom-nav__tab"
            aria-current={current ? "page" : undefined}
            aria-haspopup={isAsk ? "dialog" : undefined}
            aria-expanded={isAsk ? state.askOpen : undefined}
            aria-describedby={tab.id === "home" && unread > 0 ? "home-unread" : undefined}
            onClick={() => {
              if (tab.id === "ask") {
                dispatch({ type: "openAsk" });
                return;
              }
              dispatch({ type: "selectTab", tab: tab.id });
              sendMascot(index);
            }}
          >
            <span className="bottom-nav__pill" aria-hidden="true">
              <svg width="24" height="24" viewBox="0 0 24 24">
                {tab.icon}
              </svg>
              {tab.id === "home" && unread > 0 && <span className="bottom-nav__dot" />}
            </span>
            <span className="bottom-nav__label">{tab.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
