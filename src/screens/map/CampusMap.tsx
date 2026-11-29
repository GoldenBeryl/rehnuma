import { useEffect, useMemo, useRef, type CSSProperties, type ReactNode } from "react";
import { blockCentre, blocks, CAMPUS_SIZE, landmarks, storeys, type Block, type Landmark, type Rect } from "../../campus/geometry";
import { usePanZoom } from "./usePanZoom";

/** Screen px per map unit on the unzoomed plane. */
export const PX_PER_UNIT = 1.2;
/** How far the plane leans back, in degrees. North stays at the top. */
export const TILT_DEG = 54;
/** Extruded height of one storey, in px. */
const STOREY_PX = 8;

const PLANE_W = CAMPUS_SIZE.width * PX_PER_UNIT;
const PLANE_H = CAMPUS_SIZE.height * PX_PER_UNIT;

const box = (r: Rect): CSSProperties => ({
  left: r.x * PX_PER_UNIT,
  top: r.y * PX_PER_UNIT,
  width: r.w * PX_PER_UNIT,
  height: r.h * PX_PER_UNIT,
});

export interface PlaneScale {
  /** Map units per screen px right now (after zoom and tilt), measured from the drawn ground. */
  unitsPerScreenPx: () => { x: number; y: number };
}

export interface CampusMapProps {
  selectedBlockId: string | null;
  onSelectBlock: (block: Block) => void;
  /**
   * Extra things drawn on the plane (the "you are here" dot), in plane px. Gets
   * the plane's live scale so draggable things can turn screen px into map units.
   */
  children?: (plane: PlaneScale) => ReactNode;
  /** Fixed controls over the map's top-left corner (the compass and direction readout). */
  overlay?: ReactNode;
}

/**
 * FAST Lahore as a raised, tilted plane. Blocks are extruded buttons (Tab +
 * Enter selects); landmarks are labelled but not interactive. Drag to pan,
 * pinch or scroll to zoom, or use the zoom buttons.
 */
export function CampusMap({ selectedBlockId, onSelectBlock, children, overlay }: CampusMapProps) {
  const { view, dragging, setView, zoomBy, viewportRef, handlers } = usePanZoom({ x: PLANE_W / 2, y: PLANE_H / 2 });
  const groundRef = useRef<HTMLDivElement>(null);
  const plane = useMemo<PlaneScale>(
    () => ({
      unitsPerScreenPx: () => {
        const ground = groundRef.current?.getBoundingClientRect();
        if (ground && ground.width > 0 && ground.height > 0)
          return { x: CAMPUS_SIZE.width / ground.width, y: CAMPUS_SIZE.height / ground.height };
        // Not laid out (tests): fall back to the unzoomed scale.
        const lean = Math.cos((TILT_DEG * Math.PI) / 180);
        return { x: 1 / PX_PER_UNIT, y: 1 / (PX_PER_UNIT * lean) };
      },
    }),
    [],
  );

  // Bring the selected block into the upper part of the view (the floor sheet covers the bottom).
  const lastCentred = useRef<string | null>(null);
  useEffect(() => {
    const block = blocks.find((b) => b.id === selectedBlockId);
    if (!block || lastCentred.current === block.id) {
      if (!block) lastCentred.current = null;
      return;
    }
    lastCentred.current = block.id;
    const c = blockCentre(block);
    const z = Math.max(view.z, 1.25);
    const lean = Math.cos((TILT_DEG * Math.PI) / 180);
    const viewportH = viewportRef.current?.clientHeight ?? 0;
    setView({
      z,
      x: -(c.x * PX_PER_UNIT - PLANE_W / 2) * z,
      y: -(c.y * PX_PER_UNIT - PLANE_H / 2) * lean * z - viewportH * 0.26,
    });
    // Only re-centre when the selection changes, not on every pan.
  }, [selectedBlockId]);

  return (
    <div className="campus-map">
      <div
        ref={viewportRef}
        className="campus-map__viewport"
        data-dragging={dragging || undefined}
        role="group"
        aria-label="Campus map of FAST Lahore, north at the top. Drag to move, pinch or scroll to zoom."
        {...handlers}
      >
        <div
          className="campus-map__camera"
          style={{ width: PLANE_W, height: PLANE_H, transform: `translate(${view.x}px, ${view.y}px) scale(${view.z})` }}
        >
          <div className="campus-plane" style={{ "--tilt": `${TILT_DEG}deg` } as CSSProperties}>
            <div className="campus-plane__shadow" aria-hidden="true" />
            <div ref={groundRef} className="campus-plane__ground" aria-hidden="true">
              <span className="campus-plane__edge campus-plane__edge--s" />
              <span className="campus-plane__edge campus-plane__edge--e" />
            </div>
            {landmarks.map((l) => (
              <LandmarkShape key={l.id} landmark={l} />
            ))}
            {blocks.map((b) => (
              <BlockButton key={b.id} block={b} selected={b.id === selectedBlockId} onSelect={onSelectBlock} />
            ))}
            {children?.(plane)}
          </div>
        </div>
      </div>
      {overlay ?? (
        <span className="campus-map__north" aria-hidden="true">
          N
        </span>
      )}
      <div className="campus-map__zoom" role="group" aria-label="Zoom">
        <button type="button" className="campus-map__zoom-btn" aria-label="Zoom in" onClick={() => zoomBy(1.3)}>
          <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
            <path d="M9 3.5v11M3.5 9h11" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        </button>
        <button type="button" className="campus-map__zoom-btn" aria-label="Zoom out" onClick={() => zoomBy(1 / 1.3)}>
          <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
            <path d="M3.5 9h11" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        </button>
        <button type="button" className="campus-map__zoom-btn" aria-label="Show whole campus" onClick={() => setView({ x: 0, y: 0, z: 1 })}>
          <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
            <path
              d="M3.5 7V3.5H7M11 3.5h3.5V7M14.5 11v3.5H11M7 14.5H3.5V11"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>
    </div>
  );
}

