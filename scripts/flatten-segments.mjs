// Static export writes route-segment prefetch payloads as nested folders, e.g.
//   out/g/orb-dodge/__next.g/$d$slug/__PAGE__.txt
// but the client router requests the flat, dot-joined name:
//   out/g/orb-dodge/__next.g.$d$slug.__PAGE__.txt
// Plain static hosts (GitHub Pages) can't rewrite, so copy each nested file to
// its flat name. Without this, link prefetches 404 and navigation is slower.
import { copyFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";

const root = path.resolve(process.argv[2] ?? "out");
let copied = 0;

function filesUnder(dir) {
  return readdirSync(dir).flatMap((name) => {
    const p = path.join(dir, name);
    return statSync(p).isDirectory() ? filesUnder(p) : [p];
  });
}

function walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = path.join(dir, name);
    if (!statSync(p).isDirectory()) continue;
    if (name.startsWith("__next.")) {
      for (const file of filesUnder(p)) {
        const flat = path.relative(dir, file).split(path.sep).join(".");
        copyFileSync(file, path.join(dir, flat));
        copied++;
      }
    } else {
      walk(p);
    }
  }
}

walk(root);
console.log(`flatten-segments: wrote ${copied} flat segment files in ${root}`);
