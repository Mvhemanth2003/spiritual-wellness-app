"use client";
import { useSyncExternalStore } from "react";

/** A small value kept on this device and shared by every component that reads it. */
export function createStore<T>(key: string, initial: T) {
  let value = initial;
  let loaded = false;
  const listeners = new Set<() => void>();

  const get = () => {
    if (!loaded && typeof window !== "undefined") {
      loaded = true;
      try {
        const raw = localStorage.getItem(key);
        if (raw !== null) value = JSON.parse(raw) as T;
      } catch {
        // Storage can be blocked or hold bad data. The initial value still works.
      }
    }
    return value;
  };
  const set = (next: T) => {
    loaded = true;
    value = next;
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {
      // Private mode: keep the value for this visit only.
    }
    listeners.forEach((listener) => listener());
  };
  const subscribe = (listener: () => void) => {
    listeners.add(listener);
    return () => void listeners.delete(listener);
  };
  return { get, set, use: () => useSyncExternalStore(subscribe, get, () => initial) };
}
