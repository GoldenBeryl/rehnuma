import { homeSections } from "./sections";

/** Home: a calm dashboard made of independent section slots (see `sections.tsx`). */
export function HomeScreen() {
  return (
    <div className="screen screen--home">
      {homeSections.map(({ id, Component }) => (
        <section key={id} className="home-section" data-section={id}>
          <Component />
        </section>
      ))}
    </div>
  );
}
