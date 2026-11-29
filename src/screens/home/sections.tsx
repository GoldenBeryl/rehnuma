import type { ComponentType } from "react";
import { MoodCard } from "./mood/MoodCard";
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
  { id: "mood", Component: MoodCard },
  { id: "up-next", Component: UpNext },
];
