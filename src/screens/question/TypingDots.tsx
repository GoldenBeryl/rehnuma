import "./typing-dots.css";

/** Three soft dots, like a chat typing indicator. Decorative; still under reduced motion. */
export function TypingDots() {
  return (
    <span className="typing-dots" aria-hidden="true">
      <span />
      <span />
      <span />
    </span>
  );
}
