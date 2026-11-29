import type { ReactNode } from "react";
import "./speech-bubble.css";

export interface SpeechBubbleProps {
  children: ReactNode;
  /** Which side the tail points out of, towards the mascot speaking. */
  tail?: "left" | "right" | "bottom" | "top";
  className?: string;
  /** Pass true when the same words are already announced elsewhere (e.g. a live region). */
  decorative?: boolean;
}

/**
 * A small handwritten speech bubble for a mascot's line. Keep the words short
 * (a few words, a feeling); facts and instructions stay in regular text.
 * Ink on warm white in --font-hand at 17px. Pops in with a soft spring; under
 * reduced motion it simply appears.
 */
export function SpeechBubble({ children, tail = "left", className, decorative }: SpeechBubbleProps) {
  return (
    <span className={`speech-bubble${className ? ` ${className}` : ""}`} data-tail={tail} aria-hidden={decorative || undefined}>
      {children}
    </span>
  );
}
