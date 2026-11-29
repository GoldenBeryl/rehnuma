import { useEffect, useId, useRef, type KeyboardEvent } from "react";
import type { Block } from "../../campus/geometry";

export interface BlockSheetProps {
  block: Block;
  floor: number;
  roomId: string | null;
  /** Move focus into the sheet when it opens (true for taps, false while typing a search). */
  takeFocus: boolean;
  onSelectFloor: (level: number) => void;
  onClose: () => void;
}

/**
 * A non-modal bottom sheet for one block: a tab per floor and that floor's
 * rooms. The map stays visible and usable above it.
 */
export function BlockSheet({ block, floor, roomId, takeFocus, onSelectFloor, onClose }: BlockSheetProps) {
  const titleId = useId();
  const panelId = useId();
  const sheetRef = useRef<HTMLElement>(null);
  const tabRefs = useRef(new Map<number, HTMLButtonElement>());
  const current = block.floors.find((f) => f.level === floor) ?? block.floors[0];

  useEffect(() => {
    if (takeFocus) sheetRef.current?.focus({ preventScroll: true });
    // Focus only when a different block opens.
  }, [block.id]);

  useEffect(() => {
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  const onTabKey = (e: KeyboardEvent) => {
    const i = block.floors.indexOf(current);
    const next =
      e.key === "ArrowRight" ? i + 1 : e.key === "ArrowLeft" ? i - 1 : e.key === "Home" ? 0 : e.key === "End" ? block.floors.length - 1 : null;
    if (next === null) return;
    e.preventDefault();
    const f = block.floors[(next + block.floors.length) % block.floors.length];
    onSelectFloor(f.level);
    tabRefs.current.get(f.level)?.focus();
  };

  return (
    <section ref={sheetRef} className="block-sheet" role="dialog" aria-labelledby={titleId} tabIndex={-1}>
      <div className="sheet__grabber" aria-hidden="true" />
      <header className="block-sheet__header">
        <span className="block-sheet__badge" aria-hidden="true">
          {block.id}
        </span>
        <div className="block-sheet__titles">
          <h2 id={titleId} className="block-sheet__title">
            {block.name}
          </h2>
          <p className="block-sheet__known">{block.known}</p>
        </div>
        <button type="button" className="icon-button" aria-label={`Close ${block.name}`} onClick={onClose}>
          <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
            <path d="M5 5l10 10M15 5 5 15" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        </button>
      </header>

      <div className="block-sheet__tabs" role="tablist" aria-label={`${block.name} floors`} onKeyDown={onTabKey}>
        {block.floors.map((f) => {
          const selected = f === current;
          return (
            <button
              key={f.level}
              ref={(el) => {
                if (el) tabRefs.current.set(f.level, el);
                else tabRefs.current.delete(f.level);
              }}
              type="button"
              role="tab"
              className="block-sheet__tab"
              aria-selected={selected}
              aria-controls={panelId}
              tabIndex={selected ? 0 : -1}
              onClick={() => onSelectFloor(f.level)}
            >
              {f.label}
            </button>
          );
        })}
      </div>

      <div id={panelId} className="block-sheet__panel" role="tabpanel" aria-label={`${block.name}, ${current.name}`}>
        <ul className="block-sheet__rooms">
          {current.rooms.map((r) => {
            const found = r.id === roomId;
            return (
              <li key={r.id} className="block-sheet__room" aria-current={found ? "location" : undefined}>
                <span>{r.name}</span>
                {found && <span className="block-sheet__found">Found</span>}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
