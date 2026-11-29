import { useCallback, useId, useRef, useState, type FormEvent } from "react";
import { defaultFloor, getBlock, searchCampus, type Block } from "../../campus/geometry";
import { useNav } from "../../nav/NavProvider";
import { BlockSheet } from "./BlockSheet";
import { CampusMap } from "./CampusMap";
import "./map.css";

/**
 * Campus Map overlay: a tilted 3D drawing of FAST Lahore with room search.
 * The selection (block, floor, room) lives in navigation state, so deep links
 * such as `{ type: "openMap", select: { blockId: "C", floor: 2, roomId: "CS-12" } }`
 * open it already selected.
 */
export function MapScreen() {
  const { state, dispatch } = useNav();
  const { blockId, floor, roomId } = state.map;
  const block = getBlock(blockId);
  const [query, setQuery] = useState("");
  const [message, setMessage] = useState("");
  const [sheetTakesFocus, setSheetTakesFocus] = useState(false);
  const lastBlockButton = useRef<HTMLElement | null>(null);
  const inputId = useId();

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
    const q = query.trim();
    if (!q) return;
    const match = searchCampus(q);
    setSheetTakesFocus(false);
    if (!match) {
      setMessage(`No room called “${q}”. Try a room like CS-12 or a block like Library.`);
      return;
    }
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
            placeholder="Find a room, e.g. CS-12"
            autoComplete="off"
            spellCheck={false}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button type="submit" className="map-search__go">
            Find
          </button>
        </form>
        <p className="map-screen__status" role="status">
          {message}
        </p>
      </header>

      <CampusMap selectedBlockId={block?.id ?? null} onSelectBlock={selectBlock} />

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
