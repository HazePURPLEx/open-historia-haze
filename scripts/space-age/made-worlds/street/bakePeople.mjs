/*! Open Historia — makes the light doubles of the Liss in the street's own clothes © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node bakePeople.mjs <folder> <nth,nth,…> [kind]   or: … <folder> moves [kind]      `kind`: liss, or another people of WEARS (london)      then: node scripts/space-age/crowd/pack.mjs <folder> public/space-age/made/street/liss/people.bin liss
// The same work as scripts/space-age/crowd/bake.mjs with src/Game/Space/made/street/clothes.js in the place of the city's clothes. `MESHOPT`: where meshoptimizer is, if it isn't installed here.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import { browse, serve, watched } from "../shoot.mjs";

const LEVELS = [[17000, 7000], [7400, 3200], 2800, 820, 280], here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, "../../../.."), [, , dir, which, kind = "liss"] = process.argv, WEARS = { liss: ["street/clothes.js", "robed"], london: ["crowd/peoples/londonClothes.js", "dressed"] }; fs.mkdirSync(dir, { recursive: true });
const tmp = fs.mkdtempSync("/tmp/street-people-"), clothes = { name: "clothes", setup(b) { b.onResolve({ filter: /peoples\/lissClothes\.js$/ }, () => ({ path: "clothes", namespace: "street" })); b.onLoad({ filter: /.*/, namespace: "street" }, () => ({ contents: `export { ${WEARS[kind][1]} as dressed } from ${JSON.stringify(path.join(root, "src/Game/Space/made", WEARS[kind][0]))};`, resolveDir: root })); } };
await build({ entryPoints: [path.join(root, "scripts/space-age/crowd/bake.js")], outfile: path.join(tmp, "in.js"), bundle: true, format: "esm", external: ["*/people-worker.js"], plugins: [clothes], nodePaths: [process.env.MESHOPT, path.join(root, "node_modules")].filter(Boolean), define: { "import.meta.env": "undefined" }, logLevel: "warning" });
const { server, url } = await serve(tmp, path.relative(path.resolve(here, ".."), path.join(tmp, "in.js"))), browser = await browse(), page = await watched(browser, url);
if (which === "moves") for (const drawn of ["her", "him"]) fs.writeFileSync(path.join(dir, `${kind}-moves-${drawn}.json`), JSON.stringify(await page.evaluate((one) => window.moves(one), { kind, drawn, nth: drawn === "her" ? 0 : 5, name: "moves" })));
else for (const n of which.split(",").map(Number)) { const got = await page.evaluate((one) => window.bake(one), { name: `Home ${n}`, kind, nth: n, drawn: n % 2 ? "him" : "her", levels: LEVELS, big: 2 }); fs.writeFileSync(path.join(dir, `${kind}-${n}.json`), JSON.stringify(got)); console.log(n, got.drawn, got.top.toFixed(2), got.ms.join(" "), got.levels.map((l) => l.map((s) => s.order.length / 3).join("+")).join("  ")); }
await browser.close(); server.close(); fs.rmSync(tmp, { recursive: true, force: true });
