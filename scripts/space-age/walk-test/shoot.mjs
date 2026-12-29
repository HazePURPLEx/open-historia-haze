/*! Open Historia — photographs or films the test page for walking in a city © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node scripts/space-age/walk-test/shoot.mjs <folder> [names, as a pattern] [first until]   (the pictures of shots.json; with first and until, those pictures of its walk)
// SHIPS: src/Game/Space/fly/ships.js of the flying branch, for the ship on the pad. PLAYWRIGHT: where playwright is, if not where node finds it.
import fs from "node:fs";
import http from "node:http";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, "../../.."), { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || "playwright"), [out = "walk-shots", names = "", first, until] = process.argv.slice(2);
const none = path.join(here, "no-ship.js"), js = (await build({ entryPoints: [path.join(here, "page.js")], bundle: true, format: "esm", write: false, define: { "import.meta.env": "undefined" }, alias: { ship: process.env.SHIPS ? path.resolve(process.env.SHIPS) : none }, nodePaths: [path.join(root, "node_modules")], logLevel: "warning" })).outputFiles[0].text;
const TYPES = { js: "text/javascript", webp: "image/webp", bin: "application/octet-stream", json: "application/json" };
const server = http.createServer((ask, answer) => { const at = decodeURIComponent(ask.url.split("?")[0]); if (at === "/page.js") { answer.setHeader("content-type", TYPES.js); return answer.end(js); } if (at === "/") { answer.setHeader("content-type", "text/html"); return answer.end('<body><canvas id="c"></canvas><script type="module" src="/page.js"></script>'); } const file = path.join(root, at.startsWith("/space-age/") ? "public" : "public/scene-maker", path.normalize(at)); if (/^\/(assets|space-age)\//.test(at) && fs.existsSync(file)) { answer.setHeader("content-type", TYPES[at.split(".").pop()] || "application/octet-stream"); return answer.end(fs.readFileSync(file)); } answer.statusCode = 404; return answer.end(); }).listen(0);
await new Promise((go) => { server.once("listening", go); });
fs.mkdirSync(out, { recursive: true }); const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] }), keep = (name, url) => fs.writeFileSync(path.join(out, `${name}.jpg`), Buffer.from(url.split(",")[1], "base64"));
for (const one of JSON.parse(fs.readFileSync(path.join(here, "shots.json"), "utf8")).filter((each) => new RegExp(names).test(each.name))) {
  const page = await browser.newPage(); page.on("pageerror", (e) => console.log(e.message)); page.on("console", (m) => { if (m.type() === "error" && !m.text().includes("Failed to load resource")) console.log(m.text().slice(0, 2000)); });
  await page.goto(`http://127.0.0.1:${server.address().port}/`); await page.waitForFunction("window.ready"); const { url, said } = await page.evaluate((shot) => window.shoot(shot), one); console.log(one.name, JSON.stringify(said));
  if (until) for (let n = Number(first); n < Number(until); n += 6) (await page.evaluate(([a, b]) => window.film(a, b), [n, Math.min(Number(until), n + 6)])).forEach((each, k) => keep(`${one.name}-${String(n + k).padStart(4, "0")}`, each)); else keep(one.name, url);
  await page.close();
}
await browser.close(); server.close();
