"use client";
import Link from "next/link";
import { useDeferredValue, useEffect, useState } from "react";
import { artUrl, categoryNames, deities, situationNames, skyOf } from "@/data/library";
import { getApi } from "@/lib/api/client";
import type { Category, DeityId, Shloka, Situation, Song } from "@/lib/api/types";
import { chosenDeity } from "@/lib/session";
import { useMode } from "@/lib/theme";
import { Face } from "./DeityPicker";
import { Icon } from "./Icon";
import { SongRow } from "./SongRow";

type Results = { kind: "shlokas"; items: Shloka[] } | { kind: "songs"; items: Song[] };

export function BrowseScreen() {
  const [kind, setKind] = useState<Results["kind"]>("shlokas");
  const [q, setQ] = useState("");
  const [situation, setSituation] = useState("");
  const [deity, setDeity] = useState("");
  const [category, setCategory] = useState("");
  const [results, setResults] = useState<Results | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const search = useDeferredValue(q);

  useEffect(() => {
    let current = true;
    // Typing pauses briefly before each search so the backend is not called for every letter.
    const timer = setTimeout(async () => {
      try {
        const api = await getApi();
        const next: Results = kind === "songs"
          ? { kind, items: await api.songs(search) }
          : { kind, items: await api.shlokas({ q: search, situation: (situation || undefined) as Situation | undefined, deity: (deity || undefined) as DeityId | undefined, category: (category || undefined) as Category | undefined }) };
        if (current) (setResults(next), setFailed(false));
      } catch {
        if (current) setFailed(true);
      }
    }, 180);
    return () => {
      current = false;
      clearTimeout(timer);
    };
  }, [kind, search, situation, deity, category, attempt]);

  const clear = () => (setQ(""), setSituation(""), setDeity(""), setCategory(""));
  const filtered = Boolean(q || situation || deity || category);
  const shown = results?.kind === kind ? results : null;

  return (
    <main className="page library">
      <h1>Browse</h1>
      {kind === "shlokas" && !filtered && <Today />}
      <div className="search">
        <Icon name="search" size={22} />
        <input type="search" value={q} onChange={(event) => setQ(event.target.value)} aria-label="Search" placeholder={kind === "songs" ? "Song, singer or god" : "Word, meaning or source"} />
      </div>
      <div className="switch" role="group" aria-label="What to browse">
        <button className="pill" aria-pressed={kind === "shlokas"} onClick={() => setKind("shlokas")}>Shlokas</button>
        <button className="pill" aria-pressed={kind === "songs"} onClick={() => setKind("songs")}>Songs</button>
      </div>
      {kind === "shlokas" && (
        <>
          <div className="gods" role="group" aria-label="God">
            {deities.map(({ id, name }) => (
              <button key={id} aria-pressed={deity === id} onClick={() => setDeity(deity === id ? "" : id)}><Face id={id} size={62} />{name}</button>
            ))}
          </div>
          <Chips label="Feeling" value={situation} onChange={setSituation} options={Object.entries(situationNames)} />
          <Chips label="Source" value={category} onChange={setCategory} options={Object.entries(categoryNames)} />
        </>
      )}
      {failed ? (
        <div className="empty"><p>The library didn't load. Check your connection.</p><button className="pill" onClick={() => setAttempt(attempt + 1)}>Try again</button></div>
      ) : !shown ? (
        <p className="count" role="status">Loading</p>
      ) : (
        <>
          <div className="count"><p role="status">{shown.items.length} {shown.kind === "songs" ? (shown.items.length === 1 ? "song" : "songs") : shown.items.length === 1 ? "shloka" : "shlokas"}</p>{filtered && shown.items.length > 0 && <button onClick={clear}>Clear all</button>}</div>
          {shown.items.length === 0 && <div className="empty"><p>Nothing matches all of these together.</p><button className="pill" onClick={clear}>Clear search and filters</button></div>}
          <div className="list">{shown.kind === "songs"
            ? shown.items.map((song) => <SongRow key={song.id} song={song} />)
            : shown.items.map((item) => (
              <Link key={item.id} className="verse-row" href={`/shloka/${item.id}`}>
                {item.deities[0] ? <Face id={item.deities[0]} size={52} /> : <span className="face om" lang="sa">ॐ</span>}
                <span><b lang="sa">{item.devanagari.split("\n")[0]}</b>{item.title}<small>{item.source}</small></span>
              </Link>
            ))}</div>
        </>
      )}
    </main>
  );
}

function Chips({ label, value, onChange, options }: { label: string; value: string; onChange(value: string): void; options: [string, string][] }) {
  return (
    <div className="chips" role="group" aria-label={label}>
      {options.map(([id, name]) => <button key={id} aria-pressed={value === id} onClick={() => onChange(value === id ? "" : id)}>{name}</button>)}
    </div>
  );
}

function Today() {
  const [verse, setVerse] = useState<Shloka | null>(null);
  const chosen = chosenDeity.use();
  const mode = useMode();
  useEffect(() => {
    let current = true;
    // The list below still works if the daily verse can't load.
    getApi().then((api) => api.daily()).then((found) => current && setVerse(found), () => {});
    return () => {
      current = false;
    };
  }, []);
  const deity = verse?.deities[0] ?? chosen;
  return (
    <div className="today" style={{ background: skyOf(deity, mode) }}>
      {verse && (
        <Link href={`/shloka/${verse.id}`}>
          <span>Shloka for today</span>
          <b lang="sa">{verse.devanagari.split("\n").slice(0, 2).join("\n")}</b>
          <span>{verse.source}</span>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={artUrl(deity, mode)} alt="" width={460} height={500} />
        </Link>
      )}
    </div>
  );
}
