/*! Open Historia — a crowd: makes a people's light doubles © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node scripts/space-age/crowd/bake.mjs <folder> <kind> <how many> [first] [step]   writes <kind>-<n>.json for each somebody, and <kind>-moves-<her|him>.json with "moves" as how many;
// with "found" as how many and names of files in public/space-age/races after it: those.
// Then pack.mjs makes one file of them. `MESHOPT`: where meshoptimizer is, if it isn't installed here.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import { browse, serve, watched } from "../made-worlds/shoot.mjs";

const LEVELS = [[7200, 2600], 2600, 760, 260], here = path.dirname(fileURLToPath(import.meta.url)), [, , dir, kind, many, first = 0, step = 1] = process.argv; fs.mkdirSync(dir, { recursive: true });
const tmp = fs.mkdtempSync("/tmp/crowd-"); await build({ entryPoints: [path.join(here, "bake.js")], outfile: path.join(tmp, "in.js"), bundle: true, format: "esm", external: ["*/people-worker.js"], nodePaths: [process.env.MESHOPT, path.resolve(here, "../../../node_modules")].filter(Boolean), define: { "import.meta.env": "undefined" }, logLevel: "warning" });
const { server, url } = await serve(tmp, path.relative(path.resolve(here, "../made-worlds"), path.join(tmp, "in.js"))), browser = await browse(), page = await watched(browser, url);
if (many === "moves") for (const drawn of ["her", "him"]) { const got = await page.evaluate((one) => window.moves(one), { kind, drawn, nth: drawn === "her" ? 0 : 1, name: "moves" }); fs.writeFileSync(path.join(dir, `${kind}-moves-${drawn}.json`), JSON.stringify(got)); console.log(drawn, Object.entries(got.clips).map(([k, c]) => `${k} ${c.rows.length}`).join(", ")); }
else if (many === "found") for (const name of process.argv.slice(5)) { const got = await page.evaluate((one) => window.found(one), { name, levels: [[17000, 7000], ...LEVELS.slice(1)] }); fs.writeFileSync(path.join(dir, `found-${name}.json`), JSON.stringify(got)); console.log(name, got.top.toFixed(2), got.seen, got.bones.length, Object.entries(got.clips).map(([k, c]) => `${k} ${c.rows.length}`).join(", "), got.levels.map((l) => l.map((s) => s.order.length / 3).join("+")).join("  ")); }
else for (let n = Number(first); n < Number(many); n += Number(step)) { const got = await page.evaluate((one) => window.bake(one), { name: `Home ${n}`, kind, nth: n, drawn: n % 2 ? "him" : "her", levels: LEVELS }); fs.writeFileSync(path.join(dir, `${kind}-${n}.json`), JSON.stringify(got)); console.log(n, got.drawn, got.top.toFixed(2), got.stand.toFixed(3), JSON.stringify(got.said), got.ms.join(" "), got.levels.map((l) => l.map((s) => s.order.length / 3).join("+")).join("  ")); }
await browser.close(); server.close(); fs.rmSync(tmp, { recursive: true, force: true });
