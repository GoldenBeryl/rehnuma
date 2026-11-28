import type { ComponentType } from "react";
import { student } from "../../data";
import { UpNext } from "./UpNext";

/**
 * Home's sections, top to bottom. Each later ticket adds or replaces one entry
 * (mood card, Up next, Your circles, For you, Campus peek) with its own component
 * in its own file, so tickets don't collide.
 */
export interface HomeSection {
  id: "mood" | "up-next" | "circles" | "for-you" | "campus-peek";
  Component: ComponentType;
}

export const homeSections: HomeSection[] = [
  { id: "mood", Component: GreetingPlaceholder },
  { id: "up-next", Component: UpNext },
];

/** Stand-in for the mood card (ticket 03), which takes over this slot. */
function GreetingPlaceholder() {
  return (
    <div className="card card--violet jaali greeting">
      <p className="eyebrow">{student.programme} · Section {student.section}</p>
      <h1 className="greeting__title">Salam, {student.firstName}</h1>
      <p className="greeting__sub">Your day at {student.campus}, all in one calm place.</p>
    </div>
  );
}
