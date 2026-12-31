/*! Open Historia — makes the light doubles of the Liss' guard in their armour © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node bakeGuard.mjs <folder> <nth,nth,…>   (0 to 5: made/crowd/peoples/lissGuard.js), then `bake.mjs <folder> liss moves`, `bake.mjs <folder> liss found sea-liss-city-guard`, and pack.mjs makes one file of them.
// The same work as bake.mjs with their armour in the place of the city's clothes. `MESHOPT`: where meshoptimizer is, if it isn't installed here.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import { browse, serve, watched } from "../made-worlds/shoot.mjs";

const LEVELS = [[22000, 5000], [8200, 2400], 2800, 820, 280], here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, "../../.."), [, , dir, which] = process.argv; fs.mkdirSync(dir, { recursive: true });
const tmp = fs.mkdtempSync("/tmp/guard-"), armour = { name: "armour", setup(b) { b.onResolve({ filter: /peoples\/lissClothes\.js$/ }, () => ({ path: "armour", namespace: "guard" })); b.onLoad({ filter: /.*/, namespace: "guard" }, () => ({ contents: `export { armoured as dressed } from ${JSON.stringify(path.join(root, "src/Game/Space/made/crowd/peoples/lissGuard.js"))};`, resolveDir: root })); } };
await build({ entryPoints: [path.join(here, "bake.js")], outfile: path.join(tmp, "in.js"), bundle: true, format: "esm", external: ["*/people-worker.js"], plugins: [armour], nodePaths: [process.env.MESHOPT, path.join(root, "node_modules")].filter(Boolean), define: { "import.meta.env": "undefined" }, logLevel: "warning" });
const { server, url } = await serve(tmp, path.relative(path.resolve(here, "../made-worlds"), path.join(tmp, "in.js"))), browser = await browse(), page = await watched(browser, url);
for (const n of which.split(",").map(Number)) { const got = await page.evaluate((one) => window.bake(one), { name: `Guard ${n}`, kind: "liss", nth: n, drawn: n % 2 ? "him" : "her", levels: LEVELS, big: 2 }); fs.writeFileSync(path.join(dir, `liss-${n}.json`), JSON.stringify(got)); console.log(n, got.drawn, got.top.toFixed(2), got.ms.join(" "), got.levels.map((l) => l.map((s) => s.order.length / 3).join("+")).join("  ")); }
await browser.close(); server.close(); fs.rmSync(tmp, { recursive: true, force: true });
