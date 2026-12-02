import Link from "next/link";
import type { Game } from "@/data/games";

export function GameThumb({ game, big = false }: { game: Game; big?: boolean }) {
  const [a, b] = game.colors;
  return (
    <div
      className="relative flex h-full w-full items-center justify-center overflow-hidden"
      style={{ background: `linear-gradient(135deg, ${a}, ${b})` }}
    >
      <span className={big ? "text-7xl drop-shadow-lg" : "text-5xl drop-shadow"}>{game.icon}</span>
    </div>
  );
}

export function GameTile({ game, big = false }: { game: Game; big?: boolean }) {
  return (
    <Link
      href={`/g/${game.slug}`}
      className={`group relative block overflow-hidden rounded-2xl bg-white shadow-md transition hover:-translate-y-1 hover:shadow-xl ${
        big ? "col-span-2 row-span-2" : ""
      }`}
      aria-label={game.title}
    >
      <div className="aspect-square">
        <GameThumb game={game} big={big} />
      </div>
      <span className="pointer-events-none absolute inset-x-0 bottom-0 translate-y-full bg-black/60 px-2 py-1.5 text-center text-sm font-bold text-white transition group-hover:translate-y-0">
        {game.title}
      </span>
    </Link>
  );
}
