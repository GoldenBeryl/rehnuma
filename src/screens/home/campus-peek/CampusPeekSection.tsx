import { useId, useState, type CSSProperties, type FormEvent } from "react";
import {
  blocks,
  CAMPUS_SIZE,
  landmarks,
  storeys,
  searchCampus,
  type Rect,
} from "../../../campus/geometry";
import { selectionForMatch } from "../../../campus/mapLink";
import { useNow } from "../../../clock/clock";
import { timetable } from "../../../data";
import { useNav } from "../../../nav/NavProvider";
import { upNext } from "../../../schedule/schedule";
import { TILT_DEG } from "../../map/CampusMap";
import { DoodleArrow, PeekingMascot } from "../../../components/HandDrawn";
import "../../map/map.css";
import "./campus-peek.css";

/** Home "Campus peek": a small tilted mini-map that opens the Campus Map, and a "Find a room" search. */
export function CampusPeekSection() {
  const { dispatch } = useNav();
  const now = useNow();
  const titleId = useId();
  const inputId = useId();
  const [query, setQuery] = useState("");
  const [message, setMessage] = useState("");

  const next = upNext(timetable, now).classes[0];
  const nextBlockId = next?.entry.block ?? null;

  const onSearch = (e: FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    if (!q) return;
    const match = searchCampus(q);
    if (!match) {
      setMessage(
        `No room called “${q}”. Try a room like CS-12 or a block like Library.`,
      );
      return;
    }
    setMessage("");
    dispatch({ type: "openMap", select: selectionForMatch(match) });
  };

  return (
    <div role="region" aria-labelledby={titleId} className="campus-peek">
      <div className="section-head">
        <div>
          <h2 id={titleId} className="section-head__title">
            Campus
          </h2>
          <p className="section-head__sub">FAST Lahore, Blocks A to F</p>
        </div>
      </div>

      <div className="campus-peek__wrap">
        <PeekingMascot name="buddy" className="campus-peek__peek" />
        <div className="campus-peek__card card">
          <button
            type="button"
            className="campus-peek__map"
            onClick={() => dispatch({ type: "openMap" })}
          >
            <MiniMap highlight={nextBlockId} />
            <span className="campus-peek__open">
              Open campus map
              <svg
                width="16"
                height="16"
                viewBox="0 0 16 16"
                aria-hidden="true"
              >
                <path
                  d="M6 3.5 10.5 8 6 12.5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
            {next && (
              <span className="campus-peek__next">
                <span className="campus-peek__next-dot" aria-hidden="true" />
                Next class in {next.entry.block}-Block
              </span>
            )}
          </button>

          <DoodleArrow>lost? try any room</DoodleArrow>
          <form
            className="map-search campus-peek__search"
            role="search"
            onSubmit={onSearch}
          >
            <label htmlFor={inputId} className="visually-hidden">
              Find a room
            </label>
            <svg
              className="map-search__icon"
              width="18"
              height="18"
              viewBox="0 0 18 18"
              aria-hidden="true"
            >
              <circle
                cx="8"
                cy="8"
                r="5.2"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
              />
              <path
                d="m12 12 3.5 3.5"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
              />
            </svg>
            <input
              id={inputId}
              className="map-search__input"
              type="search"
              placeholder="Find a room, e.g. CS-12"
              autoComplete="off"
              spellCheck={false}
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                if (message) setMessage("");
              }}
            />
            <button type="submit" className="map-search__go">
              Find
            </button>
          </form>
          {message && (
            <p className="campus-peek__status" role="alert">
              {message}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

/** Percent box on the campus plane, so the mini-map scales with its container. */
const pct = (r: Rect): CSSProperties => ({
  left: `${(r.x / CAMPUS_SIZE.width) * 100}%`,
  top: `${(r.y / CAMPUS_SIZE.height) * 100}%`,
  width: `${(r.w / CAMPUS_SIZE.width) * 100}%`,
  height: `${(r.h / CAMPUS_SIZE.height) * 100}%`,
});

/** A decorative, non-interactive version of the Campus Map's tilted plane. */
function MiniMap({ highlight }: { highlight: string | null }) {
  return (
    <span className="mini-map" aria-hidden="true">
      <span
        className="mini-map__plane"
        style={{ "--tilt": `${TILT_DEG}deg` } as CSSProperties}
      >
        {landmarks.map(
          (l) =>
            l.footprint && (
              <span
                key={l.id}
                className={`mini-map__landmark mini-map__landmark--${l.kind}`}
                style={pct(l.footprint)}
              />
            ),
        )}
        {blocks.map((b) => (
          <span
            key={b.id}
            className="mini-map__block"
            data-highlight={b.id === highlight || undefined}
            style={
              {
                ...pct(b.footprint),
                "--h": `${storeys(b) * 2}px`,
              } as CSSProperties
            }
          >
            <span className="mini-map__letter">{b.id}</span>
          </span>
        ))}
      </span>
    </span>
  );
}
