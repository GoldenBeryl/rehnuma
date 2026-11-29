import { useCallback, useState } from "react";

const MAX = 5;

function load(key: string): string[] {
  try {
    const saved = JSON.parse(localStorage.getItem(key) ?? "[]");
    return Array.isArray(saved) ? saved.filter((s): s is string => typeof s === "string").slice(0, MAX) : [];
  } catch {
    return [];
  }
}

/**
 * The last few searches in one search box, newest first, kept on the device.
 * Repeating a search moves it to the front instead of listing it twice.
 */
export function useRecentSearches(scope: "discover" | "map") {
  const key = `rehnuma.recent.${scope}`;
  const [items, setItems] = useState(() => load(key));

  const save = useCallback(
    (next: string[]) => {
      setItems(next);
      try {
        localStorage.setItem(key, JSON.stringify(next));
      } catch {
        // storage unavailable: recent searches last for this visit only
      }
    },
    [key],
  );

  const add = useCallback(
    (query: string) => {
      const q = query.trim();
      if (!q) return;
      save([q, ...load(key).filter((s) => s.toLowerCase() !== q.toLowerCase())].slice(0, MAX));
    },
    [key, save],
  );
  const clear = useCallback(() => save([]), [save]);

  return { items, add, clear };
}
