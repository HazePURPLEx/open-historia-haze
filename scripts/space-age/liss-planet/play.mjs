/*! Open Historia — plays the page of the Liss' world by script: picks a place, walks with the keys to everything there is, and goes up again © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node scripts/space-age/liss-planet/play.mjs <folder made by build.mjs> <folder for pictures> [place] [hour]     without a place: only the planet to choose from
import fs from "node:fs";
import path from "node:path";
import { serve } from "../city-life/build.mjs";
import { browse } from "../made-worlds/shoot.mjs";

const [, , dir, out, place = "", hour = "day"] = process.argv; fs.mkdirSync(out, { recursive: true }); const { server, url, missing } = await serve(dir), browser = await browse(), page = await browser.newPage({ viewport: { width: place ? 960 : 1280, height: place ? 540 : 800 } }), wrong = []; page.setDefaultTimeout(200000);
page.on("pageerror", (e) => wrong.push(e.message)); page.on("console", (m) => { if (m.type() === "error" && !/404/.test(m.text())) wrong.push(m.text().slice(0, 300)); });
const picture = (name) => page.screenshot({ path: path.join(out, `${name}.png`) });
if (!place) { await page.goto(url); await page.waitForTimeout(9000); await picture("planet"); await page.click(".chooser li:nth-child(11) button"); await page.waitForTimeout(6000); await picture("planet-picked"); }
else {
  const from = Date.now(); await page.goto(`${url}?still&place=${place}&hour=${hour}&graphics=low`); await page.waitForFunction("window.walk", null, { polling: 200 }); console.log(`he can walk after ${((Date.now() - from) / 1000).toFixed(1)} s`);
  // (No picture is drawn while he walks, only at each place: without a graphics card that would take minutes.)
  const list = await page.evaluate(() => { window.draw_ = window.walk.made.draw; return window.walk.places.all.map(({ id, name, kind }) => ({ id, name, kind })); }); await page.evaluate(() => window.pump()); await picture("arrival");
  for (const { id, name } of [...list.filter(({ kind }) => kind !== "port"), ...list.filter(({ kind }) => kind === "port")]) {
    const got = await page.evaluate(async ({ id }) => { const { walk } = window; walk.choose(id); while (walk.seeking) walk.step(0.001, {}); const way = walk.way; if (!way) return "no way there"; const { me, walker } = walk, goal = way.at(-1), far = () => Math.hypot(me.x - goal[0], me.z - goal[1]); let k = 1, seconds = 0, stuck = 0, jumps = 0, last = far(); for (; far() > 1.2 && seconds < 240; seconds += 1 / 30) { while (k < way.length - 1 && Math.hypot(way[k][0] - me.x, way[k][1] - me.z) < 0.5) k += 1; me.turn = Math.atan2(way[k][0] - me.x, me.z - way[k][1]); const x = me.x, z = me.z; stuck = 0; /* (Where people walk about they have to go on too, or he stands behind them for ever.) */ (walk.crowd ? walk : walker).step(1 / 30, { ahead: true, fast: true, jump: jumps > 20 }); if (Math.hypot(me.x - x, me.z - z) < 0.02) jumps += 1; else jumps = 0; if (jumps > 90) break; } void stuck; void last; walk.choose(""); me.up = 0.06; return { left: +far().toFixed(1), seconds: Math.round(seconds), at: [me.x, me.y, me.z].map((v) => +v.toFixed(1)) }; }, { id });
    if (typeof got === "string" || got.left > 1.5) wrong.push(`${name}: ${JSON.stringify(got)}`); console.log(name, JSON.stringify(got)); await page.evaluate(() => { window.pump(); window.pump(); }); await picture(id);
  }
  await page.keyboard.press("c"); await page.evaluate(() => window.pump(80)); await page.waitForTimeout(400); await picture("map"); await page.keyboard.press("c"); await page.waitForTimeout(300); await page.evaluate(() => { const { me, places } = window.walk, { stands: [at] } = places.of("port")[0]; Object.assign(me, { x: at.x, z: at.z + 1, turn: 0 }); window.pump(80); window.pump(80); }); await page.waitForTimeout(300); await picture("landing"); await page.keyboard.press("e"); await page.waitForTimeout(3000); console.log("up again:", await page.evaluate(() => Boolean(document.querySelector(".chooser"))));
}
if (missing.size) console.log("missing", [...missing]); for (const one of new Set(wrong)) console.log("WRONG", one); await browser.close(); server.close(); process.exitCode = wrong.length ? 1 : 0;
