/*! Open Historia — makes the light doubles of the colony's people for the trial © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node bakePeople.mjs <folder> <nth,nth,…>   or: … <folder> moves      then: node scripts/space-age/crowd/pack.mjs <folder> <folder of the page>/people.bin liss
// As ../../street/bakePeople.mjs, with ordinary people in the place of the Liss. `MESHOPT`: where meshoptimizer is.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import { browse, serve, watched } from "../../shoot.mjs";

const LEVELS = [[7200, 3400], 2800, 820, 280], SUITS = [[34000, 6000], 6000, 1600, 400] /* (Only two of them are about, and he meets them on open ground.) */, here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, "../../../../.."), [, , dir, which] = process.argv; fs.mkdirSync(dir, { recursive: true });
const tmp = fs.mkdtempSync("/tmp/colony-people-"), clothes = { name: "clothes", setup(b) { b.onResolve({ filter: /peoples\/lissClothes\.js$/ }, () => ({ path: "clothes", namespace: "colony" })); b.onLoad({ filter: /.*/, namespace: "colony" }, () => ({ contents: `export { dressed } from ${JSON.stringify(path.join(here, "look.js"))};`, resolveDir: root })); } };
await build({ entryPoints: [path.join(root, "scripts/space-age/crowd/bake.js")], outfile: path.join(tmp, "in.js"), bundle: true, format: "esm", external: ["*/people-worker.js"], plugins: [clothes], nodePaths: [process.env.MESHOPT, path.join(root, "node_modules")].filter(Boolean), define: { "import.meta.env": "undefined" }, logLevel: "warning" });
const { server, url } = await serve(tmp, path.relative(path.resolve(here, "../.."), path.join(tmp, "in.js"))), browser = await browse(), page = await watched(browser, url), kind = "liss";
if (which === "moves") for (const drawn of ["her", "him"]) fs.writeFileSync(path.join(dir, `${kind}-moves-${drawn}.json`), JSON.stringify(await page.evaluate((one) => window.moves(one), { kind, drawn, nth: drawn === "her" ? 0 : 5, name: "moves" })));
else for (const n of which.split(",").map(Number)) { const got = await page.evaluate((one) => window.bake(one), { name: `Settler ${n}`, kind, nth: n, drawn: n % 2 ? "him" : "her", levels: n > 11 ? SUITS : LEVELS }); fs.writeFileSync(path.join(dir, `${kind}-${n}.json`), JSON.stringify(got)); console.log(n, got.drawn, got.top.toFixed(2), got.ms.join(" "), got.levels.map((l) => l.map((s) => s.order.length / 3).join("+")).join("  ")); }
await browser.close(); server.close(); fs.rmSync(tmp, { recursive: true, force: true });
