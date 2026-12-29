/*! Open Historia — the test page for watching a world blown up: draws pictures of it one after the other © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node scripts/space-age/blast-test/shoot.mjs <built folder> <folder for pictures> <world> <seconds,seconds,… or from-to@pictures a second>
import fs from "node:fs";
import http from "node:http";
import { createRequire } from "node:module";
import path from "node:path";

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || "playwright"), [from, out, world = "mars", list = "0"] = process.argv.slice(2), TYPES = { js: "text/javascript", html: "text/html", webp: "image/webp", jpg: "image/jpeg" };
const server = http.createServer((ask, answer) => { const at = decodeURIComponent(ask.url.split("?")[0]), file = path.join(from, path.normalize(at === "/" ? "/index.html" : at)); if (!fs.existsSync(file)) { answer.statusCode = 404; return answer.end(); } answer.setHeader("content-type", TYPES[path.extname(file).slice(1)] || "application/octet-stream"); return answer.end(fs.readFileSync(file)); }).listen(0); await new Promise((go) => { server.once("listening", go); });
const wide = Number(process.env.WIDE) || 960, many = list.match(/^([\d.]+)-([\d.]+)@(\d+)$/), times = many ? Array.from({ length: Math.round((many[2] - many[1]) * many[3]) }, (_, n) => Number(many[1]) + n / many[3]) : list.split(",").map(Number); fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] }), page = await browser.newPage({ viewport: { width: wide, height: Math.round((wide * 9) / 16) } }); page.on("pageerror", (e) => console.log("ERROR", e.message)); page.on("console", (m) => { if (["error", "warning"].includes(m.type()) && !/Failed to load|GPU stall|ReadPixels/.test(m.text())) console.log(m.type(), m.text().slice(0, 1500)); });
await page.goto(`http://127.0.0.1:${server.address().port}/#still`); await page.waitForFunction(() => window.blow);
await page.evaluate(async (key) => { const { blow } = window; blow.now.world = key; await blow.build(); document.getElementById("pick").hidden = true; blow.fly.home(); blow.fly.begin(); blow.blast.begin(); }, world); let at = 0;
for (const [n, seconds] of times.entries()) {
  const t = Date.now(), url = await page.evaluate(([dt, ways]) => { const { blow } = window; Object.assign(blow.held, ways); blow.picture(dt); return document.getElementById("space").toDataURL("image/jpeg", 0.93); }, [seconds - at, JSON.parse(process.env.HELD || "{}")]); at = seconds;
  fs.writeFileSync(path.join(out, many ? `${String(n).padStart(5, "0")}.jpg` : `${world}-${seconds}.jpg`), Buffer.from(url.split(",")[1], "base64")); if (!many) console.log(world, seconds, `${((Date.now() - t) / 1000).toFixed(1)} s`);
}
await browser.close(); server.close();
