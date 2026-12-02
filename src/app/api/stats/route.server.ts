import type { NextRequest } from "next/server";
import { playingNow } from "@/lib/store";
import { isGame } from "@/lib/validate";

/** GET /api/stats?games=a,b,c → { "a": 3, "b": 0, ... } players in the last 5 minutes. */
export async function GET(req: NextRequest) {
  const list = (req.nextUrl.searchParams.get("games") ?? "").split(",").filter(isGame).slice(0, 100);
  return Response.json(await playingNow(list));
}
