import assert from "node:assert/strict";
import { test } from "node:test";
import { BEADS, countOne, forToday, type JapaState } from "../src/lib/japa.ts";

const mala = (state: JapaState, day: string) => {
  for (let i = 0; i < BEADS; i++) state = countOne(state, day);
  return state;
};
const empty: JapaState = { date: "", count: 0, streak: 0, lastDone: "" };

test("one full mala a day builds a streak, across a month end", () => {
  let state = mala(empty, "2026-12-31");
  assert.equal(state.streak, 1);
  state = mala(state, "2026-12-31");
  assert.equal(state.streak, 1, "a second mala on the same day does not count twice");
  state = mala(state, "2027-01-01");
  assert.equal(state.streak, 2);
  assert.equal(state.count, BEADS);
});

test("a missed day ends the streak and a new day clears the count", () => {
  const state = mala(empty, "2026-12-10");
  assert.equal(forToday(state, "2026-12-11").streak, 1);
  assert.equal(forToday(state, "2026-12-11").count, 0);
  assert.equal(forToday(state, "2026-12-12").streak, 0);
});
