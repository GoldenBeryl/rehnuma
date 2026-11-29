import { discoverSectionOrder, discoverSections } from "./sections";

const ordered = [...discoverSections].sort(
  (a, b) => discoverSectionOrder.indexOf(a.id) - discoverSectionOrder.indexOf(b.id),
);

/** Discover: Feature / Search / Browse, built from independent section slots (see `sections.tsx`). */
export function DiscoverScreen() {
  return (
    <div className="screen screen--discover">
      <header className="screen-header">
        <p className="eyebrow">Questions, teachers and rooms</p>
        <h1 className="screen-header__title">Discover</h1>
      </header>
      {ordered.map(({ id, Component }) => (
        <section key={id} className="discover-section" data-section={id}>
          <Component />
        </section>
      ))}
    </div>
  );
}
