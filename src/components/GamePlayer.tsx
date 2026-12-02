"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { BASE_PATH, fetchVotes, loadSave, sendVote, storeSave, type Votes } from "@/lib/backend";
import { getUserId, track } from "@/lib/client";
import { addRecent } from "@/lib/recent";

type Props = {
  slug: string;
  title: string;
  developer: string;
  entry: string;
  version: string;
  aspect: string;
};

type SdkMessage = { source: "playnook"; id: string; type: string; payload: unknown };

const AD_BREAK_SECONDS = 3;

export function GamePlayer({ slug, title, developer, entry, version, aspect }: Props) {
  const frameRef = useRef<HTMLIFrameElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const openedAt = useRef(0);
  const playStart = useRef<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [adBreak, setAdBreak] = useState<number | null>(null);
  const [votes, setVotes] = useState<Votes>({ up: 0, down: 0, mine: 0 });

  // Run a placeholder ad break; a real ad network would plug in here.
  const runBreak = useCallback(
    (kind: "commercial" | "rewarded") =>
      new Promise<void>((resolve) => {
        track("ad_break", slug, { kind });
        let left = AD_BREAK_SECONDS;
        setAdBreak(left);
        const t = setInterval(() => {
          left -= 1;
          if (left <= 0) {
            clearInterval(t);
            setAdBreak(null);
            resolve();
          } else setAdBreak(left);
        }, 1000);
      }),
    [slug],
  );

  // SDK bridge: answer messages that come from our own game frame only.
  useEffect(() => {
    openedAt.current = performance.now();
    track("game_open", slug, { version });

    const reply = (id: string, payload: unknown = null) =>
      frameRef.current?.contentWindow?.postMessage({ source: "playnook-portal", id, payload }, "*");

    async function onMessage(e: MessageEvent) {
      if (!frameRef.current || e.source !== frameRef.current.contentWindow) return;
      const m = e.data as SdkMessage;
      if (!m || m.source !== "playnook" || typeof m.id !== "string") return;
      const uid = getUserId();

      switch (m.type) {
        case "init":
          return reply(m.id, {
            locale: navigator.language,
            device: matchMedia("(pointer: coarse)").matches ? "mobile" : "desktop",
          });
        case "loading-finished":
          setLoading(false);
          addRecent(slug);
          track("game_loaded", slug, { ms: Math.round(performance.now() - openedAt.current) });
          return reply(m.id);
        case "gameplay-start":
          playStart.current = Date.now();
          track("gameplay_start", slug);
          return reply(m.id);
        case "gameplay-stop": {
          const secs = playStart.current ? Math.round((Date.now() - playStart.current) / 1000) : 0;
          playStart.current = null;
          track("gameplay_stop", slug, { seconds: secs });
          return reply(m.id);
        }
        case "commercial-break":
          await runBreak("commercial");
          return reply(m.id);
        case "rewarded-break":
          await runBreak("rewarded");
          return reply(m.id, { rewarded: true });
        case "save":
          return reply(m.id, { ok: await storeSave(slug, uid, m.payload) });
        case "load":
          return reply(m.id, await loadSave(slug, uid).catch(() => null));
        case "event": {
          const p = m.payload as { name?: string; data?: unknown } | null;
          track(`game:${String(p?.name ?? "custom").slice(0, 40)}`, slug, p?.data);
          return reply(m.id);
        }
        default:
          return reply(m.id);
      }
    }

    addEventListener("message", onMessage);
    // Only point the iframe at the game once the bridge is listening, so the
    // game's first SDK message can't arrive before we can answer it.
    if (frameRef.current && !frameRef.current.getAttribute("src")) frameRef.current.src = BASE_PATH + entry;
    return () => removeEventListener("message", onMessage);
  }, [slug, version, entry, runBreak]);

  // Vote counts are per-user, so they load on the client.
  useEffect(() => {
    fetchVotes(slug, getUserId()).then(setVotes).catch(() => {});
  }, [slug]);

  async function vote(value: 1 | -1) {
    const next = votes.mine === value ? 0 : value;
    const updated = await sendVote(slug, getUserId(), next).catch(() => null);
    if (updated) setVotes(updated);
    track("vote", slug, { value: next });
  }

  function fullscreen() {
    wrapRef.current?.requestFullscreen?.().catch(() => {});
  }

  return (
    <div className="overflow-hidden rounded-2xl bg-white shadow-lg">
      <div ref={wrapRef} className="relative w-full bg-slate-900" style={{ aspectRatio: aspect }}>
        <iframe
          ref={frameRef}
          title={title}
          // No allow-same-origin: the game runs in an opaque origin and cannot
          // touch the portal's cookies, storage or DOM.
          sandbox="allow-scripts allow-pointer-lock"
          allow="fullscreen; gamepad; autoplay"
          className="absolute inset-0 h-full w-full border-0"
        />
        {loading && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-slate-900 text-white">
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-white/20 border-t-white" />
            <p className="font-bold">Loading {title}…</p>
          </div>
        )}
        {adBreak !== null && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-slate-950/95 text-white">
            <p className="text-xs uppercase tracking-widest text-white/60">Advertisement</p>
            <p className="text-2xl font-black">Ad break placeholder</p>
            <p className="text-white/70">Back to the game in {adBreak}…</p>
          </div>
        )}
      </div>
      <div className="flex items-center gap-3 px-4 py-3">
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-lg font-black">{title}</h1>
          <p className="text-sm text-slate-500">by {developer}</p>
        </div>
        <VoteButton active={votes.mine === 1} count={votes.up} label="Like" icon="👍" onClick={() => vote(1)} />
        <VoteButton active={votes.mine === -1} count={votes.down} label="Dislike" icon="👎" onClick={() => vote(-1)} />
        <button
          onClick={fullscreen}
          className="rounded-xl px-3 py-2 text-xl hover:bg-slate-100"
          aria-label="Fullscreen"
          title="Fullscreen"
        >
          ⛶
        </button>
      </div>
    </div>
  );
}

function VoteButton(props: { active: boolean; count: number; label: string; icon: string; onClick: () => void }) {
  return (
    <button
      onClick={props.onClick}
      aria-pressed={props.active}
      aria-label={props.label}
      className={`flex flex-col items-center rounded-xl px-3 py-1 text-xl transition hover:bg-slate-100 ${
        props.active ? "bg-indigo-100" : ""
      }`}
    >
      {props.icon}
      <span className="text-xs font-bold text-slate-600">{props.count}</span>
    </button>
  );
}
