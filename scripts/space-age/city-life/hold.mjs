/*! Open Historia — buys a weapon on the page of the Liss' city and holds it, as a player would © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node scripts/space-age/city-life/hold.mjs <built folder> <folder for pictures> [more for the address, e.g. many=60]
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { browse } from "../made-worlds/shoot.mjs";
import { serve } from "./build.mjs";

const [, , dir, out, more = "many=60&graphics=low"] = process.argv; fs.mkdirSync(out, { recursive: true }); const { server, url } = await serve(dir), browser = await browse(), page = await browser.newPage({ viewport: { width: 1280, height: 720 } }), wrong = []; page.on("pageerror", (error) => wrong.push(String(error.stack || error).slice(0, 500)));
await page.goto(`${url}?still&${more}`); await page.waitForFunction(() => window.all, null, { timeout: 400000, polling: 300 });
const pump = (n) => page.evaluate(async (many) => { for (let k = 0; k < many; k += 1) { window.pump(33); if (k % 10 === 0) await new Promise((next) => { setTimeout(next, 0); }); } }, n), shot = async (name) => { await pump(3); await page.screenshot({ path: path.join(out, `${name}.jpg`), type: "jpeg", quality: 86 }); }, now = () => page.evaluate(() => ({ gun: window.walk.law.gun.id, warned: window.walk.law.watch.warned, own: window.world.character.possessions.filter((one) => one.arm).map(({ id, name, place, carried }) => ({ id, name, place, carried })) })), key = async (code) => { await page.keyboard.press(code); await pump(12); };
await page.evaluate(() => { const { stand, one } = { one: window.walk.places.by("arms"), stand: window.walk.places.by("arms").stands[0] }; void one; window.walk.there(stand.x, stand.z, stand.turn || 0); }); await pump(6); await shot("hold-1-in-the-shop"); await key("KeyE"); await shot("hold-2-the-counter");
await page.locator("aside button", { hasText: /^Buy/ }).first().click(); await page.waitForTimeout(200); await shot("hold-3-bought"); const bought = (await now()).own.find((one) => !one.id.startsWith("own-")); assert.ok(bought, "it is his now");
await page.getByRole("button", { name: "Take it in your hand" }).first().click(); await page.waitForTimeout(200); await pump(20); await shot("hold-4-in-his-hand"); let is = await now(); assert.equal(is.gun, bought.id, "what he bought is in his hand"); assert.equal(is.warned, null, "nobody minds it in the weapon shop"); const nth = 1 + (await page.locator(".oh-law-arms li").evaluateAll((all) => all.findIndex((one) => one.hasAttribute("data-on"))));
await key(`Digit${nth}`); assert.equal((await now()).gun, "", "its number puts it away"); await key(`Digit${nth}`); assert.equal((await now()).gun, bought.id, "and takes it again"); await key("KeyI"); await page.waitForTimeout(300); await shot("hold-5-equipment"); await key("KeyI"); assert.equal(await page.locator(".oh-law-arms").count(), 1);
console.log("bought", bought, "key", nth, "wrong", wrong); assert.deepEqual(wrong, []); await browser.close(); server.close();
