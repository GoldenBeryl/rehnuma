import { Sticker } from "../../components/HandDrawn";
import { useId } from "react";
import { levels, mascotDisplayName } from "../../data";
import { LevelMascot, levelMascotLabel, useOpenLevel } from "../circles/LevelMascotButton";
import "../circles/circles.css";

/** Home "Your circles": the four levels as their mascots; a tap opens Discover filtered to that level. */
export function YourCircles() {
  const titleId = useId();
  const openLevel = useOpenLevel();

  return (
    <div role="region" aria-labelledby={titleId}>
      <div className="section-head">
        <div>
          <h2 id={titleId} className="section-head__title">
            Your circles
          </h2>
          <p className="section-head__sub">Tap a circle to browse its questions</p>
        </div>
        <span aria-hidden="true">
          <Sticker tint="blue">your people</Sticker>
        </span>
      </div>
      <ul className="circles-row">
        {levels.map((level) => (
          <li key={level.id}>
            <button
              type="button"
              className="circle"
              aria-label={levelMascotLabel(level)}
              onClick={() => openLevel(level)}
            >
              <LevelMascot level={level} size={64} />
              <span className="circle__name" aria-hidden="true">
                {mascotDisplayName[level.mascot]}
              </span>
              <span className="circle__level" aria-hidden="true">
                {level.name}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
