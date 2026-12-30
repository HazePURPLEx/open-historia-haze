/*! Open Historia — pictures of mining from the ship © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node scripts/space-age/mine-test/shoot.mjs <built folder> <folder for pictures> <shots.mjs> [names]   (shots.mjs: export default { name: async (page) => ... }, run in the page; WIDE for the width)
import fs from "node:fs";
import http from "node:http";
import { createRequire } from "node:module";
import path from "node:path";
import { pathToFileURL } from "node:url";

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || "playwright"), [from, out, list, only] = process.argv.slice(2), TYPES = { js: "text/javascript", html: "text/html", webp: "image/webp", jpg: "image/jpeg", json: "application/json" };
const server = http.createServer((ask, answer) => { const file = path.join(from, path.normalize(decodeURIComponent(ask.url.split("?")[0]).replace(/^\/$/, "/index.html"))); if (!fs.existsSync(file)) { answer.statusCode = 404; return answer.end(); } answer.setHeader("content-type", TYPES[path.extname(file).slice(1)] || "application/octet-stream"); return answer.end(fs.readFileSync(file)); }).listen(0); await new Promise((go) => { server.once("listening", go); });
const wide = Number(process.env.WIDE) || 1280, { default: shots } = await import(pathToFileURL(path.resolve(list))); fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] }), page = await browser.newPage({ viewport: { width: wide, height: Math.round((wide * 9) / 16) } }); page.on("pageerror", (e) => console.log("ERROR", e.message)); page.on("console", (m) => { if (["error", "warning"].includes(m.type()) && !/Failed to load|GPU stall|ReadPixels|parallel_shader/.test(m.text())) console.log(m.type(), m.text().slice(0, 2500)); });
await page.goto(`http://127.0.0.1:${server.address().port}/`); await page.waitForFunction(() => window.mine);
for (const [name, shot] of Object.entries(shots)) { if (only && !only.split(",").includes(name)) continue; const t = Date.now(), said = await page.evaluate(shot), url = await page.evaluate(() => window.mine.picture()); fs.writeFileSync(path.join(out, `${name}.jpg`), Buffer.from(url.split(",")[1], "base64")); console.log(name, JSON.stringify(said ?? null), `${((Date.now() - t) / 1000).toFixed(1)} s`); }
await browser.close(); server.close();
