"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { GameThumb } from "@/components/GameTile";
import { searchGames } from "@/lib/search";

/** Nav button that opens instant search. Press "/" anywhere to open, Esc to close. */
export function SearchButton() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const t = e.target as HTMLElement | null;
      const typing = t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable);
      if (e.key === "/" && !typing) {
        e.preventDefault();
        setOpen(true);
      }
    }
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="flex h-11 w-24 items-center justify-center gap-1 rounded-2xl bg-white text-sm font-bold text-slate-700 shadow-md hover:bg-indigo-50"
        aria-label="Search games"
        title="Search (/)"
      >
        🔍 <span>Search</span>
      </button>
      {/* Portal to <body>: the sticky sidebar is its own stacking context, so a
          dialog rendered inside it would sit under the page content. */}
      {open && createPortal(<SearchDialog onClose={() => setOpen(false)} />, document.body)}
    </>
  );
}

function SearchDialog({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const results = useMemo(() => searchGames(q, 8), [q]);

  useEffect(() => {
    inputRef.current?.focus();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  function go(path: string) {
    onClose();
    router.push(path);
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Escape") onClose();
    else if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => Math.min(a + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(a - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (results[active]) go(`/g/${results[active].slug}`);
      else if (q.trim()) go(`/search?q=${encodeURIComponent(q.trim())}`);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-slate-900/50 p-4 pt-[10vh] backdrop-blur-sm"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
      role="dialog"
      aria-modal="true"
      aria-label="Search games"
    >
      <div className="w-full max-w-xl overflow-hidden rounded-2xl bg-white shadow-2xl" onKeyDown={onKeyDown}>
        <div className="flex items-center gap-2 border-b border-slate-100 p-3">
          <span className="pl-2 text-xl">🔍</span>
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setActive(0);
            }}
            placeholder="Search games…"
            aria-label="Search games"
            role="combobox"
            aria-expanded={results.length > 0}
            aria-controls="search-results"
            aria-activedescendant={results[active] ? `sr-${results[active].slug}` : undefined}
            className="min-w-0 flex-1 bg-transparent px-2 py-2 text-lg font-bold outline-none"
          />
          <kbd className="rounded-md bg-slate-100 px-2 py-1 text-xs text-slate-500">Esc</kbd>
        </div>
        {q.trim() && (
          <ul id="search-results" role="listbox" className="max-h-[60vh] overflow-y-auto p-2">
            {results.length === 0 && <li className="p-4 text-center text-slate-500">No games found for “{q}”</li>}
            {results.map((g, i) => (
              <li key={g.slug} id={`sr-${g.slug}`} role="option" aria-selected={i === active}>
                <Link
                  href={`/g/${g.slug}`}
                  onClick={onClose}
                  onMouseEnter={() => setActive(i)}
                  className={`flex items-center gap-3 rounded-xl p-2 ${i === active ? "bg-indigo-50" : ""}`}
                >
                  <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg [&_span]:text-2xl">
                    <GameThumb game={g} />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate font-black">{g.title}</p>
                    <p className="truncate text-sm text-slate-500">{g.description}</p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
