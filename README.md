# Playnook

A browser-game portal: server-rendered catalog pages, games in a sandboxed
iframe, and a small SDK that connects games to the portal. See
[ARCHITECTURE.md](ARCHITECTURE.md) for the design and roadmap.

**Live site:** https://shivamlohkana.github.io/playnook/

## Run

```bash
npm install
npm run dev        # http://localhost:3000
npm run build && npm start
```

## Two build modes

| | Server (`npm run build`) | Static (`npm run build:pages`) |
|---|---|---|
| Hosting | Any Node host | GitHub Pages / any static host |
| Votes, saves | `/api` routes → `data/store.json` | This browser's localStorage |
| Analytics | `/api/events` | Not collected |
| Unknown slugs | 404 via `src/proxy.server.ts` | Host's `404.html` |

Server-only files are named `*.server.ts`; `next.config.ts` only treats them
as routes in server mode. `src/lib/backend.ts` picks the API or localStorage.
`scripts/flatten-segments.mjs` fixes prefetch file names for static hosts.

## Deploy

Every push to `main` runs `.github/workflows/pages.yml`, which builds the
static site with `BASE_PATH=/<repo name>` and publishes it to GitHub Pages.

## Project layout

| Path | What |
|---|---|
| `src/data/games.ts` | Game and category catalog |
| `src/app/page.tsx` | Home grid |
| `src/app/c/[slug]` | Category pages |
| `src/app/g/[slug]` | Game page |
| `src/app/search` | Search results page (`/search?q=`) |
| `src/lib/search.ts` | Ranking used by the page and the instant-search dialog |
| `src/components/SearchButton.tsx` | Nav search: instant results, `/` to open, arrows + Enter |
| `src/lib/recent.ts`, `src/components/RecentlyPlayed.tsx` | Recently played (per browser, localStorage) |
| `src/components/GamePlayer.tsx` | Sandboxed iframe + SDK bridge, ad break, votes, fullscreen |
| `src/app/api/*` | `events`, `votes/[slug]`, `saves/[slug]`, `stats` (server mode) |
| `src/proxy.server.ts` | Returns 404 for unknown game/category slugs |
| `public/sdk/playnook-sdk.js` | SDK that games include |
| `public/games/<slug>/` | Game files |

## Add a game

1. Put the game in `public/games/<slug>/index.html` (plus its assets).
2. Include the SDK with a **relative** path (so it works under the Pages sub-path) and call it:

   ```html
   <script src="../../sdk/playnook-sdk.js"></script>
   <script>
     await PlaynookSDK.init();
     const save = await PlaynookSDK.load();   // games can't use localStorage
     PlaynookSDK.gameLoadingFinished();
     // on play:        PlaynookSDK.gameplayStart();
     // on game over:   PlaynookSDK.gameplayStop(); PlaynookSDK.save({ best });
     // between rounds: await PlaynookSDK.commercialBreak();
   </script>
   ```

3. Add an entry to `games` in `src/data/games.ts`.

Games run without `allow-same-origin`, so they can't read the portal's cookies
or storage, and can't use their own `localStorage` or service workers.
