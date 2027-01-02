/*! Open Historia — looks at the homes of the Liss' city that are for sale, buys them and moves in, as a player would © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node scripts/space-age/city-life/home.mjs <built folder> <folder for pictures> [ids of homes, with commas between] [more for the address]
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { homesOfThe } from "../../../src/runtime/space/age/cityHomes.js";
import { browse } from "../made-worlds/shoot.mjs";
import { serve } from "./build.mjs";

const all = homesOfThe("liss"), [, , dir, out, which = all.map(({ id }) => id).join(","), more = "many=20&graphics=low&credits=1500000"] = process.argv; fs.mkdirSync(out, { recursive: true }); const { server, url } = await serve(dir), browser = await browse(), page = await browser.newPage({ viewport: { width: 1120, height: 630 } }), wrong = [];
page.on("pageerror", (error) => wrong.push(String(error.stack || error).slice(0, 500))); page.on("console", (m) => { if (m.type() === "error") wrong.push(m.text().slice(0, 600)); }); page.setDefaultTimeout(60000);
await page.goto(`${url}?still&${more}`); await page.waitForFunction(() => window.all, null, { timeout: 300000, polling: 300 }).catch((error) => { console.log(wrong); throw error; }); console.log("ready", Math.round(performance.now() / 1000), "s");
const pump = (n) => page.evaluate(async (many) => { for (let k = 0; k < many; k += 1) { window.pump(80); await new Promise((next) => { setTimeout(next, 0); }); } }, n), shot = (name) => page.screenshot({ path: path.join(out, `${name}.jpg`), type: "jpeg", quality: 88 }), key = async (code) => { await page.keyboard.press(code); await page.waitForTimeout(150); await pump(2); }, said = (what) => page.locator(what).first().innerText().then((text) => text.replaceAll("\n", " ")).catch(() => ""), money = () => said(".oh-city-money b");
for (const { id, name } of all.filter((one) => which.split(",").includes(one.id))) {
  await page.evaluate((home) => { const { walk } = window, s = walk.places.by(home).stands[0]; walk.there(s.x, s.z, s.turn); }, id); await pump(3); const hint = await said(".oh-city-hint"), had = await money(); assert.match(hint, /for sale/); console.log(id, "|", hint);
  await key("KeyE"); await shot(`${id}-1-for-sale`); console.log("  ", await said(".oh-city-panel")); await page.locator(".oh-city-deal .oh-space-go").click(); await pump(2); await page.waitForTimeout(200); assert.match(await said(".oh-city-deal"), /It is yours/); console.log("   bought |", had, "->", await money()); await shot(`${id}-2-bought`);
  await page.locator(".oh-city-deal .oh-space-go").click(); await page.waitForTimeout(200); assert.match(await said(".oh-city-deal"), /You live here/); await key("Escape"); assert.match(await said(".oh-city-hint"), /yours/);
  // (In through the door, on his own feet.)
  const inside = await page.evaluate(async () => { const { walk } = window; const { draw } = walk; walk.draw = () => {}; for (let k = 0; k < 40; k += 1) walk.step(0.08, { ahead: true }); walk.draw = draw; return walk.inside(); }); assert.equal(inside, id, `he stands in ${name}`); await pump(3); await shot(`${id}-3-inside`);
}
await key("KeyC"); await pump(2); await page.waitForTimeout(400); await shot("map"); console.log("map |", (await said(".oh-city-list")).slice(0, 260)); console.log("wrong", wrong); assert.deepEqual(wrong, []); await browser.close(); server.close();
