"use client";

import { GameTile } from "@/components/GameTile";
import { getGame, type Game } from "@/data/games";
import { clearRecent, useRecentSlugs } from "@/lib/recent";

type Props = {
  /** Hide this game (e.g. the one currently open). */
  exclude?: string;
  limit?: number;
  /** "row" for the home page, "grid" for the narrow game-page sidebar. */
  variant?: "row" | "grid";
};

export function RecentlyPlayed({ exclude, limit = 8, variant = "row" }: Props) {
  const slugs = useRecentSlugs();
  const list = slugs
    .filter((s) => s !== exclude)
    .map(getGame)
    .filter((g): g is Game => !!g)
    .slice(0, limit);

  if (!list.length) return null;

  return (
    <section aria-label="Recently played">
      <div className="mb-3 flex items-baseline justify-between">
        <h2 className="text-xl font-black">🕘 Recently played</h2>
        {variant === "row" && (
          <button onClick={clearRecent} className="text-sm font-bold text-slate-500 hover:text-slate-800">
            Clear
          </button>
        )}
      </div>
      <div
        className={
          variant === "row"
            ? "grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8"
            : "grid grid-cols-3 gap-3 sm:grid-cols-6 xl:grid-cols-2"
        }
      >
        {list.map((g) => (
          <GameTile key={g.slug} game={g} />
        ))}
      </div>
    </section>
  );
}
