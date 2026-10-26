import { useCallback, useSyncExternalStore } from "react";

/** Tiny localStorage-backed store with cross-component reactivity. */
const listeners = new Map<string, Set<() => void>>();
const cache = new Map<string, unknown>();
const PREFIX = "cognify:";

function read<T>(key: string, fallback: T): T {
  if (cache.has(key)) return cache.get(key) as T;
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(PREFIX + key);
    const val = raw ? (JSON.parse(raw) as T) : fallback;
    cache.set(key, val);
    return val;
  } catch {
    return fallback;
  }
}

export function writeStore<T>(key: string, value: T) {
  cache.set(key, value);
  try {
    window.localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch {
    /* quota */
  }
  listeners.get(key)?.forEach((l) => l());
}

export function readStore<T>(key: string, fallback: T): T {
  return read(key, fallback);
}

export function clearAllStore() {
  const keys = Object.keys(window.localStorage).filter((k) => k.startsWith(PREFIX));
  keys.forEach((k) => window.localStorage.removeItem(k));
  const all = [...cache.keys()];
  cache.clear();
  all.forEach((k) => listeners.get(k)?.forEach((l) => l()));
  listeners.forEach((set) => set.forEach((l) => l()));
}

export function useStore<T>(key: string, fallback: T) {
  const subscribe = useCallback(
    (cb: () => void) => {
      if (!listeners.has(key)) listeners.set(key, new Set());
      listeners.get(key)!.add(cb);
      return () => listeners.get(key)?.delete(cb);
    },
    [key],
  );
  const value = useSyncExternalStore(
    subscribe,
    () => read(key, fallback),
    () => fallback,
  );
  const set = useCallback(
    (next: T | ((prev: T) => T)) => {
      const prev = read(key, fallback);
      const v = typeof next === "function" ? (next as (p: T) => T)(prev) : next;
      writeStore(key, v);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [key],
  );
  return [value, set] as const;
}
