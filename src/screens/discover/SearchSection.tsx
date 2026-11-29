import { useId, useMemo, useState, type ReactNode } from "react";
import { selectionForMatch } from "../../campus/mapLink";
import { useFeed } from "../../feed/FeedProvider";
import { useNav } from "../../nav/NavProvider";
import { QuestionCard } from "../question/QuestionCard";
import { normaliseQuery } from "../../search/normalise";
import type { CampusMatch } from "../../campus/geometry";
import { MIN_QUERY, searchDiscover } from "./search";
import { TeacherCard } from "./TeacherCard";
import { MascotSays } from "../../components/MascotSays";
import { useRecentSearches } from "../../search/recent";
import { RecentSearches } from "../../search/RecentSearches";
import "../question/question.css";
import "./discover.css";

/** Discover's top search: questions, teachers and rooms as the student types, grouped by kind. */
export function SearchSection() {
  const { dispatch } = useNav();
  const { questions } = useFeed();
  const [query, setQuery] = useState("");
  const recent = useRecentSearches("discover");
  const inputId = useId();
  const trimmed = query.trim();
  const results = useMemo(() => searchDiscover(trimmed, questions), [trimmed, questions]);
  const searching = normaliseQuery(trimmed).length >= MIN_QUERY;
  const total = results.questions.length + results.teachers.length + results.places.length;

  const openPlace = (p: CampusMatch) => dispatch({ type: "openMap", select: selectionForMatch(p) });

  return (
    <div className="discover-search">
      <form className="discover-search__field" role="search" onSubmit={(e) => e.preventDefault()}>
        <label htmlFor={inputId} className="visually-hidden">
          Search questions, teachers and rooms
        </label>
        <svg className="discover-search__icon" width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
          <circle cx="8" cy="8" r="5.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
          <path d="m12.2 12.2 3.6 3.6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
        <input
          id={inputId}
          className="discover-search__input"
          type="search"
          placeholder="Try “lab kahan hai” or “CS-12”"
          autoComplete="off"
          enterKeyHint="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Escape") setQuery("");
          }}
        />
        {query && (
          <button type="button" className="discover-search__clear" aria-label="Clear search" onClick={() => setQuery("")}>
            <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
              <path d="m3.5 3.5 7 7m0-7-7 7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          </button>
        )}
      </form>

      {!query && <RecentSearches items={recent.items} onPick={setQuery} onClear={recent.clear} />}

      <p className="visually-hidden" aria-live="polite">
        {searching ? (total === 0 ? `No matches for ${trimmed}` : `${total} ${total === 1 ? "result" : "results"}`) : ""}
      </p>

      {searching && (
        <section className="search-results" aria-label="Search results" onClickCapture={() => recent.add(trimmed)}>
          {total === 0 ? (
            <div className="empty-state">
              <MascotSays name="spark" line="I looked everywhere!" />
              <p className="empty-state__title">No matches for “{trimmed}”</p>
              <p className="empty-state__body">Nobody has asked about this yet. Ask, and a verified teacher can answer.</p>
              <div className="empty-state__actions">
                <button type="button" className="pill-button pill-button--primary" onClick={() => dispatch({ type: "openAsk" })}>
                  Ask a question
                </button>
              </div>
            </div>
          ) : (
            <>
              {results.questions.length > 0 && (
                <ResultGroup title="Questions">
                  {(label) => (
                    <ul className="question-list" aria-label={label}>
                      {results.questions.map((q) => (
                        <li key={q.id}>
                          <QuestionCard question={q} />
                        </li>
                      ))}
                    </ul>
                  )}
                </ResultGroup>
              )}
              {results.teachers.length > 0 && (
                <ResultGroup title="Teachers">
                  {(label) => (
                    <ul className="result-list" aria-label={label}>
                      {results.teachers.map((t) => (
                        <li key={t.id}>
                          <TeacherCard teacher={t} layout="row" />
                        </li>
                      ))}
                    </ul>
                  )}
                </ResultGroup>
              )}
              {results.places.length > 0 && (
                <ResultGroup title="Rooms">
                  {(label) => (
                    <ul className="result-list" aria-label={label}>
                      {results.places.map((p) => (
                        <li key={p.kind === "room" ? p.room.id : `block-${p.block.id}`}>
                          <PlaceButton place={p} onOpen={() => openPlace(p)} />
                        </li>
                      ))}
                    </ul>
                  )}
                </ResultGroup>
              )}
            </>
          )}
        </section>
      )}
    </div>
  );
}

function ResultGroup({ title, children }: { title: string; children: (listLabel: string) => ReactNode }) {
  return (
    <div className="search-results__group">
      <h3 className="search-results__heading" aria-hidden="true">
        {title}
      </h3>
      {children(`Matching ${title.toLowerCase()}`)}
    </div>
  );
}

function PlaceButton({ place, onOpen }: { place: CampusMatch; onOpen: () => void }) {
  const title = place.kind === "room" ? place.room.name : place.block.name;
  const where = place.kind === "room" ? `${place.block.name}, ${place.floor.name}` : place.block.known;
  return (
    <button type="button" className="place-result" aria-label={`${title}, ${where}. Show on map`} onClick={onOpen}>
      <span className="place-result__icon" aria-hidden="true">
        <svg width="18" height="18" viewBox="0 0 18 18">
          <path d="M9 16s5-4.6 5-8.6A5 5 0 0 0 4 7.4C4 11.4 9 16 9 16Z" fill="none" stroke="currentColor" strokeWidth="1.6" />
          <circle cx="9" cy="7.4" r="1.8" fill="currentColor" />
        </svg>
      </span>
      <span className="place-result__text">
        <span className="place-result__title">{title}</span>
        <span className="place-result__where">{where}</span>
      </span>
      <span className="place-result__go" aria-hidden="true">
        Map
        <svg width="12" height="12" viewBox="0 0 12 12">
          <path d="m4.5 2.5 3.5 3.5-3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
    </button>
  );
}
