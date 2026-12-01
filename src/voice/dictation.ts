import { useCallback, useEffect, useRef, useState } from "react";

/** The browser's speech recognition, where there is one (Chrome, Edge, Safari). */
interface Recognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start(): void;
  stop(): void;
  abort(): void;
  onresult: ((e: { resultIndex: number; results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
}

type RecognitionCtor = new () => Recognition;

export function speechRecognition(): RecognitionCtor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { SpeechRecognition?: RecognitionCtor; webkitSpeechRecognition?: RecognitionCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export type DictationStatus = "idle" | "listening" | "error";

/** Plain-language reasons, never the browser's error codes. */
export function dictationProblem(code: string): string {
  if (code === "not-allowed" || code === "service-not-allowed") return "Rehnuma can't use the microphone. Allow it in your browser, or type instead.";
  if (code === "no-speech") return "Didn't catch anything. Tap the mic and try again.";
  if (code === "audio-capture") return "No microphone found. You can still type.";
  if (code === "network") return "Voice typing needs a connection. You can still type.";
  return "Voice typing stopped. You can try again or type.";
}

/**
 * Speech to text into a field the student then edits. Voice is an extra, never
 * the only way: nothing is posted until they press Post themselves.
 * `onText` gets the final words of each phrase; `interim` shows what's being heard.
 */
export function useDictation(onText: (text: string) => void, lang = "en-PK") {
  const Ctor = speechRecognition();
  const [status, setStatus] = useState<DictationStatus>("idle");
  const [interim, setInterim] = useState("");
  const [problem, setProblem] = useState<string | null>(null);
  const rec = useRef<Recognition | null>(null);
  const onTextRef = useRef(onText);
  onTextRef.current = onText;

  useEffect(() => () => rec.current?.abort(), []);

  const stop = useCallback(() => rec.current?.stop(), []);

  const start = useCallback(() => {
    if (!Ctor) return;
    setProblem(null);
    const r = new Ctor();
    r.lang = lang;
    r.continuous = true;
    r.interimResults = true;
    r.onresult = (e) => {
      let live = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const res = e.results[i];
        if (res.isFinal) onTextRef.current(res[0].transcript.trim());
        else live += res[0].transcript;
      }
      setInterim(live);
    };
    r.onerror = (e) => {
      if (e.error === "aborted") return;
      setProblem(dictationProblem(e.error));
      setStatus("error");
    };
    r.onend = () => {
      setInterim("");
      setStatus((s) => (s === "error" ? s : "idle"));
      rec.current = null;
    };
    rec.current = r;
    try {
      r.start();
      setStatus("listening");
    } catch {
      setProblem(dictationProblem("unknown"));
      setStatus("error");
    }
  }, [Ctor, lang]);

  return { supported: Boolean(Ctor), status, interim, problem, start, stop };
}
