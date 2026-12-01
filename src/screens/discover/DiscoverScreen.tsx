import { useRef } from "react";
import { useScrolledPast } from "../../hooks/useScrolledPast";
import { Bell } from "../notifications/Bell";
import { discoverSectionOrder, discoverSections } from "./sections";

const ordered = [...discoverSections].sort(
  (a, b) => discoverSectionOrder.indexOf(a.id) - discoverSectionOrder.indexOf(b.id),
);

/**
 * Discover: Feature / Search / Browse, built from independent section slots (see `sections.tsx`).
 * The large title shrinks as it scrolls away and a compact one settles into a bar at the top.
 */
export function DiscoverScreen() {
  const titleRef = useRef<HTMLHeadingElement>(null);
  const scrolled = useScrolledPast(titleRef);
  return (
    <div className="screen screen--discover">
      <div className="compact-bar" data-shown={scrolled || undefined} aria-hidden="true">
        <span className="compact-bar__inner">Discover</span>
      </div>
      <header className="screen-header screen-header--with-action">
        <div className="screen-header__text">
          <p className="eyebrow">Questions, teachers and rooms</p>
          <h1 ref={titleRef} className="screen-header__title screen-header__title--large">
            Discover
          </h1>
        </div>
        <Bell />
      </header>
      {ordered.map(({ id, Component }) => (
        <section key={id} className="discover-section" data-section={id}>
          <Component />
        </section>
      ))}
    </div>
  );
}
