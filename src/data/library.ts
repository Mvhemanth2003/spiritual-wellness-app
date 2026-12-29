import type { Category, DeityId, Product, Situation, Song } from "../lib/api/types.ts";

export const situationNames: Record<Situation, string> = {
  worry: "Worry", fear: "Fear", grief: "Grief", anger: "Anger", confidence: "Low confidence", loneliness: "Loneliness",
  guilt: "Guilt", money: "Money", conflict: "Conflict", illness: "Illness", beginning: "New beginnings",
  restless: "Restless mind", gratitude: "Gratitude",
};

export const categoryNames: Record<Category, string> = {
  gita: "Bhagavad Gita", stotra: "Stotras", veda: "Vedas and Upanishads", everyday: "Everyday",
};

const listen = (query: string): Song["media"] => ({
  kind: "link",
  url: `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`,
});

export const songs: Song[] = [
  { id: "achyutam", title: "Achyutam Keshavam", artist: "Traditional bhajan", deities: ["krishna", "rama"], situations: ["worry", "loneliness", "restless", "grief"], media: listen("Achyutam Keshavam bhajan") },
  { id: "hare-krishna", title: "Hare Krishna kirtan", artist: "Traditional kirtan", deities: ["krishna", "rama"], situations: ["restless", "gratitude", "anger"], media: listen("Hare Krishna kirtan") },
  { id: "vaishnava-jana", title: "Vaishnava Jana To", artist: "Narsinh Mehta", deities: ["krishna"], situations: ["guilt", "conflict", "anger"], media: listen("Vaishnava Jana To bhajan") },
  { id: "raghupati", title: "Raghupati Raghava Raja Ram", artist: "Traditional bhajan", deities: ["rama"], situations: ["conflict", "gratitude", "loneliness"], media: listen("Raghupati Raghava Raja Ram bhajan") },
  { id: "ram-chandra", title: "Shri Ramachandra Kripalu", artist: "Tulsidas", deities: ["rama", "hanuman"], situations: ["fear", "grief", "worry", "restless", "illness"], media: listen("Shri Ramachandra Kripalu Bhajman") },
  { id: "nirvana-shatakam", title: "Nirvana Shatakam", artist: "Adi Shankaracharya", deities: ["shiva"], situations: ["anger", "restless", "confidence", "worry", "grief"], media: listen("Nirvana Shatakam chant") },
  { id: "om-namah-shivaya", title: "Om Namah Shivaya", artist: "Traditional chant", deities: ["shiva"], situations: ["restless", "fear", "illness", "loneliness", "guilt"], media: listen("Om Namah Shivaya chant") },
  { id: "aigiri", title: "Aigiri Nandini", artist: "Mahishasura Mardini Stotram", deities: ["durga"], situations: ["confidence", "fear", "anger", "beginning"], media: listen("Aigiri Nandini Mahishasura Mardini Stotram") },
  { id: "bhagyada", title: "Bhagyada Lakshmi Baramma", artist: "Purandara Dasa", deities: ["lakshmi"], situations: ["money", "gratitude", "beginning"], media: listen("Bhagyada Lakshmi Baramma") },
  { id: "ya-kundendu", title: "Ya Kundendu", artist: "Saraswati Vandana", deities: ["saraswati"], situations: ["worry", "beginning", "confidence", "restless"], media: listen("Ya Kundendu Saraswati Vandana") },
  { id: "vatapi", title: "Vatapi Ganapatim", artist: "Muthuswami Dikshitar", deities: ["ganesha"], situations: ["beginning", "gratitude", "money"], media: listen("Vatapi Ganapatim") },
  { id: "sukhkarta", title: "Sukhkarta Dukhharta", artist: "Samarth Ramdas", deities: ["ganesha"], situations: ["grief", "worry", "confidence", "loneliness"], media: listen("Sukhkarta Dukhharta aarti") },
  { id: "chalisa", title: "Hanuman Chalisa", artist: "Tulsidas", deities: ["hanuman"], situations: ["fear", "worry", "confidence", "illness", "loneliness", "restless"], media: listen("Hanuman Chalisa") },
];

type CatalogProduct = Product & { deities: DeityId[] };
const product = (id: string, name: string, description: string, deities: DeityId[]): CatalogProduct => ({
  id, name, description, deities, action: { kind: "none" },
});
export const products: CatalogProduct[] = [
  product("tulsi-mala", "Tulsi mala", "108 beads, for chanting", ["krishna", "rama"]),
  product("rudraksha-mala", "Rudraksha mala", "108 beads, for chanting", ["shiva", "hanuman"]),
  product("brass-diya", "Brass diya", "For your evening lamp", ["durga", "lakshmi", "ganesha"]),
  product("study-lamp", "Small brass lamp", "To light before you study", ["saraswati"]),
];

type Rgb = [number, number, number];
export type Palette = { Z: Rgb; H: Rgb; G: Rgb; L: Rgb };
export type Deity = {
  id: DeityId;
  name: string;
  /** Spoken by the guide, never by the deity. */
  greeting: string;
  mantra: { sanskrit: string; english: string };
  night: Palette;
  day: Palette;
  /** Mountain height, mountain frequency, snow. */
  land: [number, number, number];
};

