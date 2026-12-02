"use client";

import { sendEvents } from "@/lib/backend";

/** Anonymous player id, kept in the portal's own storage (games can't see it). */
export function getUserId(): string {
  const KEY = "pn_uid";
  let id = localStorage.getItem(KEY);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(KEY, id);
  }
  return id;
}

type AnalyticsEvent = { type: string; game?: string; ts: number; data?: unknown };

const queue: AnalyticsEvent[] = [];
let timer: ReturnType<typeof setTimeout> | null = null;
let hooked = false;

function flush(useBeacon = false) {
  if (!queue.length) return;
  sendEvents(JSON.stringify({ userId: getUserId(), events: queue.splice(0) }), useBeacon);
}

/** Batched analytics: sends every 3 s, and with sendBeacon when the page is hidden. */
export function track(type: string, game?: string, data?: unknown) {
  queue.push({ type, game, ts: Date.now(), data });
  if (!hooked) {
    hooked = true;
    addEventListener("visibilitychange", () => document.visibilityState === "hidden" && flush(true));
  }
  if (!timer) timer = setTimeout(() => { timer = null; flush(); }, 3000);
}
