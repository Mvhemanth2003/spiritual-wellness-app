"use client";
import { useRef, useState, type ReactNode, type RefObject } from "react";
import type { Shloka } from "@/lib/api/types";
import { Icon } from "./Icon";

/** The verse, line by line, with reading help. Anything passed as children sits below it. */
export function Verse({ shloka, scroller, below, children }: { shloka: Shloka; scroller: RefObject<HTMLElement | null>; below: string; children: ReactNode }) {
  const [help, setHelp] = useState<"transliteration" | "meaning" | null>(null);
  const [playing, setPlaying] = useState(false);
  const [shared, setShared] = useState("");
  const audio = useRef<HTMLAudioElement>(null);
  const more = useRef<HTMLDivElement>(null);
  const toggle = (name: "transliteration" | "meaning") => setHelp(help === name ? null : name);

  const share = async () => {
    const text = `${shloka.devanagari}\n\n${shloka.meaning}\n${shloka.source}`;
    try {
      if (navigator.share) return await navigator.share({ title: shloka.title, text });
      await navigator.clipboard.writeText(text);
      setShared("Copied");
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "AbortError")) setShared("Couldn't share");
    }
  };

  return (
    <section ref={scroller} className="answer" tabIndex={-1} aria-label={shloka.title}>
      <div className="verse">
        <blockquote lang="sa" key={shloka.id}>
          {shloka.devanagari.split("\n").map((text, i) => <span key={i} style={{ animationDelay: `${0.7 + i * 0.65}s` }}>{text}</span>)}
        </blockquote>
        <p className="source">{shloka.source}</p>
        <div className="tools">
          {shloka.audioUrl && (
            <button onClick={() => (playing ? audio.current?.pause() : void audio.current?.play().catch(() => setPlaying(false)))}>
              <Icon name={playing ? "pause" : "play"} size={18} /> {playing ? "Pause" : "Hear it"}
            </button>
          )}
          <button aria-expanded={help === "transliteration"} onClick={() => toggle("transliteration")}>Pronunciation</button>
          <button aria-expanded={help === "meaning"} onClick={() => toggle("meaning")}>Meaning</button>
          <button onClick={() => void share()}><Icon name="share" size={18} /> <span role="status">{shared || "Share"}</span></button>
        </div>
        {shloka.audioUrl && <audio ref={audio} src={shloka.audioUrl} preload="none" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} />}
        {help && <p className="help">{shloka[help]}</p>}
        {!shloka.verified && <p className="unverified">Sample text, not yet checked by a scholar</p>}
        <button className="more" onClick={() => more.current?.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" })}>{below}</button>
      </div>
      <div className="guide" ref={more}><div className="guide-in">{children}</div></div>
    </section>
  );
}
