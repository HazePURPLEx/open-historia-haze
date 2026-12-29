/*! Open Historia — the test page for flying down to the ground: draws single pictures of the way © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node scripts/space-age/land-test/shoot.mjs <built folder> <folder for pictures> <shots.json> [names]
// A shot: { at: [x, y, z] and to: [x, y, z] in metres from the middle of the city, or down: seconds flown from space, more: extra settings, lay: so many pictures of 0.3 seconds first, until the ground lies there (with quick: 0 the ship stays about where it is) }.
import fs from "node:fs";
import http from "node:http";
import { createRequire } from "node:module";
import path from "node:path";

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || "playwright"), [from, out, list, only] = process.argv.slice(2), TYPES = { js: "text/javascript", html: "text/html", webp: "image/webp", jpg: "image/jpeg", json: "application/json" };
const server = http.createServer((ask, answer) => { const at = decodeURIComponent(ask.url.split("?")[0]), file = path.join(from, path.normalize(at === "/" ? "/index.html" : at)); if (!fs.existsSync(file)) { answer.statusCode = 404; return answer.end(); } answer.setHeader("content-type", TYPES[path.extname(file).slice(1)] || "application/octet-stream"); return answer.end(fs.readFileSync(file)); }).listen(0); await new Promise((go) => { server.once("listening", go); });
const { world = {}, shots } = JSON.parse(fs.readFileSync(list, "utf8")), wide = Number(process.env.WIDE) || 960, high = Math.round((wide * 9) / 16); fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] }), page = await browser.newPage({ viewport: { width: wide, height: high } }); page.on("pageerror", (e) => console.log("ERROR", e.message)); page.on("console", (m) => { if (["error", "warning"].includes(m.type()) && !/Failed to load|GPU stall|ReadPixels/.test(m.text())) console.log(m.type(), m.text().slice(0, 1500)); });
await page.goto(`http://127.0.0.1:${server.address().port}/#still`); await page.waitForFunction(() => window.land);
console.log(await page.evaluate(async ({ place, bars, plots, towers, base, sun, ship, home }) => { const { land } = window; if (ship) land.now.ship = ship; const t0 = performance.now(), age = { ...land.AGES[2066], ...(bars ? { bars } : {}), ...(plots ? { plots: land.AGES[plots].plots, towers: Boolean(towers) } : {}) }; await land.build({ place, bars: age.bars, city: land.cityOf(age), ...(base ? { base } : {}), ...(sun ? { sun } : {}), ...(home ? { home } : {}) }); const t1 = performance.now(); let longest = 0, own = 0; while (!land.landing.ready) { const a = performance.now(); land.landing.prepare(0.01); const b = performance.now() - a; own += b; longest = Math.max(longest, b); await new Promise((go) => { setTimeout(go, 0); }); } return `space ${Math.round(t1 - t0)} ms, ground ${Math.round(own)} ms in ${land.landing.steps} steps, the longest ${Math.round(longest)} ms`; }, world));
for (const [name, shot] of Object.entries(shots)) {
  if (only && !only.split(",").includes(name)) continue; const t = Date.now();
  const url = await page.evaluate(async (one) => {
    const { land } = window, { landing, fly, THREE, held, pointer } = land, V = (a) => new THREE.Vector3(...a); fly.begin(); if (one.space) { land.now.stage = "space"; land.picture(0); return document.getElementById("space").toDataURL("image/jpeg", 0.93); }
    const { site } = landing, eye = V(one.at), turn = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(eye, V(one.to), new THREE.Vector3(0, 1, 0))); Object.assign(fly.state, { at: site.there(eye), turn: site.turnThere(turn), way: site.wayThere(V([0, 0, -1]).applyQuaternion(turn).multiplyScalar(one.quick ?? eye.y * 0.3)), burn: one.burn ?? 0.62 }); fly.look.copy(fly.state.turn);
    landing.begin(); land.now.stage = "down"; Object.assign(landing.state, { heat: one.heat || 0, legs: one.legs || 0 }); if (one.landed) { landing.state.stage = "landed"; landing.state.spot = { x: eye.x, y: 0, z: eye.z }; landing.state.burn = 0; landing.state.legs = 1; land.picture(0.001); if (one.out) { landing.goOut(); for (let n = 0; n < 3; n += 1) land.picture(one.out === true ? 1 : one.out / 3); } }
    for (let n = 0; n < (one.lay || 0); n += 1) { land.picture(0.3); await new Promise((go) => { setTimeout(go, 60); }); } Object.assign(held, one.held || {}); Object.assign(pointer, { x: 0, y: 0 }); const told = land.picture(0.001); if (one.marks) { land.mark(told); land.say(told); } return document.getElementById("space").toDataURL("image/jpeg", 0.93);
  }, shot);
  fs.writeFileSync(path.join(out, `${name}.jpg`), Buffer.from(url.split(",")[1], "base64")); console.log(name, `${((Date.now() - t) / 1000).toFixed(1)} s`);
}
await browser.close(); server.close();
