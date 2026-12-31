/*! Open Historia — photographs things: alone, in the hand, in a shop, in a chest, on a shelf © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node scripts/space-age/things/shoot.mjs <folder> <views.json> [names, as a pattern] [folder of scenery.py's files]. A view is what page.js `shoot` takes.
import fs from "node:fs";
import http from "node:http";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, "../../.."), { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || "playwright"), [, , out, views, names = ".", scenery = ""] = process.argv; fs.mkdirSync(out, { recursive: true });
const js = (await build({ entryPoints: [path.join(here, "page.js")], bundle: true, format: "esm", write: false, logLevel: "error", define: { "import.meta.env": "{}" }, loader: { ".json": "json" } })).outputFiles[0].text;
const server = http.createServer((ask, answer) => { const url = decodeURIComponent(ask.url.split("?")[0]); if (url === "/") { answer.setHeader("content-type", "text/html"); return answer.end('<body style="margin:0"><canvas id="c"></canvas><script type="module" src="/page.js"></script>'); } if (url === "/page.js") { answer.setHeader("content-type", "text/javascript"); return answer.end(js); } const file = url.startsWith("/scenery/") ? path.join(scenery, path.basename(url)) : path.join(root, "public", path.normalize(url)); if (!fs.existsSync(file)) { answer.statusCode = 404; return answer.end(); } return fs.createReadStream(file).pipe(answer); }).listen(0);
const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] }), page = await browser.newPage(); page.on("pageerror", (e) => console.log("error", e.message)); page.on("console", (m) => { if (m.type() === "error") console.log(m.text().slice(0, 500)); });
await page.goto(`http://localhost:${server.address().port}/`); await page.waitForFunction("window.ready");
for (const [name, view] of Object.entries(JSON.parse(fs.readFileSync(views, "utf8")))) if (new RegExp(names).test(name)) { const { url, ...said } = await page.evaluate((one) => window.shoot(one), view); fs.writeFileSync(path.join(out, `${name}.jpg`), Buffer.from(url.split(",")[1], "base64")); console.log(name, JSON.stringify(said)); }
await browser.close(); server.close();
