import { Mascot } from "../components/Mascot";
import type { MascotName } from "../data";
import { useIntro } from "../intro/IntroProvider";

/** Friendly placeholder for areas outside the prototype (Journey, Profile). */
export function ComingSoonScreen({
  title,
  mascot,
  mascotAlt,
  blurb,
}: {
  title: string;
  mascot: MascotName;
  /** What the mascot picture actually shows, e.g. "Spark waving hello". */
  mascotAlt: string;
  blurb: string;
}) {
  const intro = useIntro();
  return (
    <div className="screen coming-soon">
      <div className="coming-soon__stage bg-pattern">
        <Mascot name={mascot} size={150} label={mascotAlt} />
      </div>
      <p className="eyebrow">Coming soon</p>
      <h1 className="coming-soon__title">
        {title} is <span className="nowrap">coming soon</span>
      </h1>
      <p className="coming-soon__blurb">{blurb}</p>
      <button type="button" className="pill-button" onClick={intro.show}>
        How Rehnuma works
      </button>
    </div>
  );
}
