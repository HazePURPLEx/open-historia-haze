/*! Open Historia — writes the bodies suits are made round © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node scripts/space-age/suits/body.mjs <folder>   gives him.json and her.json: points, triangles, bones and how they hang on them, for suit.py
import fs from "node:fs";
import http from "node:http";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, "../../.."), { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || "playwright"), [out] = process.argv.slice(2);
/** The one shape everybody in a suit has. */
export const SHAPE = { him: { height: 183, weight: 0, muscle: 0.15 }, her: { height: 173, weight: 0, muscle: 0.1 } };
const js = (await build({ entryPoints: [path.join(here, "body.js")], bundle: true, format: "esm", write: false, define: { "import.meta.env": "undefined" }, nodePaths: [path.join(root, "node_modules")], logLevel: "warning" })).outputFiles[0].text;
const server = http.createServer((ask, answer) => { const at = decodeURIComponent(ask.url.split("?")[0]); if (at === "/page.js") { answer.setHeader("content-type", "text/javascript"); return answer.end(js); } if (at === "/") { answer.setHeader("content-type", "text/html"); return answer.end('<body><script type="module" src="/page.js"></script>'); } for (const base of ["public/scene-maker", "public"]) { const file = path.join(root, base, path.normalize(at)); if (fs.existsSync(file) && fs.statSync(file).isFile()) return answer.end(fs.readFileSync(file)); } answer.statusCode = 404; return answer.end(); }).listen(0);
await new Promise((go) => { server.once("listening", go); }); fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }), page = await browser.newPage(); page.on("pageerror", (e) => console.log(e.message)); page.on("console", (m) => { if (m.type() === "error") console.log(m.text().slice(0, 300)); });
await page.goto(`http://127.0.0.1:${server.address().port}/`); await page.waitForFunction("window.ready");
for (const who of ["him", "her"]) { const got = await page.evaluate(([w, s]) => window.take(w, s), [who, SHAPE[who]]); fs.writeFileSync(path.join(out, `${who}.json`), JSON.stringify(got)); console.log(who, got.pos.length / 3, "points", got.index.length / 3, "triangles", got.attrs.join(), got.worn.join(), JSON.stringify(got.shape)); }
await browser.close(); server.close();
