import type { SlideVisual as Kind } from "./slides";

const SWATCHES = [
  { name: "Violet", token: "--violet", hex: "#AB9DFF", job: "Brand moments" },
  { name: "Ink", token: "--ink", hex: "#1C1450", job: "All text" },
  { name: "Lime", token: "--lime", hex: "#E3FC87", job: "Selected only" },
  { name: "Lilac", token: "--group-today", hex: "#F0EAFC", job: "Today" },
  { name: "Pink", token: "--tint-pink", hex: "#FFD9EA", job: "Your people · Featured" },
  { name: "Blue", token: "--tint-blue", hex: "#D3ECFF", job: "Campus · Levels" },
];

const HEURISTICS = [
  ["Visibility of status", "Sent → Seen → Writing → Answered tracker, bell with new count, Posting…"],
  ["Match the real world", "Roman Urdu search, Jumu'ah, real FAST rooms and blocks"],
  ["User control", "Undo, edit and take back, Back everywhere, Escape closes"],
  ["Consistency", "Lime only for selected; one token file for every colour"],
  ["Error prevention", "Already asked?, privacy warning, Post says what's missing, confirm before discarding"],
  ["Recognition, not recall", "Mascots for levels, visible level descriptions, recent searches"],
  ["Flexibility and efficiency", "Recent searches, room chips open the map, keyboard arrows"],
  ["Minimalist design", "Three groups on Home, details tucked behind a link"],
  ["Recover from errors", "Offline: saved, Not sent yet, Retry, sent on reconnect"],
  ["Help", "First-run intro, Help me choose, How Rehnuma works"],
];

const CONTRAST = [
  ["Ink on page", "15.3 : 1"],
  ["Ink on violet", "7.1 : 1"],
  ["Muted ink on pink", "6.4 : 1"],
  ["White on ink", "16.4 : 1"],
  ["Faint ink (large text)", "4.6 : 1"],
];

/** The small visual under some slides: swatches, type specimens, tables. */
export function SlideVisual({ kind }: { kind: Kind }) {
  if (kind === "colours")
    return (
      <ul className="vis-swatches" aria-label="Colour tokens">
        {SWATCHES.map((s) => (
          <li key={s.token}>
            <span className="vis-swatches__chip" style={{ background: `var(${s.token})` }} aria-hidden="true" />
            <span>
              <strong>{s.name}</strong> {s.hex}
              <small>{s.job}</small>
            </span>
          </li>
        ))}
      </ul>
    );
  if (kind === "type")
    return (
      <div className="vis-type">
        <p style={{ fontFamily: "var(--font-display)", fontSize: "1.6rem", fontWeight: 600 }}>Fraunces · How's today feeling?</p>
        <p style={{ fontFamily: "var(--font-body)" }}>Inter · Office hours Tue 2–4 · CS-12, C-Block</p>
        <p lang="ur" dir="rtl" style={{ fontFamily: "var(--font-urdu)", fontSize: "1.1rem", lineHeight: 2 }}>
          ستاروں سے آگے جہاں اور بھی ہیں
        </p>
        <p style={{ fontFamily: "var(--font-hand)", fontSize: "1.2rem" }}>Patrick Hand · Deep breath with me.</p>
      </div>
    );
  if (kind === "shape")
    return (
      <div className="vis-shape" aria-hidden="true">
        {[12, 18, 28, 36].map((r) => (
          <span key={r} style={{ borderRadius: r }}>
            {r}
          </span>
        ))}
      </div>
    );
  if (kind === "motion")
    return (
      <dl className="vis-table">
        <div>
          <dt>Fast · 160 ms</dt>
          <dd>Hovers, presses, chips</dd>
        </div>
        <div>
          <dt>Medium · 280 ms</dt>
          <dd>Sheets, toasts, halos</dd>
        </div>
        <div>
          <dt>Slow · 420 ms</dt>
          <dd>Card → question, map moves</dd>
        </div>
        <div>
          <dt>Spring</dt>
          <dd>Mascot hops, the picked mood, bubbles</dd>
        </div>
      </dl>
    );
  if (kind === "heuristics")
    return (
      <table className="vis-heuristics">
        <thead>
          <tr>
            <th scope="col">Heuristic</th>
            <th scope="col">In Rehnuma</th>
          </tr>
        </thead>
        <tbody>
          {HEURISTICS.map(([h, how], i) => (
            <tr key={h}>
              <th scope="row">
                {i + 1}. {h}
              </th>
              <td>{how}</td>
            </tr>
          ))}
        </tbody>
      </table>
    );
  return (
    <dl className="vis-table">
      {CONTRAST.map(([pair, ratio]) => (
        <div key={pair}>
          <dt>{pair}</dt>
          <dd>{ratio}</dd>
        </div>
      ))}
    </dl>
  );
}
