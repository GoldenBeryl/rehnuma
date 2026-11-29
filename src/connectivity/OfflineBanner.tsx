import { useEffect, useRef } from "react";
import { useFeed } from "../feed/FeedProvider";
import { useToast } from "../toast/ToastProvider";
import { useConnectivity } from "./ConnectivityProvider";
import "./offline.css";

/**
 * While offline, a calm strip under the status bar says what still works. When
 * the connection comes back, anything waiting is sent and the student is told.
 */
export function OfflineBanner() {
  const { online } = useConnectivity();
  const { sendPending } = useFeed();
  const toast = useToast();
  const wasOnline = useRef(online);

  useEffect(() => {
    if (online && !wasOnline.current) {
      const sent = sendPending();
      toast.show(
        sent > 0
          ? { title: "You're back online", detail: sent === 1 ? "Your question is posted." : `${sent} questions are posted.` }
          : { title: "You're back online" },
      );
    }
    wasOnline.current = online;
  }, [online, sendPending, toast]);

  if (online) return null;
  return (
    <div className="offline-banner" role="status">
      <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
        <path d="M2 8.5a15 15 0 0 1 20 0M5.5 12a10 10 0 0 1 13 0M9 15.5a5 5 0 0 1 6 0" opacity="0.45" />
        <circle cx="12" cy="19" r="1.2" fill="currentColor" stroke="none" />
        <path d="m3 3 18 18" />
      </svg>
      <span>
        <strong>You're offline.</strong> You can still read. New questions wait and post when you're back.
      </span>
    </div>
  );
}
