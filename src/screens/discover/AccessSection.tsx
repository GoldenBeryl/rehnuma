import { useId, useRef, useState } from "react";
import { accessIssues, accessOffice, blockAccess, type BlockAccess } from "../../data";
import { blocks, defaultFloor } from "../../campus/geometry";
import { selectionForRoom } from "../../campus/mapLink";
import { useNow } from "../../clock/clock";
import { useNav } from "../../nav/NavProvider";
import { useToast } from "../../toast/ToastProvider";
import { Dialog } from "../../components/Dialog";
import "./access.css";

const FILTERS = [
  { id: "all", label: "All" },
  { id: "step-free", label: "Step-free" },
  { id: "lifts", label: "Lifts" },
  { id: "washrooms", label: "Washrooms" },
  { id: "quiet", label: "Quiet rooms" },
] as const;
type Filter = (typeof FILTERS)[number]["id"];

const keep = (b: BlockAccess, f: Filter) =>
  f === "all" || (f === "step-free" ? Boolean(b.stepFree) : f === "lifts" ? b.lift.state !== "none" : f === "washrooms" ? Boolean(b.washroom) : Boolean(b.quietRoom));

const blockName = (id: string) => blocks.find((b) => b.id === id)?.name ?? `${id}-Block`;

/**
 * Discover → Getting around: step-free entrances, lifts (and which are down),
 * accessible washrooms and quiet rooms, block by block, as text first with a
 * "Show on map" per block. Anyone can report a problem in two taps.
 */
export function AccessSection() {
  const [filter, setFilter] = useState<Filter>("all");
  const [reporting, setReporting] = useState<BlockAccess["blockId"] | null>(null);
  const shown = blockAccess.filter((b) => keep(b, filter));
  const down = blockAccess.filter((b) => b.lift.state === "out");
  const headId = useId();

  return (
    <section className="access" aria-labelledby={headId}>
      <div className="section-head">
        <div>
          <h2 id={headId} className="section-head__title">
            Getting around campus
          </h2>
          <p className="section-head__sub">Step-free routes, lifts, washrooms and quiet rooms</p>
        </div>
      </div>

      {down.length > 0 && (
        <p className="access__alert" role="note">
          <WarnIcon />
          <span>
            <strong>{down.map((b) => `${blockName(b.blockId)} lift`).join(", ")} out of order.</strong> {down[0].lift.note}
          </span>
        </p>
      )}

      <div className="access__filters" role="radiogroup" aria-label="Show">
        {FILTERS.map((f) => (
          <button key={f.id} type="button" role="radio" aria-checked={filter === f.id} className="access__filter" onClick={() => setFilter(f.id)}>
            {f.label}
          </button>
        ))}
      </div>

      <ul className="access__list">
        {shown.map((b) => (
          <BlockRow key={b.blockId} access={b} onReport={() => setReporting(b.blockId)} />
        ))}
      </ul>

      <AccessOffice />

      {reporting && <ReportDialog blockId={reporting} onClose={() => setReporting(null)} />}
    </section>
  );
}

function BlockRow({ access: b, onReport }: { access: BlockAccess; onReport: () => void }) {
  const now = useNow();
  const { dispatch } = useNav();
  const block = blocks.find((x) => x.id === b.blockId);
  const checked = new Date(now.getTime() - b.checkedDaysAgo * 86_400_000);
  const stale = b.checkedDaysAgo > 14;
  return (
    <li className="access-row">
      <h3 className="access-row__name">{blockName(b.blockId)}</h3>
      <dl className="access-row__facts">
        <Fact label="Step-free way in" value={b.stepFree ?? "None yet: steps at every entrance"} missing={!b.stepFree} />
        <Fact
          label="Lift"
          value={
            b.lift.state === "working"
              ? `Working · ${b.lift.floors}`
              : b.lift.state === "out"
                ? `Out of order · ${b.lift.floors}`
                : b.lift.note ?? "No lift: ground floor only"
          }
          state={b.lift.state === "out" ? "out" : b.lift.state === "working" ? "ok" : undefined}
          missing={b.lift.state === "none" && !b.lift.note}
        />
        <Fact label="Accessible washroom" value={b.washroom ?? "None in this block"} missing={!b.washroom} />
        {b.quietRoom && <Fact label="Quiet room" value={b.quietRoom} />}
      </dl>
      <p className="access-row__checked" data-stale={stale || undefined}>
        Last checked {checked.toLocaleDateString("en-GB", { day: "numeric", month: "short" })}
        {stale ? " · may be out of date" : ""}
      </p>
      <div className="access-row__actions">
        {block && (
          <button
            type="button"
            className="access-row__action"
            aria-label={`Show ${blockName(b.blockId)} on map`}
            onClick={() => dispatch({ type: "openMap", select: { blockId: block.id, floor: defaultFloor(block), roomId: null } })}
          >
            Show on map
          </button>
        )}
        <button type="button" className="access-row__action" aria-label={`Report a problem in ${blockName(b.blockId)}`} onClick={onReport}>
          Report a problem
        </button>
      </div>
    </li>
  );
}

