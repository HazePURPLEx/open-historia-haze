/*! Open Historia — what the city still makes, compiles or sends to the graphics card while somebody already walks © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node scripts/space-age/city-life/stalls.mjs [folder made by build.mjs] [more for the address]
// With SHADERS=<folder> it only opens the page and writes every fragment shader into that folder, for windows-shaders/time.sh.
// PLACES=arms,food,grocer,clothes,club,market,seven,port,train,beam,boat: only those (market, seven and port only when named).
// Plays the page by script, one picture at a time, along a round through every shop, the club, a train and a teleporter, and writes for each part: programs linked, pictures and shapes sent to
// the card, and the longest time one picture took the processor. Counted, not timed, because without a graphics card times say little; on Windows each program linked late is a stop one feels.
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { serve } from "./build.mjs";
import { browse } from "../made-worlds/shoot.mjs";

const [dir, more = ""] = process.argv.slice(2), { server, url } = await serve(dir), browser = await browse(), page = await browser.newPage({ viewport: { width: 200, height: 112 } }); page.setDefaultTimeout(240000);
page.on("pageerror", (e) => console.log("ERROR", e.stack?.slice(0, 600)));
await page.addInitScript(() => {
  const now = performance.now.bind(performance), count = (window.count = { links: 0, pictures: 0, dots: 0, shapes: 0, bytes: 0, names: [] }), gl = WebGL2RenderingContext.prototype, wrap = (name, does) => { const was = gl[name]; gl[name] = function (...a) { does(a, this); return was.apply(this, a); }; }; window.trueNow = now; window.sums = new Set(); window.large = new Map();
  const sources = new WeakMap(), of = new WeakMap(); wrap("shaderSource", ([s, text]) => sources.set(s, text)); wrap("attachShader", ([p, s]) => of.set(p, [...(of.get(p) || []), s]));
  wrap("linkProgram", ([p]) => { count.links += 1; const text = (of.get(p) || []).map((s) => sources.get(s) || "").join("\n"); count.names.push((/#define SHADER_NAME (\S+)/.exec(text) || [])[1] + " " + text.length); window.last = (of.get(p) || []).map((s) => sources.get(s) || "").find((t) => !/gl_Position\s*=/.test(t)); window.sums.add(window.last); });
  for (const name of ["texImage2D", "texSubImage2D", "texImage3D", "texSubImage3D", "compressedTexSubImage2D"]) wrap(name, (a) => { const data = a.at(-1); if (data && typeof data === "object") { const dots = (data.width || 0) * (data.height || 0) || data.length || 0, key = `${name} ${data.width || a[3]}x${data.height || a[4]} ${data.constructor.name}`; count.pictures += 1; count.dots += dots; large.set(key, (large.get(key) || 0) + 1); } });
  wrap("bufferData", ([, d]) => { count.shapes += 1; count.bytes += typeof d === "number" ? d : d?.byteLength || 0; });
});
const t0 = Date.now(), since = () => `${((Date.now() - t0) / 1000).toFixed(1)} s`; await page.goto(`${url}?still${more}`); await page.waitForFunction("window.walk", null, { polling: 100 }); console.log("he can walk after", since(), JSON.stringify(await page.evaluate(() => ({ ...count, names: undefined }))));
console.log("what took how long", JSON.stringify(await page.evaluate(() => walk.took)), JSON.stringify(await page.evaluate(() => [...large].sort((a, b) => b[1] - a[1]).slice(0, 40))));
if (process.env.SHADERS) { fs.mkdirSync(process.env.SHADERS, { recursive: true }); for (const text of await page.evaluate(() => [...sums])) fs.writeFileSync(path.join(process.env.SHADERS, `${(/#define SHADER_NAME (\S+)/.exec(text) || [])[1] || "raw"}-${text.length}-${crypto.createHash("md5").update(text).digest("hex").slice(0, 6)}.frag`), text); await browser.close(); server.close(); process.exit(); }
const part = async (name, does) => {
  const got = await page.evaluate(async ({ code }) => { const was = { ...count, names: count.names.length }, took = []; const picture = async (ms = 33) => { const a = trueNow(); pump(ms); took.push([Math.round(trueNow() - a), count.links]); await new Promise((go) => setTimeout(go, 4)); }; await new Function("walk", "picture", `return (async () => { ${code} })()`)(walk, picture); took.sort((a, b) => b[0] - a[0]); return { pictures: took.length, longest: took.slice(0, 4).map(([ms]) => ms), usual: took[took.length >> 1]?.[0], programs: count.links - was.links, which: count.names.slice(was.names), textures: count.pictures - was.pictures, mdots: +((count.dots - was.dots) / 1e6).toFixed(1), shapes: count.shapes - was.shapes, mb: +((count.bytes - was.bytes) / 1e6).toFixed(1) }; }, { code: does });
  console.log(`${name} (${since()})`, JSON.stringify(got));
};
const goes = (id, n = 24) => `walk.choose("${id}"); const way = walk.way || []; const { me } = walk; walk.choose(""); const long = way.slice(1).reduce((s, p, k) => s + Math.hypot(p[0] - way[k][0], p[1] - way[k][1]), 0); for (let k = 0; k <= ${n}; k += 1) { let left = (long * k) / ${n}; for (let j = 1; j < way.length; j += 1) { const [ax, az] = way[j - 1], [bx, bz] = way[j], l = Math.hypot(bx - ax, bz - az); if (left <= l || j === way.length - 1) { const f = l ? Math.min(1, left / l) : 0; Object.assign(me, { x: ax + (bx - ax) * f, z: az + (bz - az) * f, turn: Math.atan2(bx - ax, -(bz - az)) }); break; } left -= l; } await picture(50); }`;
await part("standing, looking round", "for (let k = 0; k < 16; k += 1) { walk.me.turn += Math.PI / 8; await picture(); }");
await part("the first ten seconds", "for (let k = 0; k < 20; k += 1) { await picture(100); await new Promise((go) => setTimeout(go, 300)); }");
for (const id of (process.env.PLACES || "arms,food,grocer,clothes,club,train,beam,boat").split(",").filter((one) => /^(arms|food|grocer|clothes|club|market|seven|port)$/.test(one))) await part(`to: ${id}`, goes(id));
const { PLACES = "train,beam,boat" } = process.env; if (/train/.test(PLACES)) await part("the train", `const { x, z, turn } = walk.places.all.find((o) => o.kind === "train").stands[0]; walk.there(x, z, turn); await picture(); walk.wait(walk.near()); for (let k = 0; k < 40 && !walk.ride; k += 1) { walk.step(0.5, {}); } for (let k = 0; k < 24; k += 1) await picture(100);`);
if (/beam/.test(PLACES)) await part("a teleporter (behind its light)", `const to = walk.places.all.filter((o) => o.kind === "beam").at(-1); await walk.to(to.id); for (let k = 0; k < 10; k += 1) await picture();`);
if (/boat/.test(PLACES)) await part("a boat, the ring of light, the open sea", `const key = (kind, code) => window.dispatchEvent(new KeyboardEvent(kind, { code, key: code, bubbles: true })), drives = async (n) => { for (let k = 0; k < n; k += 1) await picture(50); }, { x, z, turn } = walk.places.all.find((o) => o.kind === "boat").stands[0]; walk.there(x, z, turn); await drives(12); key("keydown", "KeyE"); key("keyup", "KeyE"); await drives(40); if (!walk.boats.driving) throw new Error("no boat"); key("keydown", "KeyW"); await drives(20); walk.boats.hull.put({ x: 0, z: -1020, turn: 0, ahead: 6 }); await drives(80); key("keyup", "KeyW"); if (walk.boats.hull.it.level > -10) throw new Error("not on the open sea");`);
await browser.close(); server.close();
