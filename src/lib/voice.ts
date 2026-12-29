"use client";
import { useCallback, useEffect, useRef, useState } from "react";

type Recognition = {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  start(): void;
  stop(): void;
  abort(): void;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
};

const recogniser = () => {
  const scope = window as unknown as Record<string, (new () => Recognition) | undefined>;
  return scope.SpeechRecognition ?? scope.webkitSpeechRecognition;
};

export type VoiceProblem = "unsupported" | "blocked" | "silent" | "network";

/** Speech to text through the browser. Reports a problem so the screen can offer typing. */
export function useListening(callbacks: { onText(text: string): void; onDone(text: string): void; onProblem(problem: VoiceProblem): void }) {
  const active = useRef<Recognition | null>(null);
  const latest = useRef(callbacks);
  useEffect(() => {
    latest.current = callbacks;
  });

  const cancel = useCallback(() => {
    const current = active.current;
    active.current = null;
    current?.abort();
  }, []);
  useEffect(() => cancel, [cancel]);

  const start = useCallback(() => {
    const Recogniser = recogniser();
    if (!Recogniser) return latest.current.onProblem("unsupported");
    cancel();
    const session = new Recogniser();
    active.current = session;
    let text = "";
    let problem: VoiceProblem | null = null;
    session.lang = "en-IN";
    session.interimResults = true;
    session.continuous = false;
    session.onresult = (event) => {
      text = Array.from(event.results, (result) => result[0]?.transcript ?? "").join(" ").trim();
      latest.current.onText(text);
    };
    session.onerror = ({ error }) => {
      problem = error === "not-allowed" || error === "service-not-allowed" || error === "audio-capture" ? "blocked" : error === "network" ? "network" : "silent";
    };
    session.onend = () => {
      if (active.current !== session) return;
      active.current = null;
      if (text) latest.current.onDone(text);
      else latest.current.onProblem(problem ?? "silent");
    };
    try {
      session.start();
    } catch {
      active.current = null;
      latest.current.onProblem("blocked");
    }
  }, [cancel]);

  const stop = useCallback(() => active.current?.stop(), []);
  return { start, stop, cancel };
}

/** Reads the guide's words aloud on request. It never reads the Sanskrit, which needs a real recording. */
export function useSpeaking(text: string) {
  const [speaking, setSpeaking] = useState(false);
  useEffect(() => {
    return () => {
      window.speechSynthesis?.cancel();
      setSpeaking(false);
    };
  }, [text]);
  const toggle = () => {
    const voice = window.speechSynthesis;
    if (!voice) return;
    voice.cancel();
    if (speaking) return setSpeaking(false);
    const words = new SpeechSynthesisUtterance(text);
    words.lang = "en-IN";
    words.rate = 0.92;
    words.onend = words.onerror = () => setSpeaking(false);
    voice.speak(words);
    setSpeaking(true);
  };
  return { speaking, toggle };
}
