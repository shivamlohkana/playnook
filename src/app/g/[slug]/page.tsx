import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { GamePlayer } from "@/components/GamePlayer";
import { GameTile } from "@/components/GameTile";
import { RecentlyPlayed } from "@/components/RecentlyPlayed";
import { games, getCategory, getGame, relatedGames } from "@/data/games";

export function generateStaticParams() {
  return games.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: PageProps<"/g/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const game = getGame(slug);
  return game ? { title: `${game.title} — Play Free Online`, description: game.description } : {};
}

const ASPECT = { landscape: "16 / 9", square: "16 / 10", portrait: "9 / 12" } as const;

export default function GamePage({ params }: PageProps<"/g/[slug]">) {
  return (
    <Suspense fallback={<div className="aspect-video animate-pulse rounded-2xl bg-white/70" />}>
      <GamePageContent params={params} />
    </Suspense>
  );
}

async function GamePageContent({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const game = getGame(slug);
  if (!game) notFound();
  const related = relatedGames(game);

  return (
    <div className="grid gap-4 xl:grid-cols-[1fr_300px]">
      <div className="flex min-w-0 flex-col gap-4">
        <GamePlayer
          slug={game.slug}
          title={game.title}
          developer={game.developer}
          entry={game.entry}
          version={game.version}
          aspect={ASPECT[game.orientation]}
        />
        <section className="rounded-2xl bg-white p-6 shadow-sm">
          <h2 className="mb-2 text-xl font-black">About {game.title}</h2>
          <p className="mb-4 text-slate-600">{game.description}</p>
          <h3 className="mb-1 font-black">Controls</h3>
          <p className="mb-4 text-slate-600">{game.controls}</p>
          <div className="flex flex-wrap gap-2">
            {game.categories.map((c) => {
              const cat = getCategory(c);
              return cat ? (
                <Link key={c} href={`/c/${c}`} className="rounded-full bg-indigo-50 px-3 py-1 text-sm font-bold text-indigo-700 hover:bg-indigo-100">
                  {cat.emoji} {cat.name}
                </Link>
              ) : null;
            })}
          </div>
        </section>
      </div>
      <aside aria-label="More games" className="flex flex-col gap-6">
        <RecentlyPlayed exclude={game.slug} limit={4} variant="grid" />
        <div>
        <h2 className="mb-3 text-xl font-black">More games</h2>
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-6 xl:grid-cols-2">
          {related.map((g) => (
            <GameTile key={g.slug} game={g} />
          ))}
        </div>
        </div>
      </aside>
    </div>
  );
}
