import { useEffect, useId, useRef, useState } from "react";
import type { VoiceNote } from "../data";
import "./voice.css";

const SPEEDS = [0.75, 1, 1.5] as const;

export const formatSeconds = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

/**
 * A teacher's voice note: big play button, a scrubber, and speed. The transcript
 * sits with it wherever it's used (Deaf and hard-of-hearing students, a noisy
 * bus, a quiet library), so the audio is never the only copy of the answer.
 */
export function VoiceNotePlayer({ note, from }: { note: VoiceNote; from: string }) {
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [at, setAt] = useState(0);
  const [speed, setSpeed] = useState<(typeof SPEEDS)[number]>(1);
  const [duration, setDuration] = useState(note.seconds);
  const speedLabel = useId();

  useEffect(() => {
    if (audio.current) audio.current.playbackRate = speed;
  }, [speed]);

  const toggle = () => {
    const a = audio.current;
    if (!a) return;
    if (a.paused) void a.play().catch(() => setPlaying(false));
    else a.pause();
  };

  return (
    <div className="voice-note" role="group" aria-label={`Voice note from ${from}, ${formatSeconds(duration)}`}>
      <audio
        ref={audio}
        src={note.src}
        preload="metadata"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
        onTimeUpdate={(e) => setAt(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => Number.isFinite(e.currentTarget.duration) && setDuration(e.currentTarget.duration)}
      />
      <button type="button" className="voice-note__play" onClick={toggle} aria-label={playing ? "Pause voice note" : "Play voice note"}>
        {playing ? (
          <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
            <rect x="4" y="3" width="3.5" height="12" rx="1" fill="currentColor" />
            <rect x="10.5" y="3" width="3.5" height="12" rx="1" fill="currentColor" />
          </svg>
        ) : (
          <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
            <path d="M5 3.2v11.6a.8.8 0 0 0 1.2.7l9.3-5.8a.8.8 0 0 0 0-1.4L6.2 2.5A.8.8 0 0 0 5 3.2Z" fill="currentColor" />
          </svg>
        )}
      </button>
      <div className="voice-note__track">
        <input
          type="range"
          className="voice-note__scrub"
          min={0}
          max={Math.max(1, Math.round(duration))}
          step={1}
          value={Math.round(at)}
          aria-label="Position in voice note"
          aria-valuetext={`${formatSeconds(at)} of ${formatSeconds(duration)}`}
          onChange={(e) => {
            if (audio.current) audio.current.currentTime = Number(e.target.value);
            setAt(Number(e.target.value));
          }}
        />
        <span className="voice-note__time" aria-hidden="true">
          {formatSeconds(at)} / {formatSeconds(duration)}
        </span>
      </div>
      <div className="voice-note__speeds" role="radiogroup" aria-labelledby={speedLabel}>
        <span id={speedLabel} className="visually-hidden">
          Playback speed
        </span>
        {SPEEDS.map((s) => (
          <button key={s} type="button" role="radio" aria-checked={speed === s} className="voice-note__speed" onClick={() => setSpeed(s)}>
            {s}×
          </button>
        ))}
      </div>
    </div>
  );
}
