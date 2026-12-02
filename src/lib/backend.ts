"use client";

/**
 * Client data layer. With a server (`npm run dev` / `npm start`) it calls the
 * /api routes. In the static GitHub Pages build there is no server, so it keeps
 * votes and saves in this browser's localStorage and drops analytics.
 */
export const STATIC = process.env.NEXT_PUBLIC_STATIC_EXPORT === "1";
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export type Votes = { up: number; down: number; mine: 0 | 1 | -1 };

const lsGet = <T>(key: string, fallback: T): T => {
  try {
    const v = localStorage.getItem(key);
    return v === null ? fallback : (JSON.parse(v) as T);
  } catch {
    return fallback;
  }
};
const lsSet = (key: string, value: unknown) => localStorage.setItem(key, JSON.stringify(value));

function localVotes(slug: string): Votes {
  const mine = lsGet<0 | 1 | -1>(`pn_vote:${slug}`, 0);
  return { up: mine === 1 ? 1 : 0, down: mine === -1 ? 1 : 0, mine };
}

export async function fetchVotes(slug: string, userId: string): Promise<Votes> {
  if (STATIC) return localVotes(slug);
  const r = await fetch(`/api/votes/${slug}?userId=${encodeURIComponent(userId)}`);
  return r.json();
}

export async function sendVote(slug: string, userId: string, value: 0 | 1 | -1): Promise<Votes | null> {
  if (STATIC) {
    lsSet(`pn_vote:${slug}`, value);
    return localVotes(slug);
  }
  const r = await fetch(`/api/votes/${slug}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ userId, value }),
  });
  return r.ok ? r.json() : null;
}

const MAX_SAVE_CHARS = 64 * 1024;

export async function loadSave(slug: string, userId: string): Promise<unknown> {
  if (STATIC) return lsGet(`pn_save:${slug}`, null);
  const r = await fetch(`/api/saves/${slug}?userId=${encodeURIComponent(userId)}`);
  return r.ok ? (await r.json()).data : null;
}

export async function storeSave(slug: string, userId: string, data: unknown): Promise<boolean> {
  if (STATIC) {
    const raw = JSON.stringify(data ?? null);
    if (raw.length > MAX_SAVE_CHARS) return false;
    localStorage.setItem(`pn_save:${slug}`, raw);
    return true;
  }
  const r = await fetch(`/api/saves/${slug}`, {
    method: "PUT",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ userId, data }),
  });
  return r.ok;
}

/** Analytics delivery; a no-op on the static site (no server to receive it). */
export function sendEvents(body: string, useBeacon: boolean) {
  if (STATIC) return;
  if (useBeacon && navigator.sendBeacon) {
    navigator.sendBeacon("/api/events", new Blob([body], { type: "application/json" }));
  } else {
    fetch("/api/events", { method: "POST", body, headers: { "content-type": "application/json" }, keepalive: true }).catch(() => {});
  }
}
