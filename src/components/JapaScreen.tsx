"use client";
import { useEffect, useState } from "react";
import { artUrl, deityById } from "@/data/library";
import { BEADS, countOne, dayKey, forToday, japa, undoOne } from "@/lib/japa";
import { chosenDeity } from "@/lib/session";
import { useMode } from "@/lib/theme";
import { DeityPicker } from "./DeityPicker";
import { Icon } from "./Icon";

const beads = Array.from({ length: BEADS }, (_, i) => {
  const angle = ((i + 1) / (BEADS + 1)) * Math.PI * 2 - Math.PI / 2;
  return { x: +(200 + 178 * Math.cos(angle)).toFixed(2), y: +(200 + 178 * Math.sin(angle)).toFixed(2) };
});

export function JapaScreen() {
  const id = chosenDeity.use();
  const { mantra } = deityById(id);
  const mode = useMode();
  const [picking, setPicking] = useState(false);
  const stored = japa.use();
  const [today, setToday] = useState(() => dayKey(new Date()));
  useEffect(() => {
    const check = () => setToday(dayKey(new Date()));
    document.addEventListener("visibilitychange", check);
    return () => document.removeEventListener("visibilitychange", check);
  }, []);

  const { count, streak } = forToday(stored, today);
  const malas = Math.floor(count / BEADS);
  // A finished mala stays lit until the next one begins.
  const inMala = count > 0 && count % BEADS === 0 ? BEADS : count % BEADS;

  const tap = () => {
    const day = dayKey(new Date());
    setToday(day);
    const next = countOne(japa.get(), day);
    japa.set(next);
    navigator.vibrate?.(next.count % BEADS === 0 ? [80, 60, 80] : 12);
  };

  return (
    <main className="page narrow japa">
      <div className="japa-top"><h1>Japa</h1><button className="plain" disabled={count === 0} onClick={() => japa.set(undoOne(japa.get(), dayKey(new Date())))}>Undo one</button></div>
      <button className="mantra" onClick={() => setPicking(true)} aria-label={`${mantra.english}. Change mantra`}>
        <b lang="sa">{mantra.sanskrit}</b><span>{mantra.english}<Icon name="down" size={18} /></span>
      </button>
      <button className="mala" onClick={tap} aria-label={`Count one. ${inMala} of ${BEADS}`}>
        <svg viewBox="0 0 400 400" aria-hidden="true">
          <circle className="guru" cx="200" cy="22" r="8" />
          {beads.map(({ x, y }, i) => <circle key={i} cx={x} cy={y} r={i === inMala - 1 ? 6.4 : 4.3} className={i < inMala ? "done" : undefined} />)}
        </svg>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={artUrl(id, mode)} alt="" width={460} height={500} draggable={false} />
        <span className="mala-text"><strong key={count}>{inMala}</strong><span className="quiet">{inMala === BEADS ? "One mala complete" : count ? `of ${BEADS}` : "Tap to count"}</span></span>
      </button>
      <p className="hidden-text" role="status">{inMala === BEADS ? "One mala complete" : ""}</p>
      <div className="stats">
        <span>{malas} {malas === 1 ? "mala" : "malas"} today</span>
        <span>{streak} day{streak === 1 ? "" : "s"} in a row</span>
      </div>
      <p className="quiet">Your count stays on this device.</p>
      <DeityPicker open={picking} onClose={() => setPicking(false)} title="Whose name will you chant?" value={id} onChange={chosenDeity.set} />
    </main>
  );
}
