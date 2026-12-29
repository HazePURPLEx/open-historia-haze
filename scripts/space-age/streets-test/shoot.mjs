/*! Open Historia — pictures of a real town as he sees it after landing © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// First `node scripts/space-age/land-test/build.mjs <folder>`. Then: node scripts/space-age/streets-test/shoot.mjs <built folder> <folder for pictures> <shots.json> [names]
// The list: { at: [lng, lat], sun: { high, way }, shots: { name: { at: [lng, lat], eye (so much higher than his own), turn, up (degrees) } } }. Several of them run beside each other.
// TILES=<folder>: the pieces of the map are taken from <folder>/14/x/y.pbf and not from the internet. WIDE: how wide the picture is; RATIO: how many points to one of its own.
import fs from "node:fs";
import http from "node:http";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../.."), { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || "playwright"), [from, out, list, only] = process.argv.slice(2), TYPES = { js: "text/javascript", html: "text/html", webp: "image/webp", jpg: "image/jpeg", json: "application/json" };
const server = http.createServer((ask, answer) => { const name = path.normalize(decodeURIComponent(ask.url.split("?")[0]).replace(/^\/$/, "/index.html")), file = [path.join(from, name), path.join(root, "public", name), path.join(root, "public/scene-maker", name)].find((one) => fs.existsSync(one)); if (!file) { answer.statusCode = 404; return answer.end(); } answer.setHeader("content-type", TYPES[path.extname(file).slice(1)] || "application/octet-stream"); return answer.end(fs.readFileSync(file)); }).listen(0); await new Promise((go) => { server.once("listening", go); });
const { at, sun, shots } = JSON.parse(fs.readFileSync(list, "utf8")), wide = Number(process.env.WIDE) || 1280, high = Math.round((wide * 9) / 16), tiles = process.env.TILES; fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] }), context = await browser.newContext({ viewport: { width: wide, height: high }, deviceScaleFactor: Number(process.env.RATIO) || 1 });
if (tiles) await context.route("https://tiles.openfreemap.org/**", (route) => { const name = route.request().url().match(/\/(14\/\d+\/\d+)\.pbf/)?.[1], headers = { "access-control-allow-origin": "*" }; if (!name) return route.fulfill({ headers, json: { tiles: ["https://tiles.openfreemap.org/planet/test/{z}/{x}/{y}.pbf"] } }); const file = path.join(tiles, `${name}.pbf`); return fs.existsSync(file) ? route.fulfill({ headers, contentType: "application/x-protobuf", body: fs.readFileSync(file) }) : route.fulfill({ headers, status: 404 }); });
const page = await context.newPage(); page.setDefaultTimeout(280000); page.on("pageerror", (e) => console.log("ERROR", e.message)); page.on("console", (m) => { if (["error", "warning"].includes(m.type()) && !/Failed to load|GPU stall|ReadPixels|parallel_shader/.test(m.text())) console.log(m.type(), m.text().slice(0, 1800)); });
await page.goto(`http://127.0.0.1:${server.address().port}/#still`); await page.waitForFunction(() => window.land);
console.log(await page.evaluate(async ({ at, sun }) => {
  const { land } = window, t0 = performance.now(), bars = { air: 1, warmth: 0.75, water: 0.62, life: 1 }, city = land.cityOf({ ...land.AGES[2066], plots: [], bars }); await land.build({ place: "earth", bars, city, base: { key: "base", name: "There", lng: at[0], lat: at[1] }, sun }); while (!land.landing.ready) { land.landing.prepare(20); await new Promise((go) => { setTimeout(go, 0); }); } land.now.stage = "down"; window.ball = 1000; land.landing.stand({ lng: at[0], lat: at[1], turn: 0 }); land.picture(0.001); if (!land.landing.goOut()) return `nowhere to land: ${land.landing.state.stage}`; for (let n = 0; n < 30 && land.landing.mode !== "foot"; n += 1) land.picture(0.4); return `made in ${Math.round(performance.now() - t0)} ms`;
}, { at, sun }));
for (const [name, shot] of Object.entries(shots)) {
  if (only && !only.split(",").includes(name)) continue; const t = Date.now();
  const said = await page.evaluate(async ({ at, eye = 0, turn = 0, up = 0 }) => {
    const { land } = window, { landing } = land, { me } = landing.walker, RAD = Math.PI / 180, wait = () => new Promise((go) => { setTimeout(go, 10); }), t0 = performance.now(), ball = window.ball, there = new land.THREE.Vector3(Math.sin(at[0] * RAD) * Math.cos(at[1] * RAD), Math.sin(at[1] * RAD), Math.cos(at[0] * RAD) * Math.cos(at[1] * RAD)).multiplyScalar(ball);
    const put = () => { const p = landing.site.here(there); Object.assign(me, { x: p.x, z: p.z, vx: 0, vz: 0, up: up * RAD, turn: turn * RAD }); }; put(); me.y += 400; land.picture(0.0001); put(); let n = 0;
    for (; n < 2600; n += 1) { const e = { x: me.x, y: me.y + 1.7, z: me.z }, a = landing.open.round(e, eye + 2, 40), b = landing.streets.round(e, eye + 2, 9); if (!a && !b && n > 3 && (eye > 10 || landing.streets.folk?.all.length > 8 || performance.now() - t0 > 75000)) break; await wait(); }
    window.land.picture(0.0001); { const deck = landing.streets.deck(me.x, me.z, 1e6); me.y = deck > -1e9 ? deck : -900; } me.air = false; for (let k = 0; k < 12; k += 1) landing.walker.step(0.2); land.picture(0.0001); me.y += eye; me.air = eye > 0; land.picture(0.0001); return `${Math.round(performance.now() - t0)} ms, at ${me.x.toFixed(0)} ${me.y.toFixed(1)} ${me.z.toFixed(0)}, ${landing.streets.size} pieces, ${land.renderer.info.render.triangles} triangles, ${n} rounds`;
  }, shot);
  const url = await page.evaluate(() => { window.land.picture(0.0001); return document.getElementById("space").toDataURL("image/jpeg", 0.92); }); fs.writeFileSync(path.join(out, `${name}.jpg`), Buffer.from(url.split(",")[1], "base64")); console.log(name, said, `${((Date.now() - t) / 1000).toFixed(1)} s`);
}
await browser.close(); server.close();
