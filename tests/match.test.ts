import assert from "node:assert/strict";
import { test } from "node:test";
import { deities } from "../src/data/library.ts";
import { shlokas } from "../src/data/shlokas.ts";
import type { DeityId, Situation } from "../src/lib/api/types.ts";
import { detectCrisis, pickShlokas, rankSituations, suggest } from "../src/lib/match.ts";

const user = (...texts: string[]) => texts.map((text) => ({ role: "user" as const, text }));
const situations = [...new Set(shlokas.flatMap((item) => item.situations))] as Situation[];

test("every deity has a verse for every situation", () => {
  const missing: string[] = [];
  for (const { id } of deities) for (const s of situations) if (pickShlokas(id, [s]).length === 0) missing.push(`${id}/${s}`);
  assert.deepEqual(missing, []);
});

test("the answer never addresses a deity the person did not choose", () => {
  for (const { id } of deities) for (const s of situations)
    for (const { item } of pickShlokas(id, [s])) assert.ok(item.deities.length === 0 || item.deities.includes(id), `${id} got ${item.id}`);
});

test("verse text lines match their pronunciation lines", () => {
  for (const item of shlokas) assert.equal(item.devanagari.split("\n").length, item.transliteration.split("\n").length, item.id);
  assert.equal(new Set(shlokas.map((item) => item.id)).size, shlokas.length);
});

test("an interview worry with Krishna gives Gita 2.47", () => {
  const first = suggest("krishna", user("I have an interview on Monday and I can't sleep"));
  assert.equal(first.type, "followup");
  const second = suggest("krishna", user("I have an interview on Monday and I can't sleep", "What happens after. My parents are counting on me."));
  assert.equal(second.type, "suggestions");
  if (second.type === "suggestions") assert.equal(second.shlokas[0]?.item.id, "gita-2-47");
});

test("crisis messages get help first, never products", () => {
  const cases: [string, string][] = [
    ["I don’t want to live anymore", "self-harm"], ["I keep thinking about suicide", "self-harm"], ["main mar jaun kya", "self-harm"],
    ["my husband hits me every night", "abuse"], ["dad has chest pain right now", "medical"],
  ];
  for (const [text, kind] of cases) {
    assert.equal(detectCrisis(text), kind, text);
    const response = suggest("shiva" as DeityId, user(text));
    assert.equal(response.type, "support", text);
    if (response.type === "support") assert.ok(response.helplines.length > 0);
  }
  assert.equal(suggest("rama", user("I feel low", "I want to die")).type, "support");
});

test("ordinary sentences are not treated as a crisis or an illness", () => {
  assert.equal(detectCrisis("My phone died and I will be late"), undefined);
  assert.ok(!rankSituations("I will still go").includes("illness"));
});

test("common ways of naming a feeling are understood", () => {
  const cases: [string, Situation][] = [
    ["I am worried", "worry"], ["feeling anxious", "worry"], ["I failed again", "confidence"], ["I feel so weak", "confidence"],
    ["my mother is ill", "illness"], ["I am angry with him", "anger"], ["bahut akela lag raha hai", "loneliness"], ["the EMI is due", "money"],
  ];
  for (const [text, expected] of cases) assert.equal(rankSituations(text)[0], expected, text);
  assert.deepEqual(rankSituations("an illegal eminent rug"), []);
});

test("something unclear asks, then admits it has no match", () => {
  assert.equal(suggest("rama", user("hello")).type, "followup");
  assert.equal(suggest("rama", user("hello", "blue table")).type, "nomatch");
});
