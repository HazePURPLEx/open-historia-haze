/*! Open Historia — makes the list of dry landing places on the peoples' home worlds © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node scripts/space-age/home-landings/make.mjs          says which landing places lie under water, as the game has them now
// node scripts/space-age/home-landings/make.mjs move     says where those would go, as rows for src/runtime/space/age/homeLandings.js
// (To make the whole list again, empty it first.) PLAYWRIGHT: where that is, if not among the modules.
import fs from "node:fs";
import http from "node:http";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, "../../.."), { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || "playwright"), moves = process.argv[2] === "move";
const { outputFiles: [page] } = await build({ entryPoints: [path.join(here, "page.js")], bundle: true, format: "esm", write: false, define: { "import.meta.env.BASE_URL": '"/"' }, logLevel: "error" });
const server = http.createServer((ask, answer) => { const at = decodeURIComponent(ask.url.split("?")[0]); if (at === "/") { answer.setHeader("content-type", "text/html"); return answer.end('<script type="module" src="/page.js"></script>'); } if (at === "/page.js") { answer.setHeader("content-type", "text/javascript"); return answer.end(page.text); } const file = path.join(root, "public", path.normalize(at)); if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) { answer.statusCode = 404; return answer.end(); } return answer.end(fs.readFileSync(file)); }).listen(0, "127.0.0.1"); await new Promise((go) => { server.once("listening", go); });
const opened = async () => { const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] }), one = await browser.newPage(); await one.goto(`http://127.0.0.1:${server.address().port}/`); await one.waitForFunction(() => window.ready); return { browser, one }; };
const first = await opened(), homes = await first.one.evaluate(() => window.homes()), rows = [];
await Promise.all([first, await opened(), await opened()].map(async ({ browser, one }, n) => { for (const [place, home] of homes.filter((_, at) => at % 3 === n)) { const its = await one.evaluate(([place_, home_, move]) => (move ? window.moved(place_, home_) : window.wet(place_, home_)), [place, home, moves]); if (Object.keys(its).length) rows.push(moves ? `  ${JSON.stringify(place)}: { ${Object.entries(its).filter(([, at]) => at).map(([id, [lng, lat]]) => `"${id}": [${lng}, ${lat}]`).join(", ")} }, // ${home}` : `${home} ${place}: ${its.map(([id, high]) => `${id} ${high} m`).join(", ")}`); } await browser.close(); }));
console.log(rows.sort().join("\n") || "All of them are dry."); server.close();
