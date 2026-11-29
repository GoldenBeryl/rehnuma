import { Fragment, type CSSProperties } from "react";
import { WaveDivider } from "../../components/HandDrawn";
import { useLook } from "../../look/look";
import { homeSectionOrder, homeSections, type HomeSection } from "./sections";
import "./home.css";

const ordered = [...homeSections].sort((a, b) => homeSectionOrder.indexOf(a.id) - homeSectionOrder.indexOf(b.id));

/** Sections that sit flush with the one above (the answer banner hangs off the mood card), so no wave between them. */
const noWaveBefore = new Set<HomeSection["id"]>(["mood", "answer", "up-next"]);

/** The "Tinted groups" look gathers sections into three soft blocks. */
const groups: readonly { id: string; sections: readonly HomeSection["id"][] }[] = [
  { id: "today", sections: ["mood", "answer", "up-next"] },
  { id: "people", sections: ["circles", "for-you"] },
  { id: "campus", sections: ["campus-peek"] },
];

function Section({ section, index }: { section: HomeSection; index: number }) {
  const { id, Component } = section;
  return (
    <section className="home-section" data-section={id} style={{ "--i": index } as CSSProperties}>
      <Component />
    </section>
  );
}

/** Sections in order, joined by soft hand-drawn waves. */
function WithWaves({ sections, offset = 0 }: { sections: readonly HomeSection[]; offset?: number }) {
  return sections.map((s, i) => (
    <Fragment key={s.id}>
      {i > 0 && !noWaveBefore.has(s.id) && <WaveDivider />}
      <Section section={s} index={offset + i} />
    </Fragment>
  ));
}

/**
 * Home: a calm dashboard made of independent section slots (see `sections.tsx`),
 * arranged by the current look: floating cards, one paper sheet over a violet
 * header, or three tinted groups.
 */
export function HomeScreen() {
  const { look } = useLook();

  if (look === "sheet") {
    const [first, ...rest] = ordered;
    return (
      <div className="screen screen--home" data-look-home="sheet">
        <Section section={first} index={0} />
        <div className="home-paper">
          <WithWaves sections={rest} offset={1} />
        </div>
      </div>
    );
  }

  if (look === "grouped") {
    const placed = new Set(groups.flatMap((g) => g.sections));
    const leftovers = ordered.filter((s) => !placed.has(s.id));
    let index = 0;
    return (
      <div className="screen screen--home" data-look-home="grouped">
        {groups.map((g, gi) => {
          const sections = ordered.filter((s) => g.sections.includes(s.id));
          if (gi === groups.length - 1) sections.push(...leftovers);
          return (
            <div key={g.id} className="home-group" data-group={g.id}>
              {sections.map((s) => (
                <Section key={s.id} section={s} index={index++} />
              ))}
            </div>
          );
        })}
      </div>
    );
  }

  return (
    <div className="screen screen--home">
      <WithWaves sections={ordered} />
    </div>
  );
}
