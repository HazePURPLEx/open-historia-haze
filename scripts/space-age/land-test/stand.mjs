/*! Open Historia — the test page for flying down to the ground: pictures from the eyes of somebody on foot, anywhere © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node scripts/space-age/land-test/stand.mjs <built folder> <folder for pictures> <shots.json> [names]
// `world` as in shoot.mjs, and `off`: [lng, lat, turn], where his ship stands. A shot: { x, z (from where he got out, in metres), turn, up (degrees), eye (so much higher than his own), clip: seconds, walk: true, spin: degrees a second, by: the animal he stands before }.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import { createRequire } from "node:module";
import path from "node:path";

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || "playwright"), [from, out, list, only] = process.argv.slice(2), TYPES = { js: "text/javascript", html: "text/html", webp: "image/webp", jpg: "image/jpeg", json: "application/json" };
const server = http.createServer((ask, answer) => { const file = path.join(from, path.normalize(decodeURIComponent(ask.url.split("?")[0]).replace(/^\/$/, "/index.html"))); if (!fs.existsSync(file)) { answer.statusCode = 404; return answer.end(); } answer.setHeader("content-type", TYPES[path.extname(file).slice(1)] || "application/octet-stream"); return answer.end(fs.readFileSync(file)); }).listen(0); await new Promise((go) => { server.once("listening", go); });
const { world, shots } = JSON.parse(fs.readFileSync(list, "utf8")), wide = Number(process.env.WIDE) || 1280, high = Math.round((wide * 9) / 16); fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] }), page = await browser.newPage({ viewport: { width: wide, height: high } }); page.on("pageerror", (e) => console.log("ERROR", e.message)); page.on("console", (m) => { if (["error", "warning"].includes(m.type()) && !/Failed to load|GPU stall|ReadPixels|parallel_shader/.test(m.text())) console.log(m.type(), m.text().slice(0, 1500)); });
await page.goto(`http://127.0.0.1:${server.address().port}/#still`); await page.waitForFunction(() => window.land);
console.log(await page.evaluate(async ({ place, bars, base, sun, off, home = "" }) => {
  const { land } = window, age = { ...land.AGES[2066], bars }, t0 = performance.now(); await land.build({ place, bars, city: land.cityOf(age), base, sun, home }); while (!land.landing.ready) { land.landing.prepare(20); await new Promise((go) => { setTimeout(go, 0); }); }
  const { landing } = land; land.now.stage = "down"; landing.stand({ lng: off[0], lat: off[1], turn: off[2] || 0 }); land.picture(0.001); if (!landing.goOut()) return `nowhere to land: ${landing.state.stage}`; const wait = () => new Promise((go) => { setTimeout(go, 5); });
  window.settle = async () => { for (let n = 0; n < 6000 && landing.open.wanted; n += 1) { const { me } = landing.walker; landing.open.round({ x: me.x, y: me.y + 1.7, z: me.z }, 2, 40); await wait(); } }; for (let n = 0; n < 30 && landing.mode !== "foot"; n += 1) land.picture(0.4); window.door = { ...landing.walker.me }; return `made in ${Math.round(performance.now() - t0)} ms`;
}, world));
if (process.env.ASK) console.log(await page.evaluate(process.env.ASK));
for (const [name, shot] of Object.entries(shots)) {
  if (only && !only.split(",").includes(name)) continue; const t = Date.now(), many = shot.clip ? shot.clip * 24 : 1;
  const said = await page.evaluate(async ({ x = 0, z = 0, turn = null, up = 0, eye = 0, by = "" }) => { const { land, door } = window, { landing } = land, { me } = landing.walker; Object.assign(me, { x: door.x + x, z: door.z + z, vx: 0, vz: 0, up: (up * Math.PI) / 180, turn: turn === null ? door.turn : (turn * Math.PI) / 180 }); if (by) { landing.wild.moves(1, me.x, me.z); const one = landing.wild.beasts.filter(({ name }) => name === by).map((each) => [Math.hypot(each.x - me.x, each.z - me.z), each]).sort((p, q) => p[0] - q[0])[0]?.[1]; if (!one) return `no ${by} there`; const way = one.turn + 0.7, far = one.long * 1.1 + 2; Object.assign(me, { x: one.x + Math.sin(way) * far, z: one.z + Math.cos(way) * far, turn: Math.atan2(-Math.sin(way), Math.cos(way)) }); } for (let n = 0; n < 2; n += 1) { for (let k = 0; k < 12; k += 1) landing.walker.step(0.2); await window.settle(); } land.picture(0.0001); me.y += eye; me.air = eye > 0; return `at ${me.x.toFixed(0)} ${me.y.toFixed(1)} ${me.z.toFixed(0)}`; }, shot);
  for (let n = 0; n < many; n += 1) { const url = await page.evaluate(({ dt, walk, spin }) => { const { land } = window; land.held.ahead = Boolean(walk); land.landing.walker.me.turn += spin * dt; land.picture(dt); return document.getElementById("space").toDataURL("image/jpeg", 0.93); }, { dt: many > 1 ? 1 / 24 : 0.0001, walk: shot.walk || 0, spin: ((shot.spin || 0) * Math.PI) / 180 }); fs.writeFileSync(path.join(out, many > 1 ? `${name}-${String(n).padStart(4, "0")}.jpg` : `${name}.jpg`), Buffer.from(url.split(",")[1], "base64")); }
  if (many > 1) execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-framerate", "24", "-i", path.join(out, `${name}-%04d.jpg`), "-pix_fmt", "yuv420p", "-crf", "18", path.join(out, `${name}.mp4`)]); console.log(name, said, `${((Date.now() - t) / 1000).toFixed(1)} s`);
}
await browser.close(); server.close();
