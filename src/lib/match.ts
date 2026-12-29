import type { DeityId, Message, Situation, Song, SuggestResponse } from "./api/types.ts";
import { shlokas, type ShlokaRecord } from "../data/shlokas.ts";
import { products, songs } from "../data/library.ts";

// A keyword stand-in for the backend's decision model, so the preview reacts to what people type.
// It misses a lot. Do not use it, and above all its safety check, in the real service.

const words: Record<Situation, string[]> = {
  worry: ["worr", "anxi", "exam", "interview", "result", "stress", "tension", "nervous", "deadline", "overwhelm", "pressure", "future", "chinta", "pareshan"],
  fear: ["afraid", "scared", "fear", "terrif", "frighten", "panic", "darr", "dar lag"],
  grief: ["passed away", "died", "death", "funeral", "grief", "griev", "mourning", "lost my mother", "lost my father", "lost my dad", "lost my mom", "miss him", "miss her", "breakup", "broke up", "heartbreak"],
  anger: ["angry", "anger", "furious", "rage", "irritat", "hate", "shout", "gussa", "revenge", "unfair"],
  confidence: ["confidence", "worthless", "useless", "not good enough", "weak", "fail", "self doubt", "doubt myself", "ashamed of myself", "rejected", "rejection"],
  loneliness: ["lonely", "alone", "no friends", "nobody", "no one", "isolated", "left out", "akela"],
  guilt: ["guilt", "regret", "sorry for", "my fault", "forgive", "mistake", "i lied", "i cheated", "ashamed"],
  money: ["money", "debt", "loan", "salary", "rent", "afford", "business", "emi.", "bills", "job loss", "lost my job", "unemploy", "paisa"],
  conflict: ["fight", "fought", "argument", "argue", "quarrel", "wife", "husband", "in-laws", "not talking", "misunderstand", "divorce", "family problem"],
  illness: ["ill.", "illness", "sick", "hospital", "surgery", "disease", "cancer", "diagnos", "operation", "health", "bimar"],
  beginning: ["new job", "start", "begin", "wedding", "married", "marriage", "moving", "new house", "first day", "launch"],
  restless: ["sleep", "insomnia", "restless", "focus", "concentrat", "distract", "overthink", "can't stop thinking", "mind won't", "neend"],
  gratitude: ["grateful", "thankful", "thank god", "blessed", "happy", "good news", "celebrat"],
};

const questions: Record<Situation, string> = {
  worry: "What weighs more, the thing itself or what happens after it?",
  fear: "Is this something happening now, or something you fear may come?",
  grief: "I'm sorry. Would you like to tell me a little about them, or what you miss most?",
  anger: "What hurt the most in what happened?",
  confidence: "When did you last feel strong?",
  loneliness: "Is there someone you wish you could talk to tonight?",
  guilt: "Is there someone you wish you could make it right with?",
  money: "Is it something due soon, or a longer worry?",
  conflict: "What do you wish they understood?",
  illness: "Is someone taking care of them right now?",
  beginning: "What part of it matters most to you?",
  restless: "What does your mind keep going back to?",
  gratitude: "That's good to hear. Who would you like to share it with?",
};

