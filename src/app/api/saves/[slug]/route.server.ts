import type { NextRequest } from "next/server";
import { getSave, putSave } from "@/lib/store";
import { bad, isGame, isUserId } from "@/lib/validate";

const MAX_SAVE_BYTES = 64 * 1024;

export async function GET(req: NextRequest, ctx: { params: Promise<{ slug: string }> }) {
  const { slug } = await ctx.params;
  const userId = req.nextUrl.searchParams.get("userId");
  if (!isGame(slug)) return bad("unknown game", 404);
  if (!isUserId(userId)) return bad("invalid userId");
  return Response.json({ data: await getSave(slug, userId) });
}

export async function PUT(req: NextRequest, ctx: { params: Promise<{ slug: string }> }) {
  const { slug } = await ctx.params;
  if (!isGame(slug)) return bad("unknown game", 404);
  const raw = await req.text();
  if (raw.length > MAX_SAVE_BYTES + 200) return bad("save too large", 413);
  let body: { userId?: unknown; data?: unknown };
  try {
    body = JSON.parse(raw);
  } catch {
    return bad("invalid json");
  }
  if (!isUserId(body.userId)) return bad("invalid userId");
  await putSave(slug, body.userId, body.data ?? null);
  return new Response(null, { status: 204 });
}
