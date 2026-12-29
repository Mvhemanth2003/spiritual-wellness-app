"use client";
import { useEffect, useSyncExternalStore } from "react";
import { createStore } from "./store";

export type Look = "auto" | "day" | "night";
export const look = createStore<Look>("shlokya.look", "auto");

const light = () => window.matchMedia("(prefers-color-scheme: light)");
const subscribe = (listener: () => void) => {
  const media = light();
  media.addEventListener("change", listener);
  return () => media.removeEventListener("change", listener);
};

export function useMode(): "day" | "night" {
  const chosen = look.use();
  const systemDay = useSyncExternalStore(subscribe, () => light().matches, () => false);
  return chosen === "auto" ? (systemDay ? "day" : "night") : chosen;
}

/** Keeps the page attribute that the CSS reads in step with the chosen look. */
export function ThemeSync() {
  const mode = useMode();
  useEffect(() => {
    document.documentElement.dataset.mode = mode;
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", mode === "day" ? "#eef1ef" : "#070d18");
  }, [mode]);
  return null;
}
