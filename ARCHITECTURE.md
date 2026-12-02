# Playnook — architecture

An original browser-game portal. The structure follows what REA observed on a
large existing portal (see "Reference observations" at the end), but the name,
design, code and games here are our own.

## 1. Goals

- Load a game in one click, with no install or sign-up.
- Fast, SEO-friendly pages for the home grid, categories and each game.
- Games are untrusted third-party code: isolate them from the site and from
  each other.
- One small SDK that every game uses for lifecycle, ads, saves and analytics.
- Start as a single deployable app; split into services only when load needs it.

## 2. System overview

```
                         ┌──────────────────────────────────────────┐
 Browser                 │  Portal (Next.js, server-rendered React)  │
 ┌──────────────────┐    │  /            home grid                   │
 │ portal page      │◄───┤  /c/[slug]    category                    │
 │  ┌────────────┐  │    │  /g/[slug]    game page                   │
 │  │ game frame │  │    │  /api/*       events, votes, saves, stats │
 │  │ (sandboxed │  │    └───────────────┬──────────────────────────┘
 │  │  iframe)   │  │                    │
 │  │  game.js + │  │    ┌───────────────▼───────────┐  ┌────────────┐
 │  │  SDK       │◄─┼─── │ Game host (static, CDN)   │  │ Data store │
 │  └────────────┘  │    │ /games/<slug>/<version>/  │  │ JSON → PG  │
 └──────────────────┘    └───────────────────────────┘  └────────────┘
        postMessage bridge between frame and portal
```

| Layer | Now (MVP) | Later (scale) |
|---|---|---|
| Portal | Next.js App Router, React Server Components, Tailwind | Same, deployed on an edge/CDN host |
| Catalog | `src/data/games.ts` (typed seed) | Postgres table + admin/upload tool |
| Game files | `public/games/<slug>/` | Object storage + CDN, one subdomain per game |
| Isolation | `<iframe sandbox="allow-scripts">` (opaque origin) | Plus a separate registrable domain for games |
| SDK | `public/sdk/playnook-sdk.js` | Versioned, cached on CDN |
| Events / votes / saves | Route handlers writing `data/store.json` | Event queue → warehouse; votes/saves in Postgres/KV |
| Auth | None (anonymous id in localStorage) | Optional accounts (e.g. Ory/Auth.js) |
| Ads | Placeholder "break" overlay driven by SDK | Real ad network behind the same SDK calls |

## 3. Pages and routes

| Route | Rendering | Content |
|---|---|---|
| `/` | Server (static + revalidate) | Featured tile, category pills, grid of game tiles |
| `/c/[slug]` | Static per category | Games in that category |
| `/g/[slug]` | Static per game | Game frame, title bar (votes, fullscreen), related games, description |
| `/api/events` | POST | Batched analytics events (`{type, game, ts, data}`) |
| `/api/votes/[slug]` | GET / POST | Like/dislike counts; one vote per anonymous id |
| `/api/saves/[slug]` | GET / PUT | Cloud save blob per anonymous id + game |
| `/api/stats` | GET | "Playing now" estimates for a list of games |

Each game page is statically generated from the catalog, so it is cacheable and
crawlable; per-user data (votes, saves) is fetched client-side.

## 4. Game isolation

- The portal renders the game in an iframe with `sandbox="allow-scripts
  allow-pointer-lock"` and **without** `allow-same-origin`. The game runs in an
  opaque origin: it cannot read the portal's cookies, storage or DOM, and
  games cannot read each other's data.
- Because the game has no storage of its own, saves go through the SDK to the
  portal (`/api/saves`).
- `allow="fullscreen; gamepad; autoplay"` lets games use those features.
- In production, serve games from a separate domain (e.g. `<slug>.games-host.example`)
  with a strict CSP; the sandbox stays as defence in depth.

## 5. SDK and message protocol

Games include `/sdk/playnook-sdk.js` and call:

| SDK call | Message to portal | Portal does |
|---|---|---|
| `PlaynookSDK.init()` → Promise | `init` | Replies `init-ok` with settings (locale, device) |
| `gameLoadingFinished()` | `loading-finished` | Hides loading overlay, logs event |
| `gameplayStart()` / `gameplayStop()` | `gameplay-start/stop` | Tracks session time |
| `commercialBreak()` → Promise | `commercial-break` | Shows ad break (placeholder), replies `break-done` |
| `rewardedBreak()` → Promise<bool> | `rewarded-break` | Same, replies with `rewarded: true/false` |
| `save(data)` / `load()` | `save` / `load` | Calls `/api/saves`, replies with data |
| `track(name, data)` | `event` | Forwards to `/api/events` |

Every message is `{ source: "playnook", id, type, payload }`. The portal only
accepts messages whose `event.source` is its own game iframe's window, and
replies with the same `id`, so calls can be awaited.

## 6. Data model

```ts
Game      { slug, title, developer, description, categories[], color,
            orientation, entry, version, addedAt, featured? }
Category  { slug, name, emoji }
Vote      { game, userId, value: 1 | -1 }
Save      { game, userId, data (≤ 64 KB), updatedAt }
Event     { type, game?, userId, ts, data }
```

## 7. Analytics events

`page_view`, `game_open`, `game_loaded` (with load ms), `gameplay_start`,
`gameplay_stop` (with seconds), `ad_break`, `vote`. The client batches them and
sends them with `navigator.sendBeacon` on page hide.

## 8. Performance

- Server-rendered grid with fixed-size tiles (no layout shift); thumbnails are
  lazy below the fold.
- Each game loads only when its page opens; the iframe's `loading="eager"` only on `/g/*`.
- Long cache headers for versioned game files (`/games/<slug>/<version>/…`).

## 9. Roadmap

1. **MVP (this repo):** catalog, home/category/game pages, sandboxed frame, SDK,
   events, votes, saves, three in-house games.
2. Search, "recently played", related-game ranking from events.
3. Developer upload portal: zip upload → validation → versioned deploy.
4. Accounts and cross-device saves; leaderboards.
5. Real ad integration behind `commercialBreak`/`rewardedBreak`; consent banner.
6. Move store to Postgres, events to a queue + warehouse; CDN for game hosting.

## Reference observations (REA, 29 Nov 2026)

From capturing a large existing portal's home and game pages:
- React + TypeScript site with component-level code splitting, served from a CDN
  behind Cloudflare.
- Game page nests the game two iframes deep; the innermost runs on a per-game
  subdomain, isolating each game's storage.
- Games load a portal SDK and call `init`, `gameLoadingFinished`, and
  measurement hooks; ads go through the SDK.
- Separate small services for auth, tracking, live player counts, votes,
  leaderboards and user data.
