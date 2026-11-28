import { Mascot } from "../components/Mascot";
import type { MascotName } from "../data";
import { mascotDisplayName } from "../data";

/** Friendly placeholder for areas outside the prototype (Journey, Profile). */
export function ComingSoonScreen({ title, mascot, blurb }: { title: string; mascot: MascotName; blurb: string }) {
  return (
    <div className="screen coming-soon">
      <div className="coming-soon__stage jaali">
        <Mascot name={mascot} size={150} label={`${mascotDisplayName[mascot]} waving hello`} />
      </div>
      <p className="eyebrow">Coming soon</p>
      <h1 className="coming-soon__title">
        {title} is <span className="nowrap">coming soon</span>
      </h1>
      <p className="coming-soon__blurb">{blurb}</p>
    </div>
  );
}
