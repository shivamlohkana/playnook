import Link from "next/link";
import { GameTile } from "@/components/GameTile";
import { RecentlyPlayed } from "@/components/RecentlyPlayed";
import { categories, games } from "@/data/games";

export default function Home() {
  const featured = games.find((g) => g.featured) ?? games[0];
  const rest = games.filter((g) => g !== featured);

  return (
    <div className="flex flex-col gap-8">
      <section
        className="grid auto-rows-fr grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8"
        aria-label="Games"
      >
        <GameTile game={featured} big />
        {rest.map((g) => (
          <GameTile key={g.slug} game={g} />
        ))}
      </section>

      <RecentlyPlayed />

      <section aria-label="Categories">
        <h2 className="mb-3 text-xl font-black">Browse by category</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {categories.map((c) => (
            <Link
              key={c.slug}
              href={`/c/${c.slug}`}
              className="flex items-center gap-3 rounded-2xl bg-white p-4 font-bold shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <span className="text-3xl">{c.emoji}</span>
              {c.name}
            </Link>
          ))}
        </div>
      </section>

      <section className="rounded-2xl bg-white p-6 shadow-sm">
        <h1 className="mb-2 text-2xl font-black">Free online games on Playnook</h1>
        <p className="max-w-3xl text-slate-600">
          Every game runs right in your browser — no downloads, no accounts, no waiting. Pick a
          tile and start playing in seconds on desktop, tablet or phone.
        </p>
      </section>
    </div>
  );
}
