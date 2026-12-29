/*! Open Historia — the glass world, a trial for its look: draws the pictures © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node scripts/space-age/glass-look/shoot.mjs <folder for pictures> [names] ; WIDE=960 for a smaller one. The views: views.json
import fs from "node:fs";
import http from "node:http";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const here = path.dirname(fileURLToPath(import.meta.url)), [out, only] = process.argv.slice(2), wide = Number(process.env.WIDE) || 1920, { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || "playwright"); fs.mkdirSync(out, { recursive: true });
const { outputFiles: [page_] } = await build({ entryPoints: [path.join(here, "page.js")], bundle: true, format: "esm", write: false, logLevel: "warning" }), FILES = { "/": ["text/html", "<!doctype html><script type=module src=page.js></script>"], "/page.js": ["text/javascript", page_.text], "/bands.png": ["image/png", fs.readFileSync(path.join(here, "bands.png"))] };
const server = http.createServer((ask, answer) => { const it = FILES[ask.url]; if (!it) { answer.statusCode = 404; return answer.end(); } answer.setHeader("content-type", it[0]); return answer.end(it[1]); }).listen(0); await new Promise((go) => { server.once("listening", go); });
const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] }), views = JSON.parse(fs.readFileSync(path.join(here, "views.json"), "utf8"));
for (const [name, view] of Object.entries(views)) {
  if (only && !only.split(",").includes(name)) continue; const t = Date.now(), page = await browser.newPage(); page.on("pageerror", (e) => console.log("ERROR", e.message.slice(0, 1500))); page.on("console", (m) => { if (["error", "warning"].includes(m.type()) && !/GPU stall|ReadPixels|favicon|404/.test(m.text())) console.log(m.text().slice(0, 1800)); }); page.setDefaultTimeout(600000);
  await page.goto(`http://127.0.0.1:${server.address().port}/`); await page.waitForFunction(() => window.ready); const url = await page.evaluate(([v, w, over]) => window.draw[v.what]({ ...v, w, h: Math.round((w * 9) / 16), over }), [view, wide, Number(process.env.OVER) || 2]);
  fs.writeFileSync(path.join(out, `${name}.png`), Buffer.from(url.split(",")[1], "base64")); console.log(name, `${((Date.now() - t) / 1000).toFixed(1)} s`); await page.close();
}
await browser.close(); server.close();
