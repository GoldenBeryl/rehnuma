import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { emojiGroups } from "../data";
import "./emoji-picker.css";

export interface EmojiButtonProps {
  /** Accessible name for the button, e.g. "Add emoji to your question". */
  label: string;
  /** Called with the chosen emoji. The picker closes itself; the caller puts focus back in its field. */
  onPick: (emoji: string) => void;
}

/**
 * A small smiley button that opens a curated emoji picker (four tabs of native
 * emoji, no library). Escape or a tap outside closes it and returns focus to the
 * button; Escape never reaches the sheet behind it.
 */
export function EmojiButton({ label, onPick }: EmojiButtonProps) {
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const popId = useId();

  const dismiss = () => {
    setOpen(false);
    buttonRef.current?.focus();
  };

  return (
    <span className="emoji-button">
      <button
        ref={buttonRef}
        type="button"
        className="emoji-button__trigger"
        aria-label={label}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? popId : undefined}
        onClick={() => setOpen((o) => !o)}
      >
        <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
          <circle cx="10" cy="10" r="7.25" fill="none" stroke="currentColor" strokeWidth="1.6" />
          <circle cx="7.4" cy="8.4" r="1" fill="currentColor" />
          <circle cx="12.6" cy="8.4" r="1" fill="currentColor" />
          <path d="M6.9 11.6a3.6 3.6 0 0 0 6.2 0" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      </button>
      {open && (
        <EmojiPicker
          id={popId}
          anchor={buttonRef}
          onDismiss={dismiss}
          onPick={(emoji) => {
            setOpen(false);
            onPick(emoji);
          }}
        />
      )}
    </span>
  );
}

function EmojiPicker({
  id,
  anchor,
  onDismiss,
  onPick,
}: {
  id: string;
  anchor: React.RefObject<HTMLButtonElement | null>;
  onDismiss: () => void;
  onPick: (emoji: string) => void;
}) {
  const [active, setActive] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const baseId = useId();

  useEffect(() => tabRefs.current[0]?.focus(), []);

  // A tap anywhere outside the picker (other than its own button) closes it.
  useEffect(() => {
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node;
      if (!rootRef.current?.contains(t) && !anchor.current?.contains(t)) onDismiss();
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [anchor, onDismiss]);

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "Escape") {
      // Keep Escape from closing the sheet behind the picker.
      e.stopPropagation();
      e.nativeEvent.stopImmediatePropagation();
      onDismiss();
    }
  };

  const onTabKey = (e: KeyboardEvent, i: number) => {
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const next = (i + step + emojiGroups.length) % emojiGroups.length;
    setActive(next);
    tabRefs.current[next]?.focus();
  };

  const group = emojiGroups[active];

  return (
    <div ref={rootRef} id={id} className="emoji-picker" role="dialog" aria-label="Emoji" onKeyDown={onKeyDown}>
      <div className="emoji-picker__tabs" role="tablist" aria-label="Emoji groups">
        {emojiGroups.map((g, i) => (
          <button
            key={g.id}
            ref={(el) => {
              tabRefs.current[i] = el;
            }}
            type="button"
            role="tab"
            id={`${baseId}-tab-${g.id}`}
            aria-selected={i === active}
            aria-controls={`${baseId}-panel`}
            tabIndex={i === active ? 0 : -1}
            className="emoji-picker__tab"
            onClick={() => setActive(i)}
            onKeyDown={(e) => onTabKey(e, i)}
          >
            {g.label}
          </button>
        ))}
      </div>
      <div className="emoji-picker__grid" role="tabpanel" id={`${baseId}-panel`} aria-labelledby={`${baseId}-tab-${group.id}`}>
        {group.emoji.map((em) => (
          <button key={em.char} type="button" className="emoji-picker__emoji" aria-label={em.name} title={em.name} onClick={() => onPick(em.char)}>
            <span aria-hidden="true">{em.char}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
