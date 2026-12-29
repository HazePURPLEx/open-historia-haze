/*! Open Historia — takes the pictures of the sketches of new superweapons © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node shoot.mjs <built folder> <folder for pictures> <weapon> [width, 960] [finer, 1] [name of the picture] [settings as JSON]
import fs from "node:fs";
import http from "node:http";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || "playwright"), [from, out, weapon, width = "960", finer = "1", name = weapon, own = "{}"] = process.argv.slice(2);
const TYPES = { js: "text/javascript", html: "text/html", webp: "image/webp", jpg: "image/jpeg", json: "application/json" }, folders = [from, path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../public")];
const server = http.createServer((ask, answer) => { const at = decodeURIComponent(ask.url.split("?")[0]), file = folders.map((one) => path.join(one, path.normalize(at === "/" ? "/index.html" : at))).find((one) => fs.existsSync(one)); if (!file) { answer.statusCode = 404; return answer.end(); } answer.setHeader("content-type", TYPES[path.extname(file).slice(1)] || "application/octet-stream"); return answer.end(fs.readFileSync(file)); }).listen(0);
await new Promise((go) => { server.once("listening", go); }); fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] }), page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
page.on("pageerror", (e) => console.log("ERROR", e.message)); page.on("console", (m) => { if (!/GPU stall|ReadPixels|Failed to load/.test(m.text())) console.log(m.type(), m.text().slice(0, 1800)); });
await page.goto(`http://127.0.0.1:${server.address().port}/`); await page.waitForFunction(() => window.draw); const t = Date.now();
const url = await page.evaluate(([a, b, c, d]) => window.draw(a, b, c, d), [weapon, Number(width), Number(finer), JSON.parse(own)]);
fs.writeFileSync(path.join(out, `${name}.jpg`), Buffer.from(url.split(",")[1], "base64")); console.log(name, `${((Date.now() - t) / 1000).toFixed(1)} s`); await browser.close(); server.close();
