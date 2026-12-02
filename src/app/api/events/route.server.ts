import { addEvents } from "@/lib/store";
import { bad, isGame, isUserId } from "@/lib/validate";

const MAX_BATCH = 50;

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  if (!body || !isUserId(body.userId) || !Array.isArray(body.events)) return bad("invalid body");

  const events = (body.events as unknown[]).slice(0, MAX_BATCH).flatMap((e) => {
    if (!e || typeof e !== "object") return [];
    const { type, game, ts, data } = e as Record<string, unknown>;
    if (typeof type !== "string" || type.length > 60) return [];
    return [{
      type,
      game: isGame(game) ? game : undefined,
      userId: body.userId as string,
      ts: typeof ts === "number" ? ts : Date.now(),
      data: JSON.stringify(data ?? null).length <= 2000 ? data : undefined,
    }];
  });

  await addEvents(events);
  return new Response(null, { status: 204 });
}
