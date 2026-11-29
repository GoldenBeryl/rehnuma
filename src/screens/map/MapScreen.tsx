import { useCallback, useId, useRef, useState, type FormEvent } from "react";
import {
  approxMetres,
  defaultFloor,
  directionToBlock,
  findRoomById,
  getBlock,
  METRES_PER_UNIT,
  searchCampus,
  START_POINT,
  type Block,
  type Point,
} from "../../campus/geometry";
import { useNav } from "../../nav/NavProvider";
import { BlockSheet } from "./BlockSheet";
import { CampusMap } from "./CampusMap";
import { Compass } from "./Compass";
import { useDeviceHeading } from "./useDeviceHeading";
import { YouAreHere } from "./YouAreHere";
import { MascotSays } from "../../components/MascotSays";
import "./map.css";
import { useRecentSearches } from "../../search/recent";
import { RecentSearches } from "../../search/RecentSearches";

/**
 * Campus Map overlay: a tilted 3D drawing of FAST Lahore with room search.
 * The selection (block, floor, room) lives in navigation state, so deep links
 * such as `{ type: "openMap", select: { blockId: "C", floor: 2, roomId: "CS-12" } }`
 * open it already selected.
 */
export function MapScreen() {
  const { state, dispatch } = useNav();
  const { blockId, roomId } = state.map;
  // A deep link may name just a room (Up next does): its block and floor follow from it.
  const roomMatch = roomId ? findRoomById(roomId) : null;
  const block = getBlock(blockId) ?? roomMatch?.block;
  const floor = state.map.floor ?? (roomMatch && roomMatch.block === block ? roomMatch.floor.level : null);
  const [query, setQuery] = useState("");
  const recent = useRecentSearches("map");
  const [message, setMessage] = useState("");
  const [notFound, setNotFound] = useState(false);
  const [sheetTakesFocus, setSheetTakesFocus] = useState(false);
  const lastBlockButton = useRef<HTMLElement | null>(null);
  const inputId = useId();
  const [you, setYou] = useState<Point>(START_POINT);
  const compass = useDeviceHeading();

  const room = roomMatch?.block === block ? roomMatch?.room : undefined;
  const placeName = block ? (room ? `${room.name}, ${block.name}` : block.name) : null;
  const direction = block ? directionToBlock(you, block) : null;
  const atStart = you.x === START_POINT.x && you.y === START_POINT.y;

  const selectBlock = (b: Block) => {
    lastBlockButton.current = document.activeElement as HTMLElement | null;
    setSheetTakesFocus(true);
    setMessage("");
    dispatch({ type: "selectOnMap", select: { blockId: b.id, floor: defaultFloor(b), roomId: null } });
  };

  const close = useCallback(() => {
    dispatch({ type: "selectOnMap", select: { blockId: null, floor: null, roomId: null } });
    lastBlockButton.current?.focus?.();
    lastBlockButton.current = null;
  }, [dispatch]);

  const onSearch = (e: FormEvent) => {
    e.preventDefault();
    runSearch(query);
  };

  const runSearch = (raw: string) => {
    const q = raw.trim();
    if (!q) return;
    const match = searchCampus(q);
    setSheetTakesFocus(false);
    setNotFound(!match);
    if (!match) {
      setMessage(`No room called “${q}”. Try a room like CS-12 or a block like Library.`);
      return;
    }
    recent.add(q);
    if (match.kind === "room") {
      dispatch({ type: "selectOnMap", select: { blockId: match.block.id, floor: match.floor.level, roomId: match.room.id } });
      setMessage(`${match.room.name} is in ${match.block.name}, ${match.floor.name}.`);
    } else {
      dispatch({ type: "selectOnMap", select: { blockId: match.block.id, floor: defaultFloor(match.block), roomId: null } });
      setMessage(`${match.block.name} · ${match.block.known}.`);
    }
  };

  return (
    <div className="screen map-screen">
      <header className="map-screen__header">
        <div className="map-screen__bar">
          <button type="button" className="icon-button" aria-label="Back" onClick={() => dispatch({ type: "back" })}>
            <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true">
              <path d="M13.5 5 7.5 11l6 6" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <div>
            <p className="eyebrow">FAST Lahore</p>
            <h1 className="map-screen__title">Campus Map</h1>
          </div>
        </div>
        <form className="map-search" role="search" onSubmit={onSearch}>
          <label htmlFor={inputId} className="visually-hidden">
            Find a room
          </label>
          <svg className="map-search__icon" width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
            <circle cx="8" cy="8" r="5.2" fill="none" stroke="currentColor" strokeWidth="1.7" />
            <path d="m12 12 3.5 3.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
          </svg>
          <input
            id={inputId}
            className="map-search__input"
            type="search"
            placeholder="CS-12, library, canteen kahan…"
            autoComplete="off"
            spellCheck={false}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button type="submit" className="map-search__go">
            Find
          </button>
        </form>
        {!query && !message && (
          <RecentSearches
            items={recent.items}
            onPick={(q) => {
              setQuery(q);
              runSearch(q);
            }}
            onClear={recent.clear}
          />
        )}
        <div className="map-screen__status" role="status" data-not-found={(notFound && message) || undefined}>
          {notFound && message ? (
            <>
              <MascotSays name="buddy" line="I can't find that one." size={44} layout="row" />
              <p className="map-screen__status-text">{message}</p>
            </>
          ) : (
            message
          )}
        </div>
      </header>

      <CampusMap
        selectedBlockId={block?.id ?? null}
        onSelectBlock={selectBlock}
        overlay={
          <div className="map-overlay">
            <Compass
              heading={compass.heading}
              target={direction && placeName && !direction.inside ? { bearing: direction.bearing, label: direction.label, name: placeName } : null}
              status={compass.status}
              onEnable={compass.enable}
            />
            {direction && placeName && (
              <section className="map-readout" aria-label="Directions" aria-live="polite">
                {direction.inside ? (
                  <p className="map-readout__text">You’re at {placeName}</p>
                ) : (
                  <p className="map-readout__text">
                    <span className="map-readout__place">{placeName}</span>
                    <span className="map-readout__sep"> · </span>
                    <span className="map-readout__way">{`~${approxMetres(direction.metres)} m · ${direction.label}`}</span>
                  </p>
                )}
              </section>
            )}
          </div>
        }
      >
        {(plane) => (
          <YouAreHere
            at={you}
            placeName={atStart ? "Gate 5" : null}
            toward={direction && !direction.inside ? { bearing: direction.bearing, units: direction.metres / METRES_PER_UNIT } : null}
            heading={compass.heading}
            onMove={setYou}
            unitsPerScreenPx={plane.unitsPerScreenPx}
          />
        )}
      </CampusMap>

      {!block && (
        <p className="map-screen__hint" aria-hidden="true">
          Tap a block to see its floors
        </p>
      )}

      {block && (
        <BlockSheet
          block={block}
          floor={floor ?? defaultFloor(block)}
          roomId={roomId}
          takeFocus={sheetTakesFocus}
          onSelectFloor={(level) => dispatch({ type: "selectOnMap", select: { floor: level, roomId: null } })}
          onClose={close}
        />
      )}
    </div>
  );
}
