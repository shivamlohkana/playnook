"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { GameTile } from "@/components/GameTile";
import { categories } from "@/data/games";
import { searchGames } from "@/lib/search";

/** Reads ?q= in the browser, so the page also works as a static export. */
export function SearchResults() {
  const q = (useSearchParams().get("q") ?? "").slice(0, 100).trim();
  const results = q ? searchGames(q) : [];

  return (
    <div className="flex flex-col gap-6">
      <form action="" className="flex gap-2 rounded-2xl bg-white p-3 shadow-sm" role="search">
        <input
          key={q}
          name="q"
          defaultValue={q}
          placeholder="Search games"
          aria-label="Search games"
          className="min-w-0 flex-1 rounded-xl bg-slate-100 px-4 py-3 text-lg font-bold outline-none focus:ring-2 focus:ring-indigo-400"
        />
        <button className="rounded-xl bg-indigo-600 px-5 font-black text-white hover:bg-indigo-700">Search</button>
      </form>

      {q && (
        <h1 className="text-xl font-black">
          {results.length
            ? `${results.length} result${results.length === 1 ? "" : "s"} for “${q}”`
            : `No games found for “${q}”`}
        </h1>
      )}

      {results.length > 0 && (
        <section className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8">
          {results.map((g) => (
            <GameTile key={g.slug} game={g} />
          ))}
        </section>
      )}

      {!results.length && (
        <section>
          <h2 className="mb-3 font-black">Try a category</h2>
          <div className="flex flex-wrap gap-2">
            {categories.map((c) => (
              <Link key={c.slug} href={`/c/${c.slug}`} className="rounded-full bg-white px-4 py-2 font-bold shadow-sm hover:bg-indigo-50">
                {c.emoji} {c.name}
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
