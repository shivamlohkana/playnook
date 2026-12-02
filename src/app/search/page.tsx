import type { Metadata } from "next";
import { Suspense } from "react";
import { SearchResults } from "@/components/SearchResults";

export const metadata: Metadata = { title: "Search", robots: { index: false } };

export default function SearchPage() {
  return (
    <Suspense fallback={<div className="h-24 animate-pulse rounded-2xl bg-white/70" />}>
      <SearchResults />
    </Suspense>
  );
}