function Fact({ label, value, state, missing }: { label: string; value: string; state?: "ok" | "out"; missing?: boolean }) {
  return (
    <div className="access-fact" data-state={state} data-missing={missing || undefined}>
      <dt>{label}</dt>
      <dd>
        {/* State is said in words and a shape, never colour alone. */}
        {state === "ok" && <span aria-hidden="true">✓ </span>}
        {state === "out" && <span aria-hidden="true">✕ </span>}
        {value}
      </dd>
    </div>
  );
}

function AccessOffice() {
  const { dispatch } = useNav();
  return (
    <div className="access-office">
      <p className="access-office__title">Need an arrangement?</p>
      <p className="access-office__body">
        {accessOffice.name} ({accessOffice.hours}) sorts out {accessOffice.does.charAt(0).toLowerCase() + accessOffice.does.slice(1)} You don't have to share a diagnosis, only what you need.
      </p>
      <button type="button" className="access-row__action" onClick={() => dispatch({ type: "openMap", select: selectionForRoom(accessOffice.roomId) })}>
        Find {accessOffice.name} on the map
      </button>
    </div>
  );
}

/** Two taps: what's wrong (block already filled in), then Send. A note is optional. */
function ReportDialog({ blockId, onClose }: { blockId: BlockAccess["blockId"]; onClose: () => void }) {
  const toast = useToast();
  const [issue, setIssue] = useState<string>(accessIssues[0]);
  const [block, setBlock] = useState<string>(blockId);
  const [note, setNote] = useState("");
  const firstRef = useRef<HTMLInputElement>(null);
  const noteId = useId();
  const blockSelectId = useId();
  const name = useId();

  const send = () => {
    onClose();
    toast.show({
      title: "Reported to Facilities",
      detail: `${issue}, ${blockName(block)}. Usually looked at the same day.`,
      action: { label: "Undo", onAction: () => toast.show({ title: "Report taken back" }) },
    });
  };

  return (
    <Dialog title="Report a problem" description="It goes to Facilities with the block and time. Your name isn't attached." onDismiss={onClose} initialFocus={firstRef}>
      <form
        className="access-report"
        onSubmit={(e) => {
          e.preventDefault();
          send();
        }}
      >
        <fieldset className="access-report__issues">
          <legend className="access-report__label">What's wrong?</legend>
          {accessIssues.map((i, n) => (
            <label key={i} className="access-report__issue">
              <input ref={n === 0 ? firstRef : undefined} type="radio" name={name} value={i} checked={issue === i} onChange={() => setIssue(i)} />
              {i}
            </label>
          ))}
        </fieldset>
        <label htmlFor={blockSelectId} className="access-report__label">
          Where
        </label>
        <select id={blockSelectId} className="access-report__select" value={block} onChange={(e) => setBlock(e.target.value)}>
          {blockAccess.map((b) => (
            <option key={b.blockId} value={b.blockId}>
              {blockName(b.blockId)}
            </option>
          ))}
        </select>
        <label htmlFor={noteId} className="access-report__label">
          Anything else? <span className="ask__optional">(optional)</span>
        </label>
        <textarea id={noteId} className="ask__text access-report__note" rows={2} value={note} onChange={(e) => setNote(e.target.value)} />
        <div className="dialog__actions">
          <button type="button" className="dialog__button" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="dialog__button dialog__button--primary">
            Send report
          </button>
        </div>
      </form>
    </Dialog>
  );
}

function WarnIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true" className="access__alert-icon">
      <path d="M9 2.5 16 15H2L9 2.5Z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M9 7.5v3.5M9 13v.01" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}
