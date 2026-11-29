import "./recent.css";

/** A row of recent searches to tap and run again, with a way to clear them. */
export function RecentSearches({ items, onPick, onClear }: { items: string[]; onPick: (query: string) => void; onClear: () => void }) {
  if (items.length === 0) return null;
  return (
    <div className="recent" role="group" aria-label="Recent searches">
      <span className="recent__title" aria-hidden="true">
        Recent
      </span>
      <ul className="recent__list">
        {items.map((q) => (
          <li key={q}>
            <button type="button" className="recent__item" aria-label={`Search again: ${q}`} onClick={() => onPick(q)}>
              <svg width="13" height="13" viewBox="0 0 16 16" aria-hidden="true">
                <circle cx="8" cy="8" r="6.2" fill="none" stroke="currentColor" strokeWidth="1.5" />
                <path d="M8 4.8V8l2.2 1.4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
              {q}
            </button>
          </li>
        ))}
      </ul>
      <button type="button" className="recent__clear" onClick={onClear}>
        Clear
      </button>
    </div>
  );
}
