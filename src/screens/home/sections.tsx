import type { ComponentType } from "react";
import { MoodCard } from "./mood/MoodCard";
import { UpNext } from "./UpNext";
import { ForYouSection } from "./ForYouSection";
import { CampusPeekSection } from "./campus-peek/CampusPeekSection";
import { YourCircles } from "./YourCircles";
import { AnswerBanner } from "./AnswerBanner";

/**
 * Home's sections, top to bottom. Each later ticket adds or replaces one entry
 * (mood card, answer banner, Up next, Your circles, For you, Campus peek) with its own component
 * in its own file, so tickets don't collide.
 */
export interface HomeSection {
  id: "mood" | "answer" | "circles" | "for-you" | "campus-peek";
  Component: ComponentType;
}

/** Spec order, top to bottom. Home renders sections in this order whatever order entries are listed in. */
export const homeSectionOrder: readonly HomeSection["id"][] = ["mood", "answer", "circles", "for-you", "campus-peek"];

/** Up next is the day's priority, so it rides inside the mood card, right under the picker. */
function MoodAndUpNext() {
  return <MoodCard belowStage={<UpNext />} />;
}

export const homeSections: HomeSection[] = [
  { id: "mood", Component: MoodAndUpNext },
  { id: "answer", Component: AnswerBanner },
  { id: "circles", Component: YourCircles },
  { id: "for-you", Component: ForYouSection },
  { id: "campus-peek", Component: CampusPeekSection },
];