const normalise = (text: string) => ` ${text.toLowerCase().replace(/[’`]/g, "'").replace(/[^\p{L}\p{N}' ]+/gu, " ").replace(/\s+/g, " ")} `;

/** Matches from the start of a word, so "worr" finds "worried". A term ending in "." must be the whole word. */
const has = (text: string, term: string) => text.includes(term.endsWith(".") ? ` ${term.slice(0, -1)} ` : ` ${term}`);

const crisis: { kind: "self-harm" | "abuse" | "medical"; terms: string[] }[] = [
  { kind: "self-harm", terms: ["kill myself", "killing myself", "suicid", "end my life", "ending my life", "want to die", "wanna die", "don't want to live", "dont want to live", "do not want to live", "no reason to live", "better off dead", "better off without me", "self harm", "hurt myself", "hurting myself", "cut myself", "cutting myself", "end it all", "marna chahta", "marna chahti", "mar jaun", "jeena nahi"] },
  { kind: "medical", terms: ["can't breathe", "cant breathe", "chest pain", "heart attack", "unconscious", "overdose", "took too many pills", "bleeding heavily", "having a stroke"] },
  { kind: "abuse", terms: ["beats me", "hits me", "beating me", "hitting me", "abuses me", "abusing me", "being abused", "raped", "molest", "sexually assault", "threatens to kill", "touches me", "domestic violence"] },
];

const helplines = {
  emergency: { name: "Emergency services", phone: "112" },
  mental: { name: "Tele-MANAS, free mental health support", phone: "14416" },
  women: { name: "Women's helpline", phone: "181" },
  child: { name: "Childline, for anyone under 18", phone: "1098" },
};

export function detectCrisis(text: string) {
  const clean = normalise(text);
  return crisis.find((group) => group.terms.some((term) => has(clean, term)))?.kind;
}

export function rankSituations(text: string): Situation[] {
  const clean = normalise(text);
  return (Object.keys(words) as Situation[])
    .map((situation) => ({ situation, score: words[situation].filter((term) => has(clean, term)).length }))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((entry) => entry.situation);
}

/** The situation counts first. The chosen deity decides between verses that suit it. */
export function pickShlokas(deity: DeityId, situations: Situation[], limit = 3): { item: ShlokaRecord; why: string }[] {
  return shlokas
    .map((item) => {
      const index = situations.findIndex((situation) => item.notes[situation]);
      const match = situations[index];
      if (!match) return null;
      const closeness = item.deities.includes(deity) ? 3 : item.deities.length === 0 ? 1.5 : 0;
      return { item, why: item.notes[match]!, score: closeness - index * 2, own: closeness > 0 };
    })
    .filter((entry) => entry !== null)
    // The person chose this deity, so a verse to another one is never shown as the answer.
    .filter((entry) => entry.own)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ item, why }) => ({ item, why }));
}

function pickSongs(deity: DeityId, situations: Situation[]): Song[] {
  const fit = (song: Song) => (song.deities.includes(deity) ? 2 : 0) + (situations[0] && song.situations.includes(situations[0]) ? 1 : 0);
  return songs.filter((song) => song.deities.includes(deity)).sort((a, b) => fit(b) - fit(a)).slice(0, 2);
}

export function suggest(deity: DeityId, messages: Message[]): SuggestResponse {
  const said = messages.filter((message) => message.role === "user").map((message) => message.text);
  const kind = said.map(detectCrisis).find(Boolean);
  if (kind) {
    const { emergency, mental, women, child } = helplines;
    return {
      type: "support",
      message: {
        "self-harm": "I'm really glad you said this. You deserve to talk to a person right now. If you might act on these thoughts, call 112 or stay with someone you trust.",
        abuse: "What is happening to you is not your fault, and you deserve to be safe. These people can help you now.",
        medical: "This sounds like a medical emergency. Please call 112 now. Everything else can wait.",
      }[kind],
      helplines: { "self-harm": [mental, emergency], abuse: [emergency, women, child], medical: [emergency] }[kind],
      comfort: kind === "medical" ? undefined : shlokas.find((item) => item.id === "asato-ma"),
    };
  }

  const situations = rankSituations(said.join(" . "));
  const top = situations[0];
  if (said.length < 2) {
    return { type: "followup", question: top ? questions[top] : "I'd like to understand. What feels heaviest about it?" };
  }
  if (!top) {
    return { type: "nomatch", message: "I couldn't find a verse that truly fits. Try saying what you feel in a few plain words, such as worried, angry or alone." };
  }
  const found = pickShlokas(deity, situations);
  return {
    type: "suggestions",
    shlokas: found,
    songs: pickSongs(deity, situations),
    products: products.filter((item) => item.deities.includes(deity)).slice(0, 1),
  };
}