export const deities: Deity[] = [
  { id: "krishna", name: "Krishna", greeting: "The river is quiet. What is on your mind?", mantra: { sanskrit: "ॐ नमो भगवते वासुदेवाय", english: "Om Namo Bhagavate Vasudevaya" },
    night: { Z: [0.01, 0.04, 0.075], H: [0.2, 0.36, 0.4], G: [1, 0.8, 0.48], L: [0.012, 0.045, 0.06] }, day: { Z: [0.56, 0.73, 0.76], H: [0.99, 0.88, 0.7], G: [1, 0.82, 0.5], L: [0.32, 0.5, 0.48] }, land: [0.15, 3.4, 0] },
  { id: "rama", name: "Rama", greeting: "The forest is still. What has happened?", mantra: { sanskrit: "श्री राम जय राम जय जय राम", english: "Shri Ram Jai Ram Jai Jai Ram" },
    night: { Z: [0.015, 0.05, 0.05], H: [0.36, 0.38, 0.24], G: [1, 0.86, 0.54], L: [0.02, 0.06, 0.045] }, day: { Z: [0.6, 0.74, 0.66], H: [0.98, 0.93, 0.74], G: [1, 0.88, 0.58], L: [0.36, 0.5, 0.4] }, land: [0.21, 2.6, 0] },
  { id: "shiva", name: "Shiva", greeting: "The lake is still. What is troubling you?", mantra: { sanskrit: "ॐ नमः शिवाय", english: "Om Namah Shivaya" },
    night: { Z: [0.018, 0.035, 0.085], H: [0.3, 0.38, 0.52], G: [0.78, 0.86, 1], L: [0.045, 0.075, 0.14] }, day: { Z: [0.5, 0.65, 0.78], H: [0.95, 0.9, 0.84], G: [1, 0.93, 0.8], L: [0.44, 0.54, 0.64] }, land: [0.5, 2.3, 1] },
  { id: "durga", name: "Durga", greeting: "The hills are quiet. What are you facing?", mantra: { sanskrit: "ॐ दुं दुर्गायै नमः", english: "Om Dum Durgayai Namah" },
    night: { Z: [0.06, 0.012, 0.035], H: [0.52, 0.18, 0.14], G: [1, 0.68, 0.4], L: [0.085, 0.02, 0.035] }, day: { Z: [0.82, 0.64, 0.64], H: [1, 0.86, 0.72], G: [1, 0.78, 0.52], L: [0.62, 0.42, 0.42] }, land: [0.4, 2, 0] },
  { id: "lakshmi", name: "Lakshmi", greeting: "The water is calm here. What are you carrying?", mantra: { sanskrit: "ॐ श्रीं महालक्ष्म्यै नमः", english: "Om Shreem Mahalakshmyai Namah" },
    night: { Z: [0.06, 0.016, 0.065], H: [0.52, 0.27, 0.31], G: [1, 0.8, 0.58], L: [0.085, 0.028, 0.065] }, day: { Z: [0.82, 0.68, 0.76], H: [1, 0.88, 0.8], G: [1, 0.84, 0.62], L: [0.64, 0.48, 0.54] }, land: [0.12, 1.7, 0] },
  { id: "saraswati", name: "Saraswati", greeting: "It is quiet here. What would you like to understand?", mantra: { sanskrit: "ॐ ऐं सरस्वत्यै नमः", english: "Om Aim Saraswatyai Namah" },
    night: { Z: [0.035, 0.04, 0.1], H: [0.4, 0.4, 0.56], G: [0.97, 0.93, 1], L: [0.055, 0.065, 0.13] }, day: { Z: [0.7, 0.73, 0.85], H: [0.97, 0.94, 0.95], G: [1, 0.96, 0.9], L: [0.52, 0.56, 0.68] }, land: [0.18, 2.1, 0.3] },
  { id: "ganesha", name: "Ganesha", greeting: "The lamp is lit. What stands in your way?", mantra: { sanskrit: "ॐ गं गणपतये नमः", english: "Om Gam Ganapataye Namah" },
    night: { Z: [0.055, 0.024, 0.018], H: [0.5, 0.28, 0.13], G: [1, 0.76, 0.4], L: [0.075, 0.035, 0.02] }, day: { Z: [0.86, 0.74, 0.58], H: [1, 0.91, 0.74], G: [1, 0.82, 0.48], L: [0.62, 0.48, 0.34] }, land: [0.28, 1.5, 0] },
  { id: "hanuman", name: "Hanuman", greeting: "The night is almost over. What are you afraid of?", mantra: { sanskrit: "ॐ हं हनुमते नमः", english: "Om Ham Hanumate Namah" },
    night: { Z: [0.035, 0.028, 0.07], H: [0.54, 0.25, 0.15], G: [1, 0.64, 0.36], L: [0.055, 0.032, 0.05] }, day: { Z: [0.72, 0.72, 0.8], H: [1, 0.86, 0.7], G: [1, 0.74, 0.46], L: [0.56, 0.46, 0.48] }, land: [0.42, 2.7, 0.2] },
];

/** Artwork made by scripts/art. The figure stands in a 400 by 440 stage with 30 units of room around it. */
export const artUrl = (id: DeityId, mode: "day" | "night") => `/art/${id}-${mode}.webp`;
export const faceUrl = (id: DeityId) => `/art/${id}-face.webp`;
/** The deity's own sky, for places where the full scene would be too much. */
export const skyOf = (id: DeityId, mode: "day" | "night") => {
  const { Z, H } = deityById(id)[mode], rgb = (c: Rgb) => `rgb(${c.map((x) => Math.round(x * 255)).join(" ")})`;
  return `linear-gradient(${rgb(Z)}, ${rgb(H)})`;
};

export const deityById = (id: DeityId): Deity => deities.find((deity) => deity.id === id) ?? deities[0]!;
