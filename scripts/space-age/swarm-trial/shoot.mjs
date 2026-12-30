/*! Open Historia — photographs and measures the trial battle against the swarm © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node scripts/space-age/swarm-trial/shoot.mjs <folder> <scenes.json or a scene as JSON> [wide] [high]
// A scene: { name, many, seconds, held, turn, up, x, z, gun, last, play }: the battle goes on for so many seconds by the clock of the battle, then one picture is drawn.
import fs from "node:fs";
import http from "node:http";
import { createRequire } from "node:module";
import os from "node:os";
import path from "node:path";
import { make } from "./build.mjs";

const TYPES = { js: "text/javascript", webp: "image/webp", bin: "application/octet-stream", html: "text/html" };
export const open = async (dir, { wide = 1280, high = 720, ratio = 1, touch = false } = {}) => {
  const server = http.createServer((ask, answer) => { const file = path.join(dir, path.normalize(decodeURIComponent(ask.url.split("?")[0])).replace(/\/$/, "/index.html")); if (!fs.existsSync(file)) { answer.statusCode = 404; return answer.end(); } answer.setHeader("content-type", TYPES[file.split(".").pop()] || "application/octet-stream"); return answer.end(fs.readFileSync(file)); }).listen(0); await new Promise((go) => { server.once("listening", go); });
  const browser = await createRequire(import.meta.url)("playwright").chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] }), page = await browser.newPage({ viewport: { width: wide, height: high }, deviceScaleFactor: ratio, hasTouch: touch, isMobile: touch }); page.setDefaultTimeout(300000);
  page.on("pageerror", (e) => console.log("ERROR", e.message, e.stack?.slice(0, 600))); page.on("console", (m) => { if (["error", "warning"].includes(m.type()) && !/GPU stall|ReadPixels/.test(m.text())) console.log(m.text().slice(0, 1500)); }); page.on("requestfailed", (r) => console.log("not fetched", r.url()));
  await page.goto(`http://127.0.0.1:${server.address().port}/`); await page.waitForFunction("!document.getElementById('go').disabled || document.getElementById('go').textContent.startsWith('This device')"); return { page, close: async () => { await browser.close(); server.close(); } };
};
/** A whole battle fought by a simple hand that shoots at the nearest: how it ends. */
export const whole = (page, one) => page.evaluate(({ many, walks }) => {
  const { battle, walker, swarm, held, step, fight } = window.trial, { me } = walker; fight(many); const waves = [], ms = []; let steps = 0; let wave = -1;
  while (battle.now.stage !== "over" && steps < 60 * 400) {
    const { one, top } = swarm; let best = -1, near = 1e9, close = 0; for (let i = 0; i < top; i += 1) if (one.state[i] > 0 && one.state[i] < 5) { const d = Math.hypot(one.x[i] - me.x, one.z[i] - me.z) - (one.kind[i] === 2 ? 5 : 0); if (d < 9) close += 1; if (d < near) { near = d; best = i; } }
    Object.assign(held, { fire: false, load: false, ahead: false, back: false, left: false, right: false, fast: false }); if (best >= 0) { const dx = one.x[best] - me.x, dz = one.z[best] - me.z, dy = one.y[best] + one.size[best] * 0.35 - me.y - 1.68, to = Math.atan2(dx, -dz), off = Math.atan2(Math.sin(to - me.turn), Math.cos(to - me.turn)); me.turn += Math.max(-0.12, Math.min(0.12, off * 0.35)); me.up += (Math.atan2(dy, Math.hypot(dx, dz)) - me.up) * 0.3; const kind = near > 16 && near < 60 && battle.guns.launcher.loaded && steps % 400 < 90 ? "launcher" : near < 11 && battle.guns.shotgun.loaded > 1 && close < 14 ? "shotgun" : "rifle"; if (steps % 30 === 0) battle.draw(kind); held.fire = Math.abs(off) < 0.12 && near < 70 && (battle.gun.arm.auto || steps % 2 === 0); held.back = walks && near < 14; }
    const t0 = performance.now(); step(1 / 60); ms.push(performance.now() - t0); steps += 1; if (battle.now.wave !== wave) { wave = battle.now.wave; waves.push(Math.round(battle.now.seconds)); }
  }
  ms.sort((a, b) => a - b); return { many, won: battle.now.won, wave: battle.now.wave + 1, killed: battle.now.killed, seconds: Math.round(battle.now.seconds), most: battle.now.most, began: waves, ms: [0.5, 0.95, 0.99, 1].map((p) => +ms[Math.min(ms.length - 1, Math.floor(ms.length * p))].toFixed(1)) };
}, one);
/** One scene, in the page. */
export const scene = (page, one) => page.evaluate(async (s) => {
  const { it, battle, walker, swarm, crowd, held, step, fight, tellAll } = window.trial, { me } = walker; document.getElementById("hud").hidden = Boolean(s.bare); document.getElementById("begin").hidden = true; document.getElementById("told").hidden = Boolean(s.quiet);
  if (!s.on) { fight(s.many || 300); if (s.wave !== undefined) { battle.now.wave = s.wave - 1; } battle.now.next = 0; } if (s.x !== undefined) { me.x = s.x; me.z = s.z; me.y = it.ground(s.x, s.z); } if (s.gun) battle.draw(s.gun); if (s.turn !== undefined) me.turn = s.turn; if (s.up !== undefined) me.up = s.up;
  const t0 = performance.now(); let frames = 0; const aims = () => { const { one, top } = swarm; let best = -1, near = 1e9; for (let i = 0; i < top; i += 1) if (one.state[i] > 0 && one.state[i] < 5) { const d = Math.hypot(one.x[i] - me.x, one.z[i] - me.z) - (one.kind[i] === 2 ? 4 : 0); if (d < near && d > (s.gun === "launcher" ? 9 : 0)) { near = d; best = i; } } if (best >= 0) { const dx = one.x[best] - me.x, dz = one.z[best] - me.z, dy = one.y[best] + one.size[best] * 0.4 - me.y - 1.68, to = Math.atan2(dx, -dz); me.turn += Math.atan2(Math.sin(to - me.turn), Math.cos(to - me.turn)) * 0.25; me.up += (Math.atan2(dy, Math.hypot(dx, dz)) - me.up) * 0.3; } return near; };
  const go = (seconds, keys) => { for (let t = 0; t < seconds - 1e-6; t += 1 / 30) { Object.assign(held, { fire: false, aim: false, ahead: false, back: false, left: false, right: false, fast: false }, keys); if (s.robot) { const near = aims(); held.fire = near < (s.range || 45) && (battle.gun.arm.auto || frames % 2 === 0); } if (s.safe) battle.now.health = 100; if (battle.now.stage === "over") break; step(1 / 30); frames += 1; } };
  go(s.seconds || 0, s.held || {}); for (const [seconds, keys] of s.then || []) go(seconds, keys); if (s.watch) aims(); if (s.view) { const c = it.camera; c.position.set(...s.view.at); c.lookAt(...s.view.to); c.updateMatrixWorld(); battle.show(0, { fov: s.view.fov || 68, tall: 720 }); if (s.bare) it.scene.traverse((o) => { if (o.material === battle.hold.stuff) o.visible = false; }); c.position.set(...s.view.at); if (s.view.fov) { c.fov = s.view.fov; c.updateProjectionMatrix(); } } const work = performance.now() - t0; if (s.settle) { it.follow(it.camera.position.x, it.camera.position.z); await it.settled(); } const said = it.render(); window.trial.drawn = said; tellAll(performance.now()); document.getElementById("say").textContent = "";
  return { stage: battle.now.stage, wave: battle.now.wave + 1, alive: swarm.alive, killed: battle.now.killed, health: Math.round(battle.now.health), at: [me.x, me.y, me.z, me.turn].map((v) => +v.toFixed(1)), msEach: +(work / Math.max(1, frames)).toFixed(2), triangles: said.triangles, calls: said.calls, drawn: crowd.drawn };
}, one);
if (process.argv[1]?.endsWith("shoot.mjs")) {
  const [, , out, what, wide = "1280", high = "720"] = process.argv, scenes = what.endsWith(".json") ? JSON.parse(fs.readFileSync(what, "utf8")) : [JSON.parse(what)].flat(), tmp = fs.mkdtempSync(path.join(os.tmpdir(), "swarm-")); fs.mkdirSync(out, { recursive: true }); await make(tmp, true); const t0 = Date.now(), { page, close } = await open(tmp, { wide: Number(wide), high: Number(high) }); console.log(`ready in ${((Date.now() - t0) / 1000).toFixed(1)} s`);
  for (const one of scenes) { const from = Date.now(); if (one.whole) { console.log(JSON.stringify(await whole(page, one)), `${((Date.now() - from) / 1000).toFixed(1)} s`); continue; } const said = await scene(page, one); await page.screenshot({ path: path.join(out, `${one.name}.jpg`), quality: 88, type: "jpeg" }); console.log(one.name, JSON.stringify(said), `${((Date.now() - from) / 1000).toFixed(1)} s`); }
  await close(); fs.rmSync(tmp, { recursive: true, force: true });
}
