import type { CSSProperties } from "react";
import { homeSectionOrder, homeSections, type HomeSection } from "./sections";
import { PullToRefresh } from "./PullToRefresh";
import "./home.css";

const ordered = [...homeSections].sort((a, b) => homeSectionOrder.indexOf(a.id) - homeSectionOrder.indexOf(b.id));

/** Home is three soft tinted groups. A section not listed here joins the last group. */
const groups: readonly { id: "today" | "people" | "campus"; sections: readonly HomeSection["id"][] }[] = [
  { id: "today", sections: ["mood", "answer", "up-next"] },
  { id: "people", sections: ["circles", "for-you"] },
  { id: "campus", sections: ["campus-peek"] },
];

/**
 * Home: a calm dashboard made of independent section slots (see `sections.tsx`),
 * gathered into three tinted groups: Today (opening on the violet mood stage),
 * Your people, and Campus. Sections arrive one after another.
 */
export function HomeScreen() {
  const placed = new Set(groups.flatMap((g) => g.sections));
  const leftovers = ordered.filter((s) => !placed.has(s.id));
  let index = 0;
  return (
    <div className="screen screen--home">
      <PullToRefresh />
      {groups.map((g, gi) => {
        const sections = ordered.filter((s) => g.sections.includes(s.id));
        if (gi === groups.length - 1) sections.push(...leftovers);
        return (
          <div key={g.id} className="home-group" data-group={g.id}>
            {sections.map(({ id, Component }) => (
              <section key={id} className="home-section" data-section={id} style={{ "--i": index++ } as CSSProperties}>
                <Component />
              </section>
            ))}
          </div>
        );
      })}
    </div>
  );
}
