import { useCallback, useEffect, useRef, useState } from "react";
import type { VoiceNote } from "../data";
import { dictationProblem, speechRecognition } from "./dictation";

/** Two minutes: long enough to explain, short enough to listen to. */
export const VOICE_MAX_SECONDS = 120;

/**
 * Records a voice note and, at the same time, writes it down with the browser's
 * speech recognition so the answer always has a transcript. The words arrive
 * through `onText` into the answer field, where the teacher checks them.
 */
export function useVoiceRecorder(onText: (text: string) => void) {
  const supported = typeof window !== "undefined" && "MediaRecorder" in window && Boolean(navigator.mediaDevices?.getUserMedia);
  const [recording, setRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [note, setNote] = useState<VoiceNote | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const recorder = useRef<MediaRecorder | null>(null);
  const recognition = useRef<{ stop(): void; abort(): void } | null>(null);
  const ticker = useRef<ReturnType<typeof setInterval>>(undefined);
  const started = useRef(0);
  const onTextRef = useRef(onText);
  onTextRef.current = onText;

  const stop = useCallback(() => {
    recorder.current?.stop();
    recognition.current?.stop();
  }, []);

  useEffect(
    () => () => {
      clearInterval(ticker.current);
      recorder.current?.stream.getTracks().forEach((t) => t.stop());
      recognition.current?.abort();
    },
    [],
  );

  useEffect(() => {
    if (recording && seconds >= VOICE_MAX_SECONDS) stop();
  }, [recording, seconds, stop]);

  const start = useCallback(async () => {
    setProblem(null);
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
      setProblem(dictationProblem("not-allowed"));
      return;
    }
    const chunks: Blob[] = [];
    const rec = new MediaRecorder(stream);
    rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
    rec.onstop = () => {
      clearInterval(ticker.current);
      stream.getTracks().forEach((t) => t.stop());
      setRecording(false);
      const blob = new Blob(chunks, { type: rec.mimeType || "audio/webm" });
      setNote({ src: URL.createObjectURL(blob), seconds: Math.max(1, Math.round((Date.now() - started.current) / 1000)) });
    };
    recorder.current = rec;
    started.current = Date.now();
    setSeconds(0);
    ticker.current = setInterval(() => setSeconds(Math.round((Date.now() - started.current) / 1000)), 500);
    rec.start();
    setRecording(true);

    // The transcript, where the browser can make one. Without it the teacher types a summary.
    const Ctor = speechRecognition();
    if (Ctor) {
      const r = new Ctor();
      r.lang = "en-PK";
      r.continuous = true;
      r.interimResults = false;
      r.onresult = (e) => {
        for (let i = e.resultIndex; i < e.results.length; i++) if (e.results[i].isFinal) onTextRef.current(e.results[i][0].transcript.trim());
      };
      r.onerror = () => {};
      r.onend = () => {};
      recognition.current = r;
      try {
        r.start();
      } catch {
        recognition.current = null;
      }
    }
  }, []);

  const discard = useCallback(() => {
    if (note) URL.revokeObjectURL(note.src);
    setNote(null);
  }, [note]);

  return { supported, transcribes: Boolean(speechRecognition()), recording, seconds, note, problem, start, stop, discard };
}