function BlockButton({ block, selected, onSelect }: { block: Block; selected: boolean; onSelect: (b: Block) => void }) {
  const height = storeys(block) * STOREY_PX;
  return (
    <button
      type="button"
      className="campus-block"
      style={{ ...box(block.footprint), "--h": `${height}px` } as CSSProperties}
      aria-label={`${block.name}, ${block.known}`}
      aria-pressed={selected}
      onClick={() => onSelect(block)}
    >
      <Extrusion />
      <span className="campus-block__tag" aria-hidden="true">
        <span className="campus-block__letter">{block.id}</span>
        <span className="campus-block__known">{block.known}</span>
      </span>
    </button>
  );
}

function Extrusion() {
  return (
    <span className="extrusion" aria-hidden="true">
      <span className="extrusion__face extrusion__face--s" />
      <span className="extrusion__face extrusion__face--e" />
      <span className="extrusion__face extrusion__face--w" />
      <span className="extrusion__top" />
    </span>
  );
}

function LandmarkShape({ landmark: l }: { landmark: Landmark }) {
  if (l.kind === "gate" && l.point) {
    return (
      <div
        className="campus-gate"
        style={{ left: l.point.x * PX_PER_UNIT, top: l.point.y * PX_PER_UNIT }}
        role="img"
        aria-label={l.note ? `${l.name}, ${l.note}` : l.name}
      >
        <span className="campus-gate__dot" aria-hidden="true" />
        <span className="campus-gate__tag" aria-hidden="true">
          {l.name}
        </span>
      </div>
    );
  }
  if (!l.footprint) return null;
  if (l.kind === "lawn") return <div className="campus-lawn" style={box(l.footprint)} aria-hidden="true" />;
  const isBuilding = l.kind === "building";
  return (
    <div
      className={`campus-landmark campus-landmark--${l.kind}`}
      style={{ ...box(l.footprint), "--h": isBuilding ? "6px" : "0px" } as CSSProperties}
      role="img"
      aria-label={l.note ? `${l.name}, ${l.note}` : l.name}
    >
      {isBuilding && <Extrusion />}
      <span className={`campus-landmark__tag${l.kind === "walkway" ? " campus-landmark__tag--vertical" : ""}`} aria-hidden="true">
        {l.name}
      </span>
    </div>
  );
}
