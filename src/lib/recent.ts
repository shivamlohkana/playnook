"use client";

import { useMemo, useSyncExternalStore } from "react";

const KEY = "pn_recent";
const EVENT = "pn-recent-change";
const MAX = 12;

type Entry = { slug: string; at: number };

function parse(raw: string | null): Entry[] {
  try {
    const v = JSON.parse(raw ?? "[]");
    return Array.isArray(v) ? v.filter((e) => e && typeof e.slug === "string") : [];
  } catch {
    return [];
  }
}

/** Move a game to the front of this browser's recently played list. */
export function addRecent(slug: string) {
  const list = [{ slug, at: Date.now() }, ...parse(localStorage.getItem(KEY)).filter((e) => e.slug !== slug)].slice(0, MAX);
  localStorage.setItem(KEY, JSON.stringify(list));
  dispatchEvent(new Event(EVENT));
}

export function clearRecent() {
  localStorage.removeItem(KEY);
  dispatchEvent(new Event(EVENT));
}

function subscribe(cb: () => void) {
  addEventListener(EVENT, cb);
  addEventListener("storage", cb); // other tabs
  return () => {
    removeEventListener(EVENT, cb);
    removeEventListener("storage", cb);
  };
}

/** Recently played slugs, newest first. Empty during server render. */
export function useRecentSlugs(): string[] {
  const raw = useSyncExternalStore(
    subscribe,
    () => localStorage.getItem(KEY) ?? "[]",
    () => "[]",
  );
  // Parse the snapshot (not localStorage directly) so hydration matches the server.
  return useMemo(() => parse(raw).map((e) => e.slug), [raw]);
}
