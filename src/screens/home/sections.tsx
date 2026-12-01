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
  id: "mood" | "circles" | "for-you" | "campus-peek";
  Component: ComponentType;
}

/** Spec order, top to bottom. Home renders sections in this order whatever order entries are listed in. */
export const homeSectionOrder: readonly HomeSection["id"][] = ["mood", "circles", "for-you", "campus-peek"];

/**
 * What's new and what's next ride inside the mood card, right under the picker:
 * a new answer to your question first, then Up next.
 */
function MoodAndUpNext() {
  return (
    <MoodCard
      belowStage={
        <>
          <AnswerBanner />
          <UpNext />
        </>
      }
    />
  );
}

export const homeSections: HomeSection[] = [
  { id: "mood", Component: MoodAndUpNext },
  { id: "circles", Component: YourCircles },
  { id: "for-you", Component: ForYouSection },
  { id: "campus-peek", Component: CampusPeekSection },
];
