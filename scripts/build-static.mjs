// Cloudflare Pages build: copies only the public files into dist/.
// Pages settings: Build command `npm run build:cf`, Build output directory `dist`.
// (The server code in functions/ is picked up by Pages from the repo root.)
import { cp, rm, mkdir, access } from "node:fs/promises";

const PUBLIC = ["index.html", "qr.html", "config.js", "assets", "businesses", "logos"];
await rm("dist", { recursive: true, force: true });
await mkdir("dist");
for (const p of PUBLIC) {
  try { await access(p); } catch { continue; }
  await cp(p, `dist/${p}`, { recursive: true, filter: (src) => !src.endsWith(".gitkeep") });
}
console.log("Built dist/ with:", PUBLIC.join(", "));
