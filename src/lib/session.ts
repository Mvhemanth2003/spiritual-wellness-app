"use client";
import { createStore } from "./store";
import type { DeityId } from "./api/types";

// Preview sign-in. Replace signIn, signOut and getToken with Supabase Auth when the backend is ready.
export const session = createStore<{ signedIn: boolean }>("shlokya.session", { signedIn: false });
export const freeTalkUsed = createStore<boolean>("shlokya.freeTalkUsed", false);
export const chosenDeity = createStore<DeityId>("shlokya.deity", "krishna");

export const signIn = () => session.set({ signedIn: true });
export const signOut = () => session.set({ signedIn: false });
export const getToken = async (): Promise<string | null> => null;

export function clearDevice() {
  try {
    Object.keys(localStorage).filter((key) => key.startsWith("shlokya.")).forEach((key) => localStorage.removeItem(key));
  } catch {
    // Nothing is stored if storage is blocked.
  }
}
