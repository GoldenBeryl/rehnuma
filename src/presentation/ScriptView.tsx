import { slides } from "./slides";
import "./presentation.css";

/** The whole talk on one page: each slide's points and its script, ready to print. */
export function ScriptView() {
  return (
    <article className="script-view">
      <header className="script-view__head">
        <p className="deck__section">Rehnuma · Presentation script</p>
        <h1 className="deck__title">Speaker script</h1>
        <p className="script-view__meta">
          {slides.length} slides · about 13 minutes ·{" "}
          <a href="#presentation">Back to the presentation</a> ·{" "}
          <button type="button" className="script-view__print" onClick={() => window.print()}>
            Print
          </button>
        </p>
      </header>
      <ol className="script-view__list">
        {slides.map((s) => (
          <li key={s.id}>
            <p className="deck__section">{s.section}</p>
            <h2>{s.title}</h2>
            <ul>
              {s.bullets.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>
            <p className="script-view__script">{s.script}</p>
          </li>
        ))}
      </ol>
    </article>
  );
}
