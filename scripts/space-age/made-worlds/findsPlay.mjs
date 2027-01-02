/*! Open Historia — plays the page of a red desert's finds in Chromium and photographs it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node scripts/space-age/made-worlds/findsPlay.mjs <folder of the page> <folder for pictures> [names of pictures, as a pattern]     GRAPHICS=low|medium|maximum SCALE=1|2
// It goes from place to place by itself and presses E as a player would; each picture is taken when all that is seen has come.
import fs from "node:fs";
import path from "node:path";
import { browse } from "./shoot.mjs";

const [, , from, out, names = "."] = process.argv, wanted = new RegExp(names), started = Date.now(); fs.mkdirSync(out, { recursive: true });
const browser = await browse(), page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: Number(process.env.SCALE || 1) }), errors = []; page.setDefaultTimeout(400000); page.on("pageerror", (e) => { errors.push(e.message); console.log("ERROR", e.message.slice(0, 900)); }); page.on("console", (m) => { if (["error", "warning"].includes(m.type()) && !/GPU stall|ReadPixels/.test(m.text())) console.log(m.text().slice(0, 1500)); });
await page.goto(`file://${path.resolve(from, "index.html")}?graphics=${process.env.GRAPHICS || "low"}`); await page.evaluate(() => { window.trial.hold(true); }); await page.screenshot({ path: path.join(out, "00-first.jpg"), type: "jpeg", quality: 90 }); await page.evaluate(() => window.trial.begin());
await page.evaluate(() => {
  const t = window.trial; window.tools = {
    // He stands so far from a place, looking at it (and so much beside it).
    by(place, d, a, beside = 0, up = 0.05) { const { me } = t.walker, x = place.x + Math.sin(a) * d, z = place.z - Math.cos(a) * d; Object.assign(me, { x, z, y: t.it.ground(x, z), vx: 0, vz: 0, vy: 0, air: false, up, turn: Math.atan2(place.x - x, -(place.z - z)) + beside }); },
    told: () => ({ ...t.finds.it, aim: document.getElementById("aim").textContent, use: document.getElementById("use").textContent, sheltered: t.finds.sheltered, me: [t.walker.me.x, t.walker.me.y, t.walker.me.z].map(Math.round) }),
    /** He runs there, straight, round whatever stands in the way. */ runs(place, near = 2.6, most = 60) { const { me } = t.walker; let n = 0, last = [me.x, me.z], side = 0; const to = () => { const d = Math.atan2(place.x - me.x, -(place.z - me.z)); if (n % 15 === 0) { if (Math.hypot(me.x - last[0], me.z - last[1]) < 0.8) side = side ? -side : 0.9; else side *= 0.5; last = [me.x, me.z]; } n += 1; me.turn = d + side; Object.assign(t.held, { ahead: true, fast: true }); }; for (let s = 0; s < most && Math.hypot(place.x - me.x, place.z - me.z) > near; s += 0.2) t.run(0.2, to); Object.assign(t.held, { ahead: false, fast: false }); return [n / 30, Math.hypot(place.x - me.x, place.z - me.z)]; },
    till(storm, most = 200) { let s = 0; for (; s < most && t.finds.it.storm !== storm; s += 0.2) t.run(0.2); return s; },
  };
});
const say = (name, v) => console.log(`${((Date.now() - started) / 1000).toFixed(0)} s`, name, JSON.stringify(v)), shoot = async (name) => { if (!wanted.test(name)) return; const { triangles, calls } = await page.evaluate(() => window.trial.picture()); await page.screenshot({ path: path.join(out, `${name}.jpg`), type: "jpeg", quality: 90 }); say(name, { triangles, calls, ...(await page.evaluate(() => window.tools.told())) }); };
const places = await page.evaluate(() => { const o = window.trial.finds; window.places = o.places; return o.places; }), { hall, pillars, recorder, star, bones } = places, does = (f, ...a) => page.evaluate(f, a);
await shoot("01-landed");
await does(([p]) => { window.tools.by(p, 26, 2.6, 0.1); window.trial.run(0.3); }, recorder); await shoot("02-ship"); await does(([p]) => { window.tools.by(p, 2.4, 2.6); window.trial.run(0.3); window.trial.press(); window.trial.run(0.3); }, recorder); await shoot("03-recorder");
await does(([p]) => { window.tools.by(p, 7, 0.6, 0, -0.1); window.trial.run(0.3); }, star); await shoot("04-star"); await does(([p]) => { window.tools.by(p, 2.8, 0.6); window.trial.run(0.3); window.trial.press(); }, star);
await does(([p]) => { window.tools.by(p, 30, 5.6, 0.15, 0.06); window.trial.run(0.3); }, hall); await shoot("05-pillars-asleep");
say("storm comes after", await does(() => window.tools.till("comes"))); await does(([p, a]) => { window.tools.by(p, 9, a, 0.1, 0.1); window.trial.run(14); }, pillars[1], 1.8); await shoot("06-wall-far"); await does(() => window.trial.run(12)); await shoot("07-wall-near");
await does(() => { window.tools.till("blows"); window.trial.run(1); }); await shoot("08-pillar-awake");
say("first pillar", await does(([p]) => { const ran = window.tools.runs(p); window.trial.press(); return [ran, window.tools.told()]; }, pillars[1])); await does(([p]) => { window.trial.walker.me.turn = Math.atan2(p.x - window.trial.walker.me.x, -(p.z - window.trial.walker.me.z)); window.trial.run(4); }, pillars[2]); await shoot("09-first-lit");
say("second pillar", await does(([p]) => { const ran = window.tools.runs(p); window.trial.press(); window.trial.run(6); return [ran, window.tools.told()]; }, pillars[2]));
say("third pillar", await does(([p]) => { const ran = window.tools.runs(p); window.trial.press(); return [ran, window.tools.told()]; }, pillars[0])); await does(([p]) => { window.tools.by(p, 40, 0.9, 0, 0.1); window.trial.run(5.5); }, hall); await shoot("10-hall-rises"); await does(() => window.trial.run(14)); await shoot("11-hall");
say("walks in", await does(([p]) => { const ran = window.tools.runs(p, 2.2, 30); window.trial.walker.me.up = 0; window.trial.run(0.5); return [ran, window.tools.told()]; }, hall)); await shoot("12-inside"); await does(() => { window.trial.press(); window.trial.walker.me.up = 0.5; window.trial.run(5); }); await shoot("13-stars");
say("second storm after", await does(() => window.tools.till("blows"))); await does(() => window.trial.run(3)); await shoot("14-storm-in-hall"); await does(() => { window.tools.till("calm"); window.trial.run(1); }); await does(([p]) => { window.tools.by(p, 16, 0.2, 0, -0.05); window.trial.run(0.3); }, bones); await shoot("15-bones");
say("home", await does(() => { const { ride, walker } = window.trial, [x, , z] = ride.spotOf(-1.9, 0, 0); Object.assign(walker.me, { x, z, y: window.trial.it.ground(x, z) }); window.trial.run(0.2); window.trial.press(); window.trial.run(0.3); return window.tools.told(); })); await shoot("16-rover"); await page.waitForTimeout(2800); if (wanted.test("17-end")) await page.screenshot({ path: path.join(out, "17-end.jpg"), type: "jpeg", quality: 90 });
say("end shown", await does(() => !document.getElementById("end").hidden)); console.log(errors.length ? `${errors.length} errors` : "no errors"); await browser.close();
