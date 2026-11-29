import { homeSectionOrder, homeSections } from "./sections";

const ordered = [...homeSections].sort((a, b) => homeSectionOrder.indexOf(a.id) - homeSectionOrder.indexOf(b.id));

/** Home: a calm dashboard made of independent section slots (see `sections.tsx`). */
export function HomeScreen() {
  return (
    <div className="screen screen--home">
      {ordered.map(({ id, Component }) => (
        <section key={id} className="home-section" data-section={id}>
          <Component />
        </section>
      ))}
    </div>
  );
}
