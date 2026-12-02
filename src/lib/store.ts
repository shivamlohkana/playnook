import "server-only";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";

/**
 * Minimal JSON-file store for the MVP. Swap this module for Postgres/KV later;
 * route handlers only use the functions exported here.
 */
type StoredEvent = { type: string; game?: string; userId: string; ts: number; data?: unknown };

type Data = {
  votes: Record<string, Record<string, 1 | -1>>; // game -> userId -> value
  saves: Record<string, Record<string, { data: unknown; updatedAt: number }>>; // game -> userId
  events: StoredEvent[];
};

const FILE = path.join(process.cwd(), "data", "store.json");
const MAX_EVENTS = 50_000;

let cache: Data | null = null;
let chain: Promise<unknown> = Promise.resolve();

async function load(): Promise<Data> {
  if (cache) return cache;
  try {
    cache = JSON.parse(await readFile(FILE, "utf8")) as Data;
  } catch {
    cache = { votes: {}, saves: {}, events: [] };
  }
  return cache;
}

async function persist(data: Data) {
  await mkdir(path.dirname(FILE), { recursive: true });
  const tmp = `${FILE}.tmp`;
  await writeFile(tmp, JSON.stringify(data));
  await rename(tmp, FILE);
}

/** Serialise writes so concurrent requests don't clobber each other. */
function mutate<T>(fn: (d: Data) => T): Promise<T> {
  const run = chain.then(async () => {
    const d = await load();
    const result = fn(d);
    await persist(d);
    return result;
  });
  chain = run.catch(() => {});
  return run;
}

export async function getVotes(game: string, userId?: string) {
  const d = await load();
  const byUser = d.votes[game] ?? {};
  let up = 0;
  let down = 0;
  for (const v of Object.values(byUser)) {
    if (v === 1) up++;
    else down++;
  }
  return { up, down, mine: (userId && byUser[userId]) || 0 };
}

export async function setVote(game: string, userId: string, value: 0 | 1 | -1) {
  await mutate((d) => {
    const byUser = (d.votes[game] ??= {});
    if (value === 0) delete byUser[userId];
    else byUser[userId] = value;
  });
  return getVotes(game, userId);
}

export async function getSave(game: string, userId: string) {
  const d = await load();
  return d.saves[game]?.[userId]?.data ?? null;
}

export async function putSave(game: string, userId: string, data: unknown) {
  await mutate((d) => {
    (d.saves[game] ??= {})[userId] = { data, updatedAt: Date.now() };
  });
}

export async function addEvents(events: StoredEvent[]) {
  await mutate((d) => {
    d.events.push(...events);
    if (d.events.length > MAX_EVENTS) d.events.splice(0, d.events.length - MAX_EVENTS);
  });
}

/** Rough "playing now": distinct users with a game event in the last 5 minutes. */
export async function playingNow(games: string[]) {
  const d = await load();
  const since = Date.now() - 5 * 60_000;
  const out: Record<string, number> = Object.fromEntries(games.map((g) => [g, 0]));
  const seen = new Set<string>();
  for (let i = d.events.length - 1; i >= 0; i--) {
    const e = d.events[i];
    if (e.ts < since) break;
    if (e.game && e.game in out && !seen.has(e.game + e.userId)) {
      seen.add(e.game + e.userId);
      out[e.game]++;
    }
  }
  return out;
}
