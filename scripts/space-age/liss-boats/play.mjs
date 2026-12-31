/*! Open Historia — takes a boat of the Liss, drives it, and gets out again, like a player © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node scripts/space-age/liss-boats/play.mjs <built folder> <folder for pictures> <steps.json> [more for the address]
// The page is city-life/build.mjs's or liss-planet/build.mjs's. A step: { "do": "keys", "hold": ["KeyW"], "for": seconds } | { "do": "press", "key": "KeyE" } | { "do": "shot", "name": "a" } | { "do": "put", "x", "z", "turn" } (him, or the boat he drives) | { "do": "look", "right", "up" } | { "do": "film", "hold": [], "for": seconds, "name" } | { "do": "says" } | { "do": "sail", "to": the name of an island, "name" } | { "do": "ask", "js": what the page is to work out and print }.
import fs from "node:fs";
import path from "node:path";
import { browse } from "../made-worlds/shoot.mjs";
import { serve } from "../city-life/build.mjs";

const [, , dir, out, list, more = "many=60&graphics=high&light"] = process.argv; fs.mkdirSync(out, { recursive: true }); const { server, url } = await serve(dir), browser = await browse(), page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
page.on("pageerror", (error) => console.log("ERROR", String(error.stack || error).slice(0, 700))); page.on("console", (m) => { if (["error", "warning"].includes(m.type()) && !/Failed to load|GPU stall|ReadPixels|KHR_parallel/.test(m.text())) console.log(m.text().slice(0, 700)); }); page.setDefaultTimeout(100000); const from = Date.now(), t = () => `${((Date.now() - from) / 1000).toFixed(0)} s`;
await page.goto(`${url}?still&${more}`); await page.waitForFunction(() => window.all, null, { timeout: 500000, polling: 200 }); console.log("ready", t());
// (Time goes on without a picture; only the last moment is drawn.)
const pump = (n, ms = 33, drawn = false) => page.evaluate(async ([many, each, all]) => { const { draw } = window.walk; for (let k = 0; k < many; k += 1) { window.walk.draw = all || k === many - 1 ? draw : () => {}; window.pump(each); if (k % 30 === 0) await new Promise((next) => { setTimeout(next, 0); }); } window.walk.draw = draw; }, [n, ms, drawn]);
const says = () => page.evaluate(() => { const { me, boats } = window.walk, it = boats?.hull.it, r = (v) => Math.round(v * 100) / 100; return { me: [me.x, me.y, me.z].map(r), driving: boats?.driving, ...(boats?.driving ? { ahead: r(it.ahead), turn: r(it.turn), lift: r(it.lift), knock: r(it.knock), y: r(it.y), lean: r(it.lean), nose: r(it.nose) } : {}), hint: document.querySelector(".oh-city-hint")?.innerText.replace(/\s+/g, " ") || "", keys: document.querySelector(".oh-city-keys")?.innerText.replace(/\s+/g, " ") }; });
for (const one of JSON.parse(fs.readFileSync(list, "utf8"))) {
  if (one.do === "keys") { for (const code of one.hold) await page.evaluate((c) => window.dispatchEvent(new KeyboardEvent("keydown", { code: c, key: c, bubbles: true })), code); await pump(Math.round((one.for * 1000) / 33)); for (const code of one.hold) await page.evaluate((c) => window.dispatchEvent(new KeyboardEvent("keyup", { code: c, key: c, bubbles: true })), code); }
  // (Every picture of so many seconds, 30 to a second, for a film.)
  else if (one.do === "film") { const send = (kind) => page.evaluate(([k, list]) => { for (const code of list) window.dispatchEvent(new KeyboardEvent(k, { code, key: code, bubbles: true })); }, [kind, one.hold || []]); await send("keydown"); for (let n = 0; n < one.for * 30; n += 1) { await pump(1, 1000 / 30); await page.screenshot({ path: path.join(out, `${one.name}-${String(n).padStart(4, "0")}.jpg`), type: "jpeg", quality: 92 }); } await send("keyup"); }
  else if (one.do === "press") { await page.evaluate((c) => window.dispatchEvent(new KeyboardEvent("keydown", { code: c, key: c, bubbles: true })), one.key); await page.waitForTimeout(100); await pump(one.for ? Math.round((one.for * 1000) / 33) : 3); }
  else if (one.do === "put") { await page.evaluate(async ({ x, z, turn = 0, up = 0, speed }) => { const { walk } = window; if (walk.boats?.driving) walk.boats.hull.put({ x, z, turn, ahead: speed || 0 }); else walk.there(x, z, turn, up); walk.draw(0.016); await walk.made.settled(); }, one); await pump(3); }
  else if (one.do === "look") { await page.evaluate(({ right = 0, up = 0 }) => window.walk.turns(right, up), one); }
  else if (one.do === "shot") { await pump(2); await page.waitForTimeout(150); await page.screenshot({ path: path.join(out, `${one.name}.jpg`), type: "jpeg", quality: 90 }); }
  // (Over the sea: the map lies open on it already. Pictures of the crossing on the way, every so many seconds.)
  else if (one.do === "sail") {
    await page.evaluate((to) => { [...document.querySelectorAll(".oh-city-pick")].find((it) => it.innerText.includes(to)).click(); }, one.to); await page.waitForTimeout(100); await page.evaluate(() => { document.querySelector(".oh-city-about .oh-space-go").click(); window.was = window.walk; window.walk = null; });
    for (let n = 0; n < 60; n += 1) { await page.waitForTimeout(4000); const got = await page.evaluate(() => ({ way: document.querySelector(".oh-sea-way")?.innerText.replace(/\s+/g, " "), veil: document.querySelector(".oh-sea-veil")?.hasAttribute("data-on"), here: Boolean(window.walk) })); console.log("   on the way", JSON.stringify(got), t()); if (n % 3 === 1) await page.screenshot({ path: path.join(out, `${one.name}-${n}.jpg`), type: "jpeg", quality: 90 }); if (got.here && !got.way && !got.veil) break; }
  }
  else if (one.do === "ask") { console.log(JSON.stringify(await page.evaluate((js) => new Function("walk", `return (async () => { ${js} })()`)(window.walk), one.js))); continue; }
  console.log(one.do, one.name || one.key || (one.hold || []).join("+"), JSON.stringify(await says()), t());
}
await browser.close(); server.close();
