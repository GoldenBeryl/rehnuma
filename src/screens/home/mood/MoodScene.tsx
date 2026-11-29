import { useEffect, useState, type CSSProperties, type SVGProps } from "react";
import type { MoodId } from "../../../data";

/**
 * The decorative motion behind the mood card. Pure CSS/SVG; every animation
 * sits behind `prefers-reduced-motion: no-preference`, and the breathing pacer
 * stops cycling its words under reduced motion.
 */
export function MoodScene({ mood, reduced }: { mood: MoodId | null; reduced: boolean }) {
  return (
    <div className="mood-scene" data-scene={mood ?? "none"}>
      {mood === null && <InviteScene />}
      {mood === "calm" && <CalmScene />}
      {mood === "motivated" && <SparksScene />}
      {mood === "curious" && <CuriousScene />}
      {mood === "overwhelmed" && <BreathingScene reduced={reduced} />}
    </div>
  );
}

const vars = (v: Record<string, string | number>) => v as CSSProperties;

/** An eight-point star (two overlapping squares), the jaali's core motif. */
function Star({ r, ...rest }: { r: number } & SVGProps<SVGGElement>) {
  return (
    <g {...rest}>
      <rect x={-r * 0.71} y={-r * 0.71} width={r * 1.42} height={r * 1.42} />
      <rect x={-r * 0.71} y={-r * 0.71} width={r * 1.42} height={r * 1.42} transform="rotate(45)" />
    </g>
  );
}

/** Before a pick: one soft star that glows slowly, inviting a choice. */
function InviteScene() {
  return (
    <svg className="mood-scene__svg" viewBox="0 0 160 180" aria-hidden="true">
      <circle className="invite__glow" cx="104" cy="66" r="52" />
      <g transform="translate(104 66)">
        <Star r={30} className="invite__star" />
        <circle r="8" className="invite__core" />
      </g>
    </svg>
  );
}

/** Calm: the jaali lattice drifts slowly; a large star turns at the pace of a cloud. */
function CalmScene() {
  return (
    <>
      <div className="calm__lattice" aria-hidden="true" />
      <svg className="mood-scene__svg" viewBox="0 0 160 180" aria-hidden="true">
        <g transform="translate(108 64)">
          <g className="calm__turn">
            <Star r={44} className="calm__star" />
          </g>
          <g className="calm__turn calm__turn--back">
            <Star r={26} className="calm__star calm__star--inner" />
          </g>
          <circle r="6" className="calm__core" />
        </g>
      </svg>
    </>
  );
}

const sparks = [
  { x: 64, size: 8, dur: 4.2, delay: 0 },
  { x: 92, size: 12, dur: 3.6, delay: -1.1 },
  { x: 118, size: 7, dur: 4.8, delay: -2.4 },
  { x: 140, size: 10, dur: 3.9, delay: -0.5 },
  { x: 80, size: 5, dur: 5.2, delay: -3.3 },
  { x: 106, size: 8, dur: 4.4, delay: -1.8 },
  { x: 130, size: 5, dur: 3.4, delay: -2.9 },
  { x: 52, size: 7, dur: 4.6, delay: -3.9 },
  { x: 150, size: 7, dur: 5, delay: -1.5 },
  { x: 98, size: 5, dur: 3.8, delay: -0.2 },
  { x: 124, size: 9, dur: 4.1, delay: -3.6 },
  { x: 72, size: 6, dur: 3.7, delay: -2.1 },
  { x: 146, size: 7, dur: 4.5, delay: -0.9 },
  { x: 112, size: 5, dur: 5.4, delay: -4.6 },
];

/** Motivated: sparks rise from a warm glow, twinkling as they go. */
function SparksScene() {
  return (
    <svg className="mood-scene__svg" viewBox="0 0 160 180" aria-hidden="true">
      <ellipse className="sparks__glow" cx="104" cy="176" rx="74" ry="40" />
      {sparks.map((s, i) => (
        <g key={i} transform={`translate(${s.x} 168)`}>
          <g className="spark" style={vars({ "--dur": `${s.dur}s`, "--delay": `${s.delay}s`, "--drift": `${(i % 3) - 1}` })}>
            <path
              className={i % 3 === 0 ? "spark__shape spark__shape--ink" : "spark__shape"}
              d={`M0 ${-s.size} Q0 0 ${s.size} 0 Q0 0 0 ${s.size} Q0 0 ${-s.size} 0 Q0 0 0 ${-s.size}Z`}
            />
          </g>
        </g>
      ))}
    </svg>
  );
}

/** Curious: a few simple shapes float and turn, each on its own lazy path. */
function CuriousScene() {
  return (
    <svg className="mood-scene__svg" viewBox="0 0 160 180" aria-hidden="true">
      <g transform="translate(112 46)">
        <circle className="float float--a shape-fill" r="18" />
      </g>
      <g transform="translate(68 40)">
        <path className="float float--b shape-line" d="M0 -13 12 8 -12 8Z" strokeLinejoin="round" />
      </g>
      <g transform="translate(140 98)">
        <circle className="float float--c shape-line" r="12" />
      </g>
      <g transform="translate(84 102)">
        <rect className="float float--d shape-fill shape-fill--soft" x="-10" y="-10" width="20" height="20" rx="5" />
      </g>
      <g transform="translate(144 22)">
        <path className="float float--e shape-line" d="M-6 0H6M0 -6V6" strokeLinecap="round" />
      </g>
    </svg>
  );
}

/** Seconds for each half of a paced breath: in for 4, out for 6. Matches `--breath` in the CSS. */
const BREATH_IN = 4;
const BREATH_OUT = 6;

/** Overwhelmed: a circle that grows for a slow breath in and shrinks for a longer breath out. */
function BreathingScene({ reduced }: { reduced: boolean }) {
  const [phase, setPhase] = useState<"in" | "out">("in");

  useEffect(() => {
    if (reduced) return;
    const t = setTimeout(() => setPhase((p) => (p === "in" ? "out" : "in")), (phase === "in" ? BREATH_IN : BREATH_OUT) * 1000);
    return () => clearTimeout(t);
  }, [phase, reduced]);

  return (
    <div className="breath" style={vars({ "--breath": `${BREATH_IN + BREATH_OUT}s` })}>
      <span className="breath__ring" aria-hidden="true" />
      <span className="breath__disc" aria-hidden="true" />
      <span className="breath__word">
        {reduced ? (
          <>
            Breathe in for {BREATH_IN},<br />
            out for {BREATH_OUT}
          </>
        ) : phase === "in" ? (
          "Breathe in"
        ) : (
          "Breathe out"
        )}
      </span>
    </div>
  );
}
