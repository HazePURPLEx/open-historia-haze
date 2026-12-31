/*! Open Historia — plays a walk and a shoot-out in the Liss' city and says what each part of its pictures costs © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node scripts/space-age/made-worlds/parts.mjs <folder made by city-life/build.mjs> [file for the numbers.json] [more for the address, e.g. many=500&graphics=medium]
// ONLY=street,turn,market,fight: only those. Pieces and triangles are what the game draws. Times are the processor's alone, on this machine and without the drawing: compare them with one another, never with a player's computer.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import { serve } from "../city-life/build.mjs";
import { browse } from "./shoot.mjs";

const here = path.dirname(fileURLToPath(import.meta.url)), [dir, file = "", more = "many=500&graphics=maximum"] = process.argv.slice(2), only = process.env.ONLY?.split(","), { server, url } = await serve(dir), browser = await browse(), page = await browser.newPage({ viewport: { width: 256, height: 144 } }), t0 = Date.now(), since = () => `${((Date.now() - t0) / 1000).toFixed(0)} s`; page.setDefaultTimeout(400000);
page.on("console", (line) => { if (line.type() === "error") console.log("error", line.text().slice(0, 300)); }); page.on("pageerror", (e) => console.log("ERROR", String(e.stack).slice(0, 500))); await page.addInitScript(() => { window.trueNow = performance.now.bind(performance); });
const tool = (await build({ entryPoints: [path.join(here, "parts.js")], bundle: true, format: "iife", write: false })).outputFiles[0].text.replaceAll("performance.now()", "window.trueNow()");
await page.goto(`${url}?still&${more}`); await page.waitForFunction(() => window.all, null, { polling: 300 }); await page.evaluate(tool); await page.evaluate(() => { window.parts = window.partsOf_.partsOf(window.walk.made, window.partsOf_.namesOf(window.walk)); }); console.log("ready", since());
// (What a street's or a room's part is drawn with depends on how many points high the picture is. So it is counted at a player's size, with the drawing itself left out: only the processor's part is left, and it is quick.)
await page.evaluate(() => { const gl = window.walk.made.renderer.getContext(), more = gl.getExtension("WEBGL_multi_draw"); for (const one of [gl, more]) for (const key of ["drawElements", "drawArrays", "drawElementsInstanced", "drawArraysInstanced", "multiDrawElementsWEBGL", "multiDrawElementsInstancedWEBGL"]) if (one?.[key]) one[key] = () => {}; }); await page.setViewportSize({ width: 1920, height: 1080 });
/** `n` pictures of 1/30 s; of `skip` in a row only the last is drawn. `each`: what he does in between, as code. */
const play = (n, { skip = 1, each = "", takes = true } = {}) => page.evaluate(async ([many, skips, code, keeps]) => {
  const { walk } = window, { made } = walk, real = made.render, list = [], does = new Function("walk", "k", code), draw = walk.draw; let k = 0;
  made.render = () => { let said; if (keeps) list.push(window.parts.take(() => { said = real(); })); else said = real(); return said; };
  try { for (; k < many; k += 1) { does(walk, k); walk.draw = k % skips === skips - 1 ? draw : () => {}; window.pump(33); if (k % 5 === 0) await new Promise((go) => { setTimeout(go, 0); }); } } finally { made.render = real; walk.draw = draw; } return keeps ? window.partsOf_.together(list) : null;
}, [n, skip, each, takes]);
const at = (x, z, turn) => page.evaluate((to) => window.walk.there(...to), [x, z, turn]), settle = () => page.evaluate(() => window.walk.made.settled()), all = {};
const k = (n) => `${(n / 1000).toFixed(0)} k`, say = (name, got) => { all[name] = got; console.log(`\n${name} (${since()}): ${got.pieces.toFixed(0)} pieces (most ${got.most}), ${(got.triangles / 1e6).toFixed(2)} million triangles, processor ${got.usual.toFixed(1)} ms usual, ${got.worst.toFixed(1)} worst`); for (const [pass, it] of Object.entries(got.passes).sort((a, b) => b[1].pieces - a[1].pieces)) console.log(`  ${pass.padEnd(13)} ${it.pieces.toFixed(0).padStart(4)} pieces ${k(it.triangles).padStart(7)}  ${it.ms.toFixed(1)} ms   ${Object.entries(it.kinds).sort((a, b) => b[1][0] - a[1][0]).map(([kind, [c, t]]) => `${kind} ${c.toFixed(0)}/${k(t)}`).join(", ")}`); };
const wants = (name) => !only || only.includes(name);
if (wants("street")) { await at(4, -44, 0); await settle(); await play(6, { takes: false }); say("street", await play(8)); }
if (wants("turn")) { await at(-30, -200, 0.12); await settle(); await play(4, { takes: false }); say("turn", await play(24, { each: "walk.me.turn += Math.PI / 12;" })); }
if (wants("market")) { await at(-37, -250, 1.9); await settle(); await play(4, { takes: false }); say("market", await play(8)); }
if (wants("fight")) { await at(-30, -200, 0.12); await settle(); await play(60, { skip: 30, takes: false }); await page.keyboard.press("Digit2"); await play(70, { skip: 35, takes: false }); await page.mouse.move(128, 72); await page.mouse.down(); await play(8, { takes: false }); say("fight", await play(24, { each: "walk.me.turn += 0.05 * Math.sin(k * 0.4);" })); await play(220, { skip: 44, takes: false }); say("fight, guards there", await play(24, { each: "walk.me.turn += 0.05 * Math.sin(k * 0.4);" })); await page.mouse.up(); }
if (file) fs.writeFileSync(file, JSON.stringify(all)); await browser.close(); server.close();
