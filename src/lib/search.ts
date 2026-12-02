import { categories, games, type Game } from "@/data/games";

const norm = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[^\p{L}\p{N} ]/gu, " ");

/**
 * Rank games for a query. Every word must match somewhere; title matches
 * (especially at the start) rank above category and description matches.
 */
export function searchGames(query: string, limit = 50): Game[] {
  const words = norm(query).split(/\s+/).filter(Boolean);
  if (!words.length) return [];

  const scored: { g: Game; score: number }[] = [];
  for (const g of games) {
    const title = norm(g.title);
    const cats = norm(
      g.categories.map((c) => categories.find((x) => x.slug === c)?.name ?? c).join(" "),
    );
    const desc = norm(`${g.description} ${g.developer}`);
    let score = 0;
    let all = true;
    for (const w of words) {
      if (title.startsWith(w) || title.includes(` ${w}`)) score += 10;
      else if (title.includes(w)) score += 6;
      else if (cats.includes(w)) score += 4;
      else if (desc.includes(w)) score += 1;
      else {
        all = false;
        break;
      }
    }
    if (all) scored.push({ g, score });
  }
  return scored
    .sort((a, b) => b.score - a.score || a.g.title.localeCompare(b.g.title))
    .slice(0, limit)
    .map((x) => x.g);
}
