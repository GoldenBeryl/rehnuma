import type { ReactNode } from "react";
import type { MascotName } from "../data";
import { Mascot, type MascotExpression } from "./Mascot";
import "./hand-drawn.css";

/*
 * Hand-made touches. Use rarely (a couple of headings, one doodle, the odd peek)
 * so they stay special. All are decorative and hidden from screen readers.
 */

/** Wrap a heading's words to draw a loose hand-drawn underline beneath them. */
export function HandUnderline({ children }: { children: ReactNode }) {
  return (
    <span className="hand-underline">
      {children}
      <svg className="hand-underline__line" viewBox="0 0 120 10" preserveAspectRatio="none" aria-hidden="true">
        <path d="M2 6.5c18-3.2 38-4.4 58-3.4 16 .8 34 1.4 56-.6" />
        <path d="M14 8.4c22-1.8 48-2.4 76-1.2" opacity=".55" />
      </svg>
    </span>
  );
}

/**
 * A mascot peeking over the top edge of the card below it: only its head shows.
 * Put it inside a `position: relative` box whose top edge is the card's.
 */
export function PeekingMascot({
  name,
  expression = "nod",
  className,
}: {
  name: MascotName;
  expression?: MascotExpression;
  className?: string;
}) {
  return (
    <span className={`peek${className ? ` ${className}` : ""}`} aria-hidden="true">
      <span className="peek__mascot">
        <Mascot name={name} size={54} label="" bob={false} squashOnTap={false} expression={expression} />
      </span>
    </span>
  );
}

/** A gentle hand-drawn wave, used between Home sections instead of a hard edge. */
export function WaveDivider() {
  return (
    <svg className="wave-divider" viewBox="0 0 320 14" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 7c26 0 26-5 53-5s27 10 53 10 27-10 54-10 26 10 53 10 27-10 53-10 27 5 54 5" />
    </svg>
  );
}

/** A small tilted sticker label. Decorative unless you give it real words that matter. */
export function Sticker({ children, tint = "pink" }: { children: ReactNode; tint?: "pink" | "blue" }) {
  return <span className={`sticker${tint === "blue" ? " sticker--blue" : ""}`}>{children}</span>;
}

/** A handwritten note with a looping arrow pointing down at the control below it. Decorative. */
export function DoodleArrow({ children }: { children: ReactNode }) {
  return (
    <span className="doodle" aria-hidden="true">
      {children}
      <svg className="doodle__arrow" viewBox="0 0 34 30">
        <path d="M2 4c9-3 18 0 17 7-1 6-9 5-8-1 1-5 9-5 12 1 2 4 2 9 0 14" />
        <path d="M18.5 20.5 22.6 25l3.6-5" />
      </svg>
    </span>
  );
}
