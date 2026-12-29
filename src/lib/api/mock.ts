import { songs } from "../../data/library";
import { shlokas } from "../../data/shlokas";
import { suggest } from "../match";
import { ApiError, type Api } from "./types";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const plain = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

export const mockApi: Api = {
  async suggest({ deity, messages }) {
    await wait(1400);
    if (!navigator.onLine) throw new ApiError("offline", "Offline");
    return suggest(deity, messages);
  },
  async shlokas({ q, category, deity, situation }) {
    const text = plain(q?.trim() ?? "");
    return shlokas.filter(
      (item) =>
        (!category || item.category === category) &&
        (!deity || item.deities.includes(deity)) &&
        (!situation || item.situations.includes(situation)) &&
        (!text || item.devanagari.includes(q!.trim()) ||
          plain([item.title, item.source, item.transliteration, item.meaning, ...item.deities, ...item.situations].join(" ")).includes(text)),
    );
  },
  async shloka(id) {
    return shlokas.find((item) => item.id === id) ?? null;
  },
  async songs(q) {
    const text = plain(q?.trim() ?? "");
    return songs.filter((song) => !text || plain([song.title, song.artist, ...song.deities, ...song.situations].join(" ")).includes(text));
  },
  async daily() {
    const now = new Date();
    const day = Math.floor((now.getTime() - now.getTimezoneOffset() * 60_000) / 86_400_000);
    return shlokas[day % shlokas.length]!;
  },
  async saveReminder() {
    await wait(300);
  },
  async deleteAccount() {
    await wait(400);
  },
};
