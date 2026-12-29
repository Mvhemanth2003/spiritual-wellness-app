"use client";
import { useEffect, useRef, useState } from "react";
import type { Song } from "@/lib/api/types";
import { Icon } from "./Icon";

/** YouTube video links and bare ids both become a privacy-friendly embed address. */
const embedUrl = (url: string) => {
  const id = /(?:v=|youtu\.be\/|embed\/)([\w-]{11})/.exec(url)?.[1] ?? url;
  return `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1`;
};

export function SongRow({ song }: { song: Song }) {
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const audio = useRef<HTMLAudioElement>(null);
  const { kind, url } = song.media;

  useEffect(() => {
    if (kind !== "audio" || !audio.current) return;
    if (playing) audio.current.play().catch(() => (setFailed(true), setPlaying(false)));
    else audio.current.pause();
  }, [kind, playing]);

  const text = (
    <span className="row-text"><b>{song.title}</b><span>{failed ? "This song could not be played. Try again." : song.artist}</span></span>
  );
  if (kind === "link") {
    return (
      <a className="row" href={url} target="_blank" rel="noreferrer">
        <span className="round"><Icon name="open" size={20} /></span>
        {text}
        <span className="row-end">YouTube</span>
      </a>
    );
  }
  return (
    <div>
      <button className="row" aria-pressed={playing} onClick={() => (setFailed(false), setPlaying(!playing))}>
        <span className="round"><Icon name={playing ? "pause" : "play"} size={20} /></span>
        {text}
      </button>
      {kind === "audio" && <audio ref={audio} src={url} preload="none" onEnded={() => setPlaying(false)} />}
      {kind === "youtube" && playing && <iframe className="video" src={embedUrl(url)} title={song.title} allow="autoplay; encrypted-media" allowFullScreen />}
    </div>
  );
}
