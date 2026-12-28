/*! Open Historia — photographs the inside of a ship © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node scripts/space-age/crew-test/shoot.mjs <built folder> <folder for pictures> <views, as JSON or a file of it> [width height ratio] [people]
// A view: { name, x, z, turn, up, fov, put: { id: spot }, crew: { id: what is changed }, talk: id, line, hire, fight: seconds into it, news: [text], bare: without what is written over it }
import fs from "node:fs";
import http from "node:http";
import { createRequire } from "node:module";
import path from "node:path";

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || "playwright"), [from, out, given, w = "1280", h = "720", ratio = "1", people = "0"] = process.argv.slice(2), TYPES = { js: "text/javascript", css: "text/css", html: "text/html", webp: "image/webp", json: "application/json" };
const server = http.createServer((ask, answer) => { const at = decodeURIComponent(ask.url.split("?")[0]), file = path.join(from, path.normalize(at === "/" ? "/index.html" : at)); if (!fs.existsSync(file)) { answer.statusCode = 404; return answer.end(); } answer.setHeader("content-type", TYPES[path.extname(file).slice(1)] || "application/octet-stream"); return answer.end(fs.readFileSync(file)); }).listen(0); await new Promise((go) => { server.once("listening", go); });
fs.mkdirSync(out, { recursive: true }); const views = JSON.parse(given.startsWith("[") ? given : fs.readFileSync(given, "utf8")), browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] }), page = await browser.newPage({ viewport: { width: Number(w), height: Number(h) }, deviceScaleFactor: Number(ratio) });
page.setDefaultTimeout(200000); page.on("pageerror", (e) => console.log("ERROR", e.message)); page.on("console", (m) => { if (["error", "warning"].includes(m.type()) && !m.text().includes("Failed to load") && !m.text().includes("GPU stall")) console.log(m.type(), m.text().slice(0, 1500)); });
const began = Date.now(); await page.goto(`http://127.0.0.1:${server.address().port}/`); await page.waitForFunction("window.crewed?.build"); await page.evaluate((many) => { window.crewed.still = true; window.crewed.ratio = 9; window.crewed.game.current.crew.length = Math.min(4, many); void window.crewed.build(); }, Number(people)); await page.waitForSelector(".happens"); console.log("ready", Date.now() - began);
for (const view of views) {
  await page.evaluate((v) => {
    const { it, now, game, draw, talkTo, close, setOpen, put, fight } = window.crewed, { ship, about, crew, walker } = it.current; close(); if (v.crew) put(game.current.crew.map((one) => ({ ...one, ...v.crew[one.id] }))); if (v.news) game.current.news = v.news.map((text, n) => ({ text, n })); for (const [id, spot] of Object.entries(v.put || {})) { const one = about.folk.find((o) => o.id === id); one.way = []; about.put(one, spot); } for (const one of about.folk) one.stays = 99;
    for (let n = 0; n < 2; n += 1) { about.step(0); crew.step(1, about.folk); } Object.assign(walker.me, { x: v.x, z: v.z, turn: v.turn || 0, up: v.up || 0 }); now.current.fov = v.fov || 65; if (v.talk) { talkTo(about.folk.find(({ id }) => id === v.talk)); window.crewed.ratio = 0.2; window.crewed.size(); for (let n = 0; n < 5; n += 1) draw(0.5); window.crewed.ratio = 9; window.crewed.size(); } if (v.line) setOpen({ talk: v.talk, line: v.line }); if (v.hire) { game.current.crew = game.current.crew.slice(0, 1); setOpen({ hire: true }); } if (v.fight) { fight(); now.current.fight.at = v.fight; if (v.news) game.current.news = v.news.map((text, n) => ({ text, n })); } document.getElementById("over").style.display = v.bare ? "none" : ""; draw(0.02);
  }, view); await page.waitForTimeout(60);
  await page.screenshot({ path: path.join(out, `${view.name}.jpg`), type: "jpeg", quality: 92 }); console.log(view.name, Date.now() - began);
}
await browser.close(); server.close();
