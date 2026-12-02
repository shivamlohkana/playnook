import type { NextConfig } from "next";

/**
 * Two build modes:
 * - Server (default): API routes + proxy, data in data/store.json.
 * - Static export for GitHub Pages (STATIC_EXPORT=1): no server code; the
 *   client keeps votes and saves in localStorage (see src/lib/backend.ts).
 *
 * Server-only files are named *.server.ts and are only picked up as routes
 * when "server.ts" is in pageExtensions.
 */
const isStatic = process.env.STATIC_EXPORT === "1";
const basePath = process.env.BASE_PATH ?? "";

const nextConfig: NextConfig = {
  // Partial prerendering is not available in export mode.
  cacheComponents: !isStatic,
  partialPrefetching: !isStatic,
  pageExtensions: isStatic ? ["tsx", "ts"] : ["tsx", "ts", "server.ts"],
  ...(isStatic && {
    output: "export",
    basePath,
    trailingSlash: true,
    images: { unoptimized: true },
  }),
  env: {
    NEXT_PUBLIC_STATIC_EXPORT: isStatic ? "1" : "",
    NEXT_PUBLIC_BASE_PATH: isStatic ? basePath : "",
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
