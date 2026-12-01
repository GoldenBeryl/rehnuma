import { useDictation } from "./dictation";
import "./voice.css";

/**
 * A mic beside a text field. Tap to speak, tap again to stop; the words land in
 * the field to be checked and edited before anything is sent. Hidden where the
 * browser has no speech recognition (the phone keyboard's own mic still works).
 */
export function DictateButton({ label, onText }: { label: string; onText: (text: string) => void }) {
  const d = useDictation(onText);
  if (!d.supported) return null;
  const listening = d.status === "listening";
  return (
    <span className="dictate">
      <button
        type="button"
        className="dictate__button"
        aria-pressed={listening}
        aria-label={listening ? "Stop voice typing" : label}
        onClick={listening ? d.stop : d.start}
      >
        <MicIcon />
        {listening && <span className="dictate__dot" aria-hidden="true" />}
      </button>
      <span className="dictate__status" role="status">
        {listening ? (d.interim ? `Hearing: ${d.interim}` : "Listening… speak, then tap the mic to stop. You can edit before posting.") : d.problem ?? ""}
      </span>
    </span>
  );
}

export function MicIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
      <rect x="7" y="2.5" width="6" height="10" rx="3" fill="none" stroke="currentColor" strokeWidth="1.7" />
      <path d="M4.5 9.5a5.5 5.5 0 0 0 11 0M10 15v2.5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}
