import { useCallback } from "react";
import { Sheet } from "../../components/Sheet";
import { Mascot } from "../../components/Mascot";
import { useNav } from "../../nav/NavProvider";

/** Placeholder Ask sheet. Ticket 06 replaces the body with the real ask flow. */
export function AskSheet() {
  const { dispatch } = useNav();
  const close = useCallback(() => dispatch({ type: "closeAsk" }), [dispatch]);

  return (
    <Sheet title="Ask a question" onClose={close}>
      <div className="ask-placeholder">
        <Mascot name="sage" size={88} label="" />
        <p>Pick a circle, write your question and post it. Asking is almost ready.</p>
      </div>
    </Sheet>
  );
}
