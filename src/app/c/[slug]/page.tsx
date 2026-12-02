import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { GameTile } from "@/components/GameTile";
import { categories, gamesInCategory, getCategory } from "@/data/games";

export function generateStaticParams() {
  return categories.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/c/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const cat = getCategory(slug);
  return cat ? { title: `${cat.name} Games`, description: `Play free ${cat.name.toLowerCase()} games online.` } : {};
}

export default function CategoryPage({ params }: PageProps<"/c/[slug]">) {
  return (
    <Suspense fallback={<div className="h-24 animate-pulse rounded-2xl bg-white/70" />}>
      <CategoryPageContent params={params} />
    </Suspense>
  );
}

async function CategoryPageContent({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const cat = getCategory(slug);
  if (!cat) notFound();
  const list = gamesInCategory(slug);

  return (
    <div className="flex flex-col gap-6">
      <header className="flex items-center gap-3 rounded-2xl bg-white p-5 shadow-sm">
        <span className="text-4xl">{cat.emoji}</span>
        <div>
          <h1 className="text-2xl font-black">{cat.name} Games</h1>
          <p className="text-slate-500">{list.length} games</p>
        </div>
      </header>
      {list.length ? (
        <section className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8">
          {list.map((g) => (
            <GameTile key={g.slug} game={g} />
          ))}
        </section>
      ) : (
        <p className="text-slate-500">No games here yet.</p>
      )}
    </div>
  );
}
