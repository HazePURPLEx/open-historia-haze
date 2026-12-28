/*! Open Historia — walks the test page for walking in a city through, as somebody at the keyboard would © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node scripts/space-age/walk-test/try.mjs <built folder> <folder for pictures> [year or place] [mars|liss]   (one, or all three years of Mars; LIST=1 also writes people-<world>.json, from a folder built with ALL=1)
import fs from "node:fs";
import http from "node:http";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url)), { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || "playwright"), [from, out, only, world = "mars"] = process.argv.slice(2), TYPES = { js: "text/javascript", html: "text/html", webp: "image/webp", json: "application/json" }, asked = new Set();
const server = http.createServer((ask, answer) => { const at = decodeURIComponent(ask.url.split("?")[0]), file = path.join(from, path.normalize(at === "/" ? "/index.html" : at)), type = TYPES[path.extname(file).slice(1)]; if (!fs.existsSync(file)) { console.log("missing", at); answer.statusCode = 404; return answer.end(); } if (at.startsWith("/assets/")) asked.add(at.slice(8)); answer.setHeader("content-type", type || "application/octet-stream"); return answer.end(fs.readFileSync(file)); }).listen(0); await new Promise((go) => { server.once("listening", go); });
fs.mkdirSync(out, { recursive: true }); const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
for (const year of only ? [only] : ["2022", "2028", "2066"]) {
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } }); page.on("pageerror", (e) => console.log("ERROR", e.message)); page.on("console", (m) => { if (m.type() === "error") console.log("ERROR", m.text().slice(0, 900)); }); const shot = (name) => page.screenshot({ path: path.join(out, `${year}-${name}.jpg`), type: "jpeg", quality: 88, timeout: 90000 });
  await page.goto(`http://127.0.0.1:${server.address().port}/`); await page.click(`#years [data-key="${year}"]`); await page.waitForFunction((y) => window.walked?.town?.key === y && window.walked.town.people, year, { timeout: 240000 }); await shot("0-start");
  // (Without a graphics card a picture takes a second or more, so the keys are tried on the lighter drawing, and in a small window.)
  await page.click('#fuller [data-key="false"]'); await page.setViewportSize({ width: 400, height: 300 }); await page.click("#go"); await page.waitForTimeout(1500); const state = () => page.evaluate(() => { const { me } = window.walked.town.walker; return { x: me.x, z: me.z, turn: me.turn, locked: window.walked.now.locked, walking: window.walked.now.walking, said: document.getElementById("fast").textContent }; }), before = await state();
  await page.keyboard.down("KeyW"); await page.waitForTimeout(4000); await page.keyboard.up("KeyW"); const after = await state(); console.log(year, "W walked", Math.hypot(after.x - before.x, after.z - before.z).toFixed(2), "m", JSON.stringify(after)); 
  await page.mouse.move(640, 360); await page.mouse.move(800, 380, { steps: 4 }); await page.waitForTimeout(800); console.log(year, "mouse turned", ((((await state()).turn - after.turn) * 180) / Math.PI).toFixed(1), "degrees"); await page.keyboard.press("Escape"); await page.waitForTimeout(600); console.log(year, "Esc stops:", !(await state()).walking, "|", await page.textContent("#told")); await page.close();
}
if (process.env.LIST) { const all = new Set([...(fs.existsSync(path.join(here, `people-${world}.json`)) ? JSON.parse(fs.readFileSync(path.join(here, `people-${world}.json`), "utf8")) : []), ...asked]); fs.writeFileSync(path.join(here, `people-${world}.json`), `${JSON.stringify([...all].sort(), null, 1)}\n`); console.log(all.size, "files", Math.round([...all].reduce((sum, file) => sum + fs.statSync(path.join(from, "assets", file)).size, 0) / 1048576), "MB"); }
await browser.close(); server.close();
