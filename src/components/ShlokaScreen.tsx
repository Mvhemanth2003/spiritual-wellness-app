"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { deityById, situationNames } from "@/data/library";
import { getApi } from "@/lib/api/client";
import type { Shloka } from "@/lib/api/types";
import { chosenDeity } from "@/lib/session";
import { useMode } from "@/lib/theme";
import { Scene } from "./Scene";
import { Verse } from "./Verse";

export function ShlokaScreen({ id }: { id: string }) {
  const [state, setState] = useState<Shloka | "loading" | "missing" | "failed">("loading");
  const [attempt, setAttempt] = useState(0);
  const scroller = useRef<HTMLElement>(null);
  const mode = useMode();
  const chosen = chosenDeity.use();

  useEffect(() => {
    let current = true;
    getApi().then((api) => api.shloka(id)).then((found) => current && setState(found ?? "missing"), () => current && setState("failed"));
    return () => {
      current = false;
    };
  }, [id, attempt]);

  if (typeof state === "string") {
    return (
      <main className="page narrow">
        {state === "loading" ? <p role="status">Loading</p> : (
          <>
            <h1>{state === "missing" ? "This shloka isn't in the library" : "This shloka didn't load"}</h1>
            <p className="lead">{state === "missing" ? "It may have been moved or removed." : "Check your connection, then try again."}</p>
            {state === "missing" ? <Link className="primary" href="/browse">Browse shlokas</Link> : <button className="primary" onClick={() => (setState("loading"), setAttempt(attempt + 1))}>Try again</button>}
          </>
        )}
      </main>
    );
  }
  const deity = state.deities.includes(chosen) || state.deities.length === 0 ? chosen : state.deities[0]!;
  return (
    <>
      <Scene deity={deity} mode={mode} phase="verse" scroller={scroller} />
      <header className="top"><span className="brand">{deityById(deity).name}</span><Link href="/browse">Back to Browse</Link></header>
      <Verse shloka={state} scroller={scroller} below="Read the meaning">
        <h2>{state.title}</h2>
        <p>{state.meaning}</p>
        <h2>Pronunciation</h2>
        <p style={{ whiteSpace: "pre-line" }}>{state.transliteration}</p>
        <h2>People turn to it for</h2>
        <p>{state.situations.map((name) => situationNames[name]).join(", ")}</p>
        <Link className="primary" href="/">Talk to {deityById(deity).name}</Link>
      </Verse>
    </>
  );
}
