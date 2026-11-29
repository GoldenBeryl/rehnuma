import { Fragment, type CSSProperties } from "react";
import { WaveDivider } from "../../components/HandDrawn";
import { homeSectionOrder, homeSections } from "./sections";
import "./home.css";

const ordered = [...homeSections].sort((a, b) => homeSectionOrder.indexOf(a.id) - homeSectionOrder.indexOf(b.id));

/** Sections that sit flush with the one above (the answer banner hangs off the mood card), so no wave between them. */
const noWaveBefore = new Set(["mood", "answer", "up-next"]);

/**
 * Home: a calm dashboard made of independent section slots (see `sections.tsx`).
 * Sections arrive one after another and are joined by soft hand-drawn waves.
 */
export function HomeScreen() {
  return (
    <div className="screen screen--home">
      {ordered.map(({ id, Component }, i) => (
        <Fragment key={id}>
          {!noWaveBefore.has(id) && <WaveDivider />}
          <section className="home-section" data-section={id} style={{ "--i": i } as CSSProperties}>
            <Component />
          </section>
        </Fragment>
      ))}
    </div>
  );
}
