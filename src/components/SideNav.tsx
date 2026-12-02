import Link from "next/link";
import { categories } from "@/data/games";
import { SearchButton } from "@/components/SearchButton";

export function SideNav() {
  return (
    <aside className="flex w-full flex-row items-center gap-3 md:sticky md:top-4 md:w-24 md:flex-col md:self-start">
      <Link
        href="/"
        className="flex h-20 w-24 flex-col items-center justify-center rounded-2xl bg-white shadow-md"
        aria-label="Playnook home"
      >
        <span className="text-2xl">🎲</span>
        <span className="text-sm font-black tracking-tight text-indigo-600">Playnook</span>
      </Link>
      <SearchButton />
      <nav className="flex gap-2 overflow-x-auto md:flex-col" aria-label="Categories">
        {categories.map((c) => (
          <Link
            key={c.slug}
            href={`/c/${c.slug}`}
            className="flex shrink-0 items-center gap-1 rounded-xl bg-white px-3 py-2 text-xs font-bold text-slate-700 shadow-sm hover:bg-indigo-50 md:w-24 md:flex-col md:px-1"
          >
            <span className="text-lg">{c.emoji}</span>
            {c.name}
          </Link>
        ))}
      </nav>
    </aside>
  );
}
