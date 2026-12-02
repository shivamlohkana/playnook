export type Category = { slug: string; name: string; emoji: string };

export type Game = {
  slug: string;
  title: string;
  developer: string;
  description: string;
  controls: string;
  categories: string[];
  /** Two colours for the generated thumbnail gradient. */
  colors: [string, string];
  icon: string;
  orientation: "landscape" | "square" | "portrait";
  /** Path of the game's entry HTML, served from the game host. */
  entry: string;
  version: string;
  addedAt: string;
  featured?: boolean;
};

export const categories: Category[] = [
  { slug: "action", name: "Action", emoji: "⚡" },
  { slug: "arcade", name: "Arcade", emoji: "🕹️" },
  { slug: "puzzle", name: "Puzzle", emoji: "🧩" },
  { slug: "casual", name: "Casual", emoji: "🎈" },
  { slug: "memory", name: "Memory", emoji: "🧠" },
  { slug: "classic", name: "Classic", emoji: "⭐" },
];

export const games: Game[] = [
  {
    slug: "orb-dodge",
    title: "Orb Dodge",
    developer: "Playnook Studio",
    description:
      "Glowing orbs rain down faster and faster. Slide left and right to stay alive as long as you can, and beat your best score.",
    controls: "Arrow keys or A/D, mouse, or drag on touch screens.",
    categories: ["action", "arcade", "casual"],
    colors: ["#2b1660", "#ff5fa2"],
    icon: "🔮",
    orientation: "landscape",
    entry: "/games/orb-dodge/index.html",
    version: "1.0.0",
    addedAt: "2026-11-29",
    featured: true,
  },
  {
    slug: "glow-worm",
    title: "Glow Worm",
    developer: "Playnook Studio",
    description:
      "Guide a hungry glow worm around the grid, eat sparks to grow longer, and don't bite your own tail.",
    controls: "Arrow keys or WASD, or swipe.",
    categories: ["arcade", "classic"],
    colors: ["#061a14", "#9dff6a"],
    icon: "🐛",
    orientation: "square",
    entry: "/games/glow-worm/index.html",
    version: "1.0.0",
    addedAt: "2026-11-29",
  },
  {
    slug: "pair-up",
    title: "Pair Up",
    developer: "Playnook Studio",
    description:
      "Flip cards two at a time and match every pair in as few moves as possible. A quick brain warm-up.",
    controls: "Click or tap cards.",
    categories: ["puzzle", "memory", "casual"],
    colors: ["#e2552d", "#ffd28a"],
    icon: "🃏",
    orientation: "square",
    entry: "/games/pair-up/index.html",
    version: "1.0.0",
    addedAt: "2026-11-29",
  },
  {
    slug: "brick-bash",
    title: "Brick Bash",
    developer: "Playnook Studio",
    description:
      "Bounce the ball off your paddle and smash every brick. Each level adds tougher rows and a faster ball. Three lives — make them count.",
    controls: "Mouse, touch or arrow keys to move. Click or Space to launch the ball.",
    categories: ["arcade", "action", "classic"],
    colors: ["#0b1d3a", "#ffb347"],
    icon: "🧱",
    orientation: "landscape",
    entry: "/games/brick-bash/index.html",
    version: "1.0.0",
    addedAt: "2026-12-03",
  },
  {
    slug: "sky-stack",
    title: "Sky Stack",
    developer: "Playnook Studio",
    description:
      "Drop sliding blocks to build the tallest tower you can. Anything hanging over the edge is sliced off, so line them up perfectly.",
    controls: "Click, tap or press Space to drop.",
    categories: ["casual", "arcade"],
    colors: ["#4dabf7", "#ff6b6b"],
    icon: "🏗️",
    orientation: "landscape",
    entry: "/games/sky-stack/index.html",
    version: "1.0.0",
    addedAt: "2026-12-03",
  },
  {
    slug: "echo-lights",
    title: "Echo Lights",
    developer: "Playnook Studio",
    description:
      "Four glowing pads light up in a pattern that grows every round. Watch, listen, and echo it back without a slip.",
    controls: "Click or tap the pads.",
    categories: ["memory", "puzzle", "casual"],
    colors: ["#1a1033", "#ffe066"],
    icon: "💡",
    orientation: "square",
    entry: "/games/echo-lights/index.html",
    version: "1.0.0",
    addedAt: "2026-12-03",
  },
  {
    slug: "rooftop-run",
    title: "Rooftop Run",
    developer: "Playnook Studio",
    description:
      "Sprint across a city skyline at sunset, leaping the gaps between rooftops. The faster you go, the wider the gaps get.",
    controls: "Space, Up arrow, click or tap to jump. Hold for a higher jump.",
    categories: ["action", "casual"],
    colors: ["#2d1b4e", "#ff9e7a"],
    icon: "🏃",
    orientation: "landscape",
    entry: "/games/rooftop-run/index.html",
    version: "1.0.0",
    addedAt: "2026-12-03",
  },
  {
    slug: "light-flip",
    title: "Light Flip",
    developer: "Playnook Studio",
    description:
      "Every tap flips a light and its neighbours. Switch the whole board dark to clear the level — each one is guaranteed solvable.",
    controls: "Click or tap a light.",
    categories: ["puzzle", "classic"],
    colors: ["#0f2027", "#7ef0ff"],
    icon: "🔦",
    orientation: "square",
    entry: "/games/light-flip/index.html",
    version: "1.0.0",
    addedAt: "2026-12-03",
  },
];

export function getGame(slug: string) {
  return games.find((g) => g.slug === slug);
}

export function getCategory(slug: string) {
  return categories.find((c) => c.slug === slug);
}

export function gamesInCategory(slug: string) {
  return games.filter((g) => g.categories.includes(slug));
}

export function relatedGames(game: Game, limit = 6) {
  return games
    .filter((g) => g.slug !== game.slug)
    .map((g) => ({ g, shared: g.categories.filter((c) => game.categories.includes(c)).length }))
    .sort((a, b) => b.shared - a.shared)
    .slice(0, limit)
    .map((x) => x.g);
}
