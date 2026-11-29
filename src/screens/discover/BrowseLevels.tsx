import { useId } from "react";
import { levels, mascotDisplayName } from "../../data";
import { LevelMascot, levelMascotLabel, useOpenLevel } from "../circles/LevelMascotButton";
import "../circles/circles.css";

/** Discover "Browse by level": the four levels as large mascot cards; a tap filters the feed below. */
export function BrowseLevels() {
  const titleId = useId();
  const openLevel = useOpenLevel();

  return (
    <div role="region" aria-labelledby={titleId}>
      <div className="section-head">
        <h2 id={titleId} className="section-head__title">
          Browse by level
        </h2>
      </div>
      <ul className="level-grid">
        {levels.map((level) => (
          <li key={level.id}>
            <button
              type="button"
              className="level-card"
              data-level={level.id}
              aria-label={levelMascotLabel(level)}
              aria-describedby={`${titleId}-${level.id}`}
              onClick={() => openLevel(level)}
            >
              <span className="level-card__art">
                <LevelMascot level={level} size={84} />
              </span>
              <span className="level-card__text" aria-hidden="true">
                <span className="level-card__level">{level.name}</span>
                <span className="level-card__mascot">with {mascotDisplayName[level.mascot]}</span>
              </span>
              <span id={`${titleId}-${level.id}`} className="level-card__blurb">
                {level.blurb}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
