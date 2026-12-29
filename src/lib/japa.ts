import { createStore } from "./store.ts";

export const BEADS = 108;
export type JapaState = { date: string; count: number; streak: number; lastDone: string };

export const dayKey = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
const dayBefore = (key: string) => {
  const [year, month, day] = key.split("-").map(Number);
  return dayKey(new Date(year!, month! - 1, day! - 1));
};

export const japa = createStore<JapaState>("shlokya.japa", { date: "", count: 0, streak: 0, lastDone: "" });

/** A new day starts a new count. The streak ends once a whole day passes without a full mala. */
export function forToday(state: JapaState, today: string): JapaState {
  const streak = state.lastDone === today || state.lastDone === dayBefore(today) ? state.streak : 0;
  return state.date === today ? { ...state, streak } : { ...state, date: today, count: 0, streak };
}

export function countOne(state: JapaState, today: string): JapaState {
  const now = forToday(state, today);
  const count = now.count + 1;
  const firstMala = count >= BEADS && now.lastDone !== today;
  return { ...now, count, streak: firstMala ? now.streak + 1 : now.streak, lastDone: firstMala ? today : now.lastDone };
}

export function undoOne(state: JapaState, today: string): JapaState {
  const now = forToday(state, today);
  return { ...now, count: Math.max(0, now.count - 1) };
}
