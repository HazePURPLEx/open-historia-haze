/*! Open Historia — plays the finds of a planet through on the ground of the game itself, with pictures © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// VITE_MADE_WORLDS=1 node scripts/space-age/land-test/build.mjs <folder>, then: node scripts/space-age/made-worlds/findsLand.mjs <folder> <folder for pictures> [<lng,lat> where he lands]
// Lands, gets out, and does everything there is to do, over the edge from one piece of the world to the next; then lands again with what was saved.
import fs from "node:fs";
import http from "node:http";
import { createRequire } from "node:module";
import path from "node:path";
import { placeAt } from "../../../src/runtime/space/places.js";

const bars = Object.fromEntries(["air", "warmth", "water", "life"].map((name, n) => [name, (placeAt("p:trappist-1:1").bars[n] ?? 0) / 100]));
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || "playwright"), [from, out, at = "20,8"] = process.argv.slice(2), [lng, lat] = at.split(",").map(Number), TYPES = { js: "text/javascript", html: "text/html", webp: "image/webp", jpg: "image/jpeg", json: "application/json", wasm: "application/wasm" };
const server = http.createServer((ask, answer) => { const to = decodeURIComponent(ask.url.split("?")[0]), file = path.join(from, path.normalize(to === "/" ? "/index.html" : to)); if (!fs.existsSync(file)) {  answer.statusCode = 404; return answer.end(); } answer.setHeader("content-type", TYPES[path.extname(file).slice(1)] || "application/octet-stream"); return answer.end(fs.readFileSync(file)); }).listen(0); await new Promise((go) => { server.once("listening", go); });
fs.mkdirSync(out, { recursive: true }); const wide = Number(process.env.WIDE) || 960, browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] }), page = await browser.newPage({ viewport: { width: wide, height: Math.round((wide * 9) / 16) } }); page.on("pageerror", (e) => console.log("ERROR", e.message, e.stack?.slice(0, 600))); page.on("console", (m) => { if (["error", "warning"].includes(m.type()) && !/Failed to load|GPU stall|ReadPixels/.test(m.text())) console.log(m.type(), m.text().slice(0, 900)); else if (m.type() === "log") console.log("  ", m.text()); });
const t0 = Date.now(), lap = (what) => console.log(`${((Date.now() - t0) / 1000).toFixed(0)} s`, what);
const shot = async (name, set = "") => { const url = await page.evaluate((how) => window.play.picture(how), set); fs.writeFileSync(path.join(out, `${name}.jpg`), Buffer.from(url.split(",")[1], "base64")); lap(name); };
await page.goto(`http://127.0.0.1:${server.address().port}/#still`); await page.waitForFunction(() => window.land);
const arrive = (kept) => page.evaluate(async ({ lng: a, lat: b, had, bars, more }) => {
  const { land } = window, { THREE, now } = land; now.full = false;
  const rules = { storm: { first: 60, calm: 95, again: 25, comes: 34, sets: 5, blows: 90, fades: 9 }, suit: { lasts: 45, mends: 9 }, push: true, blind: true, sleeps: true };
  await land.build({ place: "p:trappist-1:1", bars, city: land.cityOf({ ...land.AGES[2066], bars, plots: [] }), sun: { high: 30, way: 140 }, base: { key: "p:trappist-1:1", name: "Open ground", lng: a + more, lat: b }, rover: null, finds: { kind: "desert", had, rules } });
  const { landing, fly } = land; while (!landing.ready) { landing.prepare(30); await new Promise((go) => { setTimeout(go, 0); }); } fly.begin(); now.stage = "down"; const pos = had || { lng: a, lat: b }; const q = Math.PI / 180;
  const ball = new THREE.Vector3(Math.sin(pos.lng * q) * Math.cos(pos.lat * q), Math.sin(pos.lat * q), Math.cos(pos.lng * q) * Math.cos(pos.lat * q)).multiplyScalar(500); for (let n = 0; n < 900 && !landing.near(ball, 3); n += 1) await new Promise((go) => { setTimeout(go, 20); });
  let where = { ...pos, turn: 40 }; for (let n = 0; n < 6 && where; n += 1) { where = landing.stand(where, n > 0); for (let k = 0; k < 300 && where && !landing.near(ball, 3); k += 1) await new Promise((go) => { setTimeout(go, 20); }); }
  const rest = () => new Promise((go) => { setTimeout(go, 15); });
  window.play = { rest, said: [], tell() { const f = now.told?.finds; if (f) for (const one of f.cards) this.said.push(typeof one === "string" ? one : one.head); return f; },
    async go(s, each = 1 / 30, to = null) { for (let t = 0; t < s; t += each) { to?.(); const was = landing.walk.render; landing.walk.render = () => {}; land.picture(each); landing.walk.render = was; this.tell(); if (Math.round(t / each) % 20 === 0) await rest(); } },
    async picture() { for (let n = 0; n < 160; n += 1) { const { x, y, z } = landing.camera.position; landing.open.round({ x, y, z }, 2, 40); await rest(); if (n > 10 && !landing.open.wanted) break; } for (let n = 0; n < 2; n += 1) { land.picture(0.001); this.tell(); await rest(); } land.picture(0.001); return document.getElementById("space").toDataURL("image/jpeg", 0.92); } };
  return { stage: landing.state.stage, where };
}, { lng, lat, had: kept, bars, more: Number(process.env.MORE) || 0 });
lap(JSON.stringify(await arrive(null)));
const does = (what, ...more) => page.evaluate(what, ...more);
for (let n = 0; n < 40; n += 1) { const is = await does(async () => { const { land, play } = window, t = performance.now(); await play.go(1, 1 / 30); return { its: land.now.its || null, on: Boolean(land.now.told.finds), ms: Math.round(performance.now() - t) }; }); if (is.on || n % 10 === 9) lap(JSON.stringify(is)); if (is.on) break; }
lap("the finds are there"); await shot("1-in-the-ship");
const state = () => does(() => { const { land, play } = window, { landing } = land, { it, sheltered, places } = landing.finds, { me } = landing.walker || { me: landing.state.at }, f = land.now.told.finds, said = play.said.splice(0); return JSON.stringify({ storm: it.storm, left: Math.round(it.left), lit: it.lit, strain: +it.strain.toFixed(2), open: it.open, risen: +it.risen.toFixed(1), blown: it.blown, sheltered, me: [me.x, me.y, me.z].map(Math.round), hall: [places.hall.x, places.hall.z].map(Math.round), offer: f?.offer, aim: f?.aim, marks: f?.marks.map((m) => `${m.name} ${Math.round(m.far)}`), suit: f?.suit, said }); });
// Puts him `off` metres from something, on the side `way` degrees, looking at it (`high`: metres over its foot).
const puts = (name, off, way = 180, high = 1, n = 0) => does(async ([key, far, a, up, k]) => { const { landing } = window.land, { places } = landing.finds, one = Array.isArray(places[key]) ? places[key][k] : places[key], { me } = landing.walker, g = (a * Math.PI) / 180, lie = (x, z) => landing.finds.height(x, z); me.x = one.x + Math.sin(g) * far; me.z = one.z - Math.cos(g) * far; me.y = lie(me.x, me.z); me.vx = me.vz = 0; me.air = false; const dx = one.x - me.x, dz = one.z - me.z; me.turn = Math.atan2(dx, -dz); me.up = Math.atan2(one.y + up - (me.y + 1.7), far); await window.play.go(0.3); }, [name, off, way, high, n]);
const go = (s) => does((t) => window.play.go(t), s), till = async (what, most = 200) => { for (let t = 0; t < most; t += 2) { await go(2); if (await does((is) => window.land.landing.finds.it.storm === is, what)) return; } console.log("never", what); }, press = () => does(async () => { const did = window.land.landing.press(); await window.play.go(0.1); return did; });
const only = (process.env.ONLY || "").split(",").filter(Boolean), want = (name, set) => (only.length && !only.includes(name) ? null : shot(name, set));
await does(async () => { window.land.landing.goOut(); await window.play.go(4); }); lap(await state()); await want("2-out");
await puts("recorder", 1.6); lap(`recorder ${await press()} ${await state()}`); await puts("recorder", 16, 90); await want("3-crash");
await puts("star", 1.9); lap(`star ${await press()}`); await puts("star", 7, 120, 0); await want("4-star");
await puts("pillars", 14, 180, 3); await want("5-pillar"); await puts("pillars", 2.2); lap(`cold pillar ${await press()} ${await state()}`);
await puts("hall", 60, 90, 12); await till("comes"); await go(18); await want("6-wall"); await till("blows"); await go(5); lap(await state()); await want("7-storm");
for (const n of [0, 1, 2]) { await puts("pillars", 2, 120, 1, n); lap(`pillar ${n} ${await press()} ${await state()}`); if (n === 0) { await puts("pillars", 16, 120, 9, 0); await want("8-lit"); } }
await puts("hall", 22, 180, 4); await go(7); await want("9-rises"); await till("calm"); await go(12); lap(await state()); await puts("hall", 24, 180, 5); await want("10-hall");
await puts("hall", 1.2, 180, 1.5); lap(`clock ${await press()} ${await state()}`); await puts("hall", 4, 180, 6); await go(6); await want("11-inside");
// Back in his ship with it, and there again with what was saved.
lap(await does(async () => { const { land, play } = window, { landing } = land, { me } = landing.walker, { at } = landing.state; Object.assign(me, { x: at.x + 9, z: at.z }); await play.go(0.5); for (let a = 0; a < 6.3 && !landing.goIn(); a += 0.4) { Object.assign(me, { x: at.x + Math.cos(a) * 9, z: at.z + Math.sin(a) * 9 }); await play.go(0.1); } await play.go(4); return JSON.stringify({ mode: landing.mode, its: land.now.its, said: play.said.splice(0) }); }));
await browser.close(); server.close();
