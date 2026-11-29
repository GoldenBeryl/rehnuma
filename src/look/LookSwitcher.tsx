import { useEffect } from "react";
import { looks, useLook } from "./look";
import "./look-switcher.css";

/**
 * A small panel beside the phone (desktop only) for flipping between layout
 * directions. It is a prototype tool, not part of the app.
 */
export function LookSwitcher() {
  const { look, setLook } = useLook();

  // 1, 2, 3 switch layouts, unless you're typing somewhere.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      const pick = looks[Number(e.key) - 1];
      if (pick) setLook(pick.id);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [setLook]);

  return (
    <aside className="look-switcher" aria-label="Prototype layout">
      <p className="look-switcher__title" id="look-switcher-title">
        Layout
      </p>
      <div className="look-switcher__options" role="radiogroup" aria-labelledby="look-switcher-title">
        {looks.map((l) => (
          <button
            key={l.id}
            type="button"
            role="radio"
            aria-checked={look === l.id}
            className="look-switcher__option"
            onClick={() => setLook(l.id)}
          >
            <span className="look-switcher__label">{l.label}</span>
            <span className="look-switcher__hint">{l.hint}</span>
          </button>
        ))}
      </div>
      <p className="look-switcher__note">Press 1, 2 or 3 to switch</p>
    </aside>
  );
}
