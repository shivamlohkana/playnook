import { NextResponse, type NextRequest } from "next/server";
import { categories, games } from "@/data/games";

const GAME_SLUGS = new Set(games.map((g) => g.slug));
const CATEGORY_SLUGS = new Set(categories.map((c) => c.slug));

/**
 * With Cache Components, unknown dynamic params can't be rejected with
 * `dynamicParams = false`, and a notFound() inside the streamed page arrives
 * after a 200 status. Reject unknown slugs here so they get a real 404.
 */
export function proxy(req: NextRequest) {
  const [, section, slug] = req.nextUrl.pathname.split("/");
  const known = section === "g" ? GAME_SLUGS.has(slug) : CATEGORY_SLUGS.has(slug);
  if (known) return NextResponse.next();
  // Rewriting to an unmatched path renders the app's not-found page with status 404.
  return NextResponse.rewrite(new URL("/__not-found", req.url));
}

export const config = {
  matcher: ["/g/:slug", "/c/:slug"],
};
