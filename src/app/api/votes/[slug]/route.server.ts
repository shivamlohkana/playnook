import type { NextRequest } from "next/server";
import { getVotes, setVote } from "@/lib/store";
import { bad, isGame, isUserId } from "@/lib/validate";

export async function GET(req: NextRequest, ctx: { params: Promise<{ slug: string }> }) {
  const { slug } = await ctx.params;
  if (!isGame(slug)) return bad("unknown game", 404);
  const userId = req.nextUrl.searchParams.get("userId") ?? undefined;
  return Response.json(await getVotes(slug, isUserId(userId) ? userId : undefined));
}

export async function POST(req: NextRequest, ctx: { params: Promise<{ slug: string }> }) {
  const { slug } = await ctx.params;
  if (!isGame(slug)) return bad("unknown game", 404);
  const body = await req.json().catch(() => null);
  if (!body || !isUserId(body.userId) || ![0, 1, -1].includes(body.value)) return bad("invalid body");
  return Response.json(await setVote(slug, body.userId, body.value));
}
