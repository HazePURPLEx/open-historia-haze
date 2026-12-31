/*! Open Historia — the trial of a colony one walks in: plays its page through and takes pictures © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node play.mjs <folder of the page> <folder for pictures> <step,step,…>      Steps: talk down start doors street look build ready within back. `WIDE`, `HIGH`: how large; `TIER`: low, medium or maximum.
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { browse, TYPES, watched } from "../../shoot.mjs";

const [, , dir, out, which] = process.argv, { WIDE = 1280, HIGH = 720, TIER = "maximum" } = process.env; fs.mkdirSync(out, { recursive: true });
const server = http.createServer((ask, answer) => { const file = path.join(dir, decodeURIComponent(new URL(ask.url, "http://x").pathname).replace(/\/$/, "/index.html")); if (!file.startsWith(path.resolve(dir)) || !fs.existsSync(file)) { answer.writeHead(404).end(); return; } answer.writeHead(200, { "content-type": TYPES[file.split(".").pop()] || "image/jpeg" }).end(fs.readFileSync(file)); }); await new Promise((done) => server.listen(0, done));
const browser = await browse(), page = await watched(browser, `http://127.0.0.1:${server.address().port}/index.html`); await page.setViewportSize({ width: Number(WIDE), height: Number(HIGH) }); page.on("response", (r) => { if (r.status() > 399) console.log("MISSING", r.url()); });
// (The page draws a picture every few seconds without a graphics card; so its clock is wound on by hand between two pictures.)
await page.addInitScript(() => { window.turns = []; window.requestAnimationFrame = (f) => window.turns.push(f); window.clock = 0; const now = performance.now.bind(performance); window.realNow = now; performance.now = () => window.clock || now(); });
await page.reload(); const shot = async (name) => { await page.screenshot({ path: path.join(out, `${name}.jpg`), type: "jpeg", quality: 90 }); console.log("picture", name); };
/** So many pictures, each so many seconds after the last; drawn only the last of them. */
const goes = (many, by = 0.05, draws = true) => page.evaluate(async ([n, dt, draws]) => { const made = window.trial.it, render = made?.render; for (let k = 0; k < n; k += 1) { if (made) made.render = draws && k === n - 1 ? render : () => ({ calls: 0, triangles: 0 }); window.clock = (window.clock || window.realNow()) + dt * 1000; const f = window.turns.splice(0); for (const one of f) one(window.clock); if (k % 50 === 49) await new Promise((r) => setTimeout(r)); } if (made) made.render = render; }, [many, by, draws]);
const at = (x, z, turn, up = 0) => page.evaluate((to) => Object.assign(window.trial.walker.me, to, { vx: 0, vz: 0 }), { x, z, turn, up }), told = () => page.evaluate(() => ({ top: document.getElementById("top").innerText.replace(/\n/g, " | "), card: document.getElementById("card").innerText.replace(/\n/g, " | "), state: window.trial.glasshouse.state, me: [window.trial.walker.me.x, window.trial.walker.me.z].map((v) => Number(v.toFixed(1))), calls: document.getElementById("more").innerText }));
const steps = {
  async down() { for (const n of [1, 60, 40, 30]) { await goes(n); await shot(`down-${n}`); } await goes(60, 0.05, false); },
  async start() { await goes(3); await shot("start"); console.log(await told()); },
  async doors() { await at(0.4, 20.5, 0); await goes(4); await shot("door-shut"); await at(0.1, 18, 0); await goes(16); await shot("door-open"); await page.keyboard.down("KeyW"); await goes(50, 0.05, false); await page.keyboard.up("KeyW"); await goes(2); await shot("lock"); await page.keyboard.down("KeyW"); await goes(60, 0.05, false); await page.keyboard.up("KeyW"); await goes(2); await shot("through"); console.log(await told()); },
  async street() { for (const [n, x, z, turn] of [[1, 0.2, 3, 0], [2, 0.4, -18, 0.1], [3, 0, -42, 0], [4, 0, -30, Math.PI]]) { await at(x, z, turn, 0.03); await goes(8); await shot(`street-${n}`); } },
  async look() { await at(12.6, 17, 0.6, -0.04); await goes(4); await shot("look-1"); console.log(await told()); await at(13.5, 3, 1.35, -0.06); await goes(4); await shot("look-2"); console.log(await told()); await at(20, -4, 1.8, -0.09); await goes(4); await shot("look-3"); console.log(await told()); },
  async build() { await at(12.8, 16, 0.75, -0.02); await goes(3); await page.keyboard.press("KeyE"); for (const [n, many] of [[1, 24], [2, 32], [3, 36], [4, 40], [5, 40], [6, 34]]) { await goes(many); await shot(`build-${n}`); console.log(await told()); } },
  async ready() { await goes(80, 0.05, false); await goes(2); await shot("ready"); console.log(await told()); const s = await page.evaluate(() => window.trial.glasshouse.site); await at(s.x + 1, s.z + 16, -0.05, 0.02); await goes(4); await shot("ready-front"); },
  async within() { const s = await page.evaluate(() => window.trial.glasshouse.site); await at(s.x, s.z + 9.4, 0, 0); await goes(20, 0.05, false); await page.keyboard.down("KeyW"); await goes(76, 0.05, false); await page.keyboard.up("KeyW"); await goes(3); await shot("within"); console.log(await told()); },
  async back() { await page.keyboard.press("KeyR"); await goes(4); await shot("back"); console.log(await told()); },
};
if (which.includes("talk")) await shot("talk"); if (TIER !== "maximum") await page.evaluate((id) => { const b = document.getElementById(id); b.click(); }, TIER).catch(() => {});
await page.click("#go"); const limit = Date.now() + 240000; while (await page.evaluate(() => document.getElementById("play").hidden)) { if (Date.now() > limit) { console.log(await page.evaluate(() => document.getElementById("wait").textContent)); break; } if (await page.evaluate(() => window.turns.length)) await goes(1); await new Promise((r) => setTimeout(r, 200)); }
if (TIER !== "maximum") await page.click(`#${TIER}`); if (!which.includes("down")) await goes(200, 0.05, false);
for (const step of which.split(",")) if (steps[step]) { const t = Date.now(); await steps[step](); console.log(step, `${((Date.now() - t) / 1000).toFixed(0)} s`); } await browser.close(); server.close();
