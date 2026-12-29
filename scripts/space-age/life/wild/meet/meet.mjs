/*! Open Historia — the test page for the animals of other worlds: pictures and short films of them © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node scripts/space-age/life/wild/meet/meet.mjs <folder for the page> <folder for pictures> <shots.mjs> [names]      BUILD=0: the page is there already. WIDE, FAST (pictures a second, 24)
// shots.mjs: { world: as in land-test/stand.mjs, shots: { name: { seconds: 0 for one picture, begin: at what second, beasts: [[kind, metres long, id]], act: (t, dt, window) => what goes on: it puts the animals and moves window.land.landing.walker.me } } }. `act` runs in the page.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { build } from "esbuild";

const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, "../../../../.."), [from, out, list, only] = process.argv.slice(2), fast = Number(process.env.FAST) || 24, wide = Number(process.env.WIDE) || 1280, high = Math.round((wide * 9) / 16), TYPES = { js: "text/javascript", html: "text/html", webp: "image/webp", jpg: "image/jpeg", json: "application/json" };
if (process.env.BUILD !== "0") { execFileSync("node", [path.join(root, "scripts/space-age/land-test/build.mjs"), from], { stdio: "inherit" }); await build({ entryPoints: [path.join(here, "page.js")], outfile: path.join(from, "page.js"), bundle: true, format: "esm", target: "es2022", define: { "import.meta.env": JSON.stringify({ BASE_URL: "./" }) }, alias: { ship: path.join(root, "src/Game/Space/fly/ships.js") }, nodePaths: [path.join(root, "node_modules")], logLevel: "warning" }); }
const { world, shots } = (await import(pathToFileURL(path.resolve(list)))).default, { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || "playwright"); fs.mkdirSync(out, { recursive: true });
const server = http.createServer((ask, answer) => { const file = [from, path.join(root, "public")].map((dir) => path.join(dir, path.normalize(decodeURIComponent(ask.url.split("?")[0]).replace(/^\/$/, "/index.html")))).find((one) => fs.existsSync(one)); if (!file) { answer.statusCode = 404; return answer.end(); } answer.setHeader("content-type", TYPES[path.extname(file).slice(1)] || "application/octet-stream"); return answer.end(fs.readFileSync(file)); }).listen(0); await new Promise((go) => { server.once("listening", go); });
const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] }), page = await browser.newPage({ viewport: { width: wide, height: high } }); page.on("pageerror", (e) => console.log("ERROR", e.message)); page.on("console", (m) => { if (["error", "warning"].includes(m.type()) && !/Failed to load|GPU stall|ReadPixels|parallel_shader/.test(m.text())) console.log(m.type(), m.text().slice(0, 1500)); });
await page.goto(`http://127.0.0.1:${server.address().port}/#still`); await page.waitForFunction(() => window.goThere); let t0 = Date.now(); console.log(await page.evaluate((w) => window.goThere(w), world), Date.now() - t0, "ms");
for (const [name, shot] of Object.entries(shots)) {
  if (only && !only.split(",").includes(name)) continue; t0 = Date.now(); const many = Math.max(1, Math.round((shot.seconds || 0) * fast)), begin = shot.begin || 0;
  await page.evaluate(async ({ act, beasts, begin: at }) => { for (const one of window.beasts.values()) one.holds.visible = false; for (const row of beasts) (await window.bringBeast(...row)).holds.visible = true; window.act = (0, eval)(`(${act})`); for (let n = 0; n < 30; n += 1) window.act(at - (30 - n) / 30, 1 / 30, window); window.act(at, 1e-4, window); await window.settle(); window.land.picture(1e-4); }, { act: shot.act.toString(), beasts: shot.beasts, begin });
  for (let n = 0; n < many; n += 1) { const url = await page.evaluate(({ t, dt }) => { window.act(t, dt, window); const { me } = window.land.landing.walker, keep = { ...me }; window.land.picture(dt); Object.assign(me, keep); return document.getElementById("space").toDataURL("image/jpeg", 0.94); }, { t: begin + n / fast, dt: 1 / fast }); fs.writeFileSync(path.join(out, many > 1 ? `${name}-${String(n).padStart(4, "0")}.jpg` : `${name}.jpg`), Buffer.from(url.split(",")[1], "base64")); }
  console.log(name, many, `${((Date.now() - t0) / 1000).toFixed(1)} s`);
}
await browser.close(); server.close();
