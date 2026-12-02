import "server-only";
import { getGame } from "@/data/games";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const isUserId = (v: unknown): v is string => typeof v === "string" && UUID.test(v);
export const isGame = (v: unknown): v is string => typeof v === "string" && !!getGame(v);

export const bad = (msg: string, status = 400) => Response.json({ error: msg }, { status });
