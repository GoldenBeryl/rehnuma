import type { SlideTable, SlideVisual as Kind } from "./slides";

const SWATCHES = [
  { name: "Violet", token: "--violet", hex: "#AB9DFF", job: "Brand moments" },
  { name: "Ink", token: "--ink", hex: "#1C1450", job: "All text" },
  { name: "Lime", token: "--lime", hex: "#E3FC87", job: "Selected only" },
  { name: "Lilac", token: "--group-today", hex: "#F0EAFC", job: "Today" },
  { name: "Pink", token: "--tint-pink", hex: "#FFD9EA", job: "Your people · Featured" },
  { name: "Blue", token: "--tint-blue", hex: "#D3ECFF", job: "Campus · Levels" },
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

/** A slide's table: the first column heads each row. Wide tables (four columns) get a compact style. */
export function SlideTableView({ table }: { table: SlideTable }) {
  return (
    <table className="vis-heuristics" data-columns={table.columns.length}>
      <thead>
        <tr>
          {table.columns.map((c) => (
            <th key={c} scope="col">
              {c}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {table.rows.map(([head, ...cells]) => (
          <tr key={head}>
            <th scope="row">{head}</th>
            {cells.map((c, i) => (
              <td key={i}>{c}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
