/*! Open Historia — made worlds: walks through a street that was made beforehand © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node walk.mjs <street.bin>      With the game's own walker: along the street, over the bridge and back, then many aimless walks. Nobody may get out, into the water or into a thing.
import fs from "node:fs";
import zlib from "node:zlib";
import { createStops } from "../../../../src/Game/Space/made/stops.js";
import { createWalker } from "../../../../src/Game/Space/walk/walker.js";

const file = zlib.gunzipSync(fs.readFileSync(process.argv[2])), say = JSON.parse(file.subarray(4, 4 + file.readUInt32LE(0)).toString()), [x0, x1, mid, half, rise] = say.bow, ground = (x, z) => { const k = (x - x0) / (x1 - x0); return k > 0 && k < 1 && Math.abs(-z - mid) < half + 0.2 ? 0.02 + rise * Math.sin(Math.PI * k) ** 1.15 : 0; };
const stops = createStops({ besides: () => -9, height: () => -14, towns: {} }, () => 0); stops.fixed(say.stops.map(([x, z, r, y, high]) => ({ x, z, r, y, high: y + high })));
const inside = ({ x, z }) => (x > -4.7 && x < 3 && z < 9 && z > -58.5) || (x >= 2.6 && x < 5.9 && z < -17.4 && z > -29.6) || (x > 16.5 && x < 27 && z < -18 && z > -62) || (x >= 2.6 && x <= 16.8 && Math.abs(z + mid) < half + 0.2), from = (x, z) => createWalker({ x, z, solid: stops, ground, sea: -1.2 });
let wrong = 0; const goes = (me, [tx, tz], seconds = 40) => { for (let n = 0; n < seconds * 30; n += 1) { me.me.turn = Math.atan2(tx - me.me.x, -(tz - me.me.z)); if (Math.hypot(tx - me.me.x, tz - me.me.z) < 0.5) return true; me.step(1 / 30, { ahead: true }); if (!inside(me.me)) { wrong += 1; return false; } } return false; };
const one = from(0.3, 0), way = [[0.3, -12], [0.3, -22], [0.4, -30], [0.6, -36.8], [3.4, -37], [9.7, -37], [16, -37], [19.2, -37.4], [17.3, -44], [17.3, -37], [9.7, -37], [3, -37], [0.5, -37], [0.3, -48], [0.3, -56]]; let high = 0;
for (const at of way) { const came = goes(one, at); high = Math.max(high, one.me.y); console.log(came ? "came to" : "DIDN'T COME TO", at.join(", "), "height", one.me.y.toFixed(2)); }
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647; let far = 0, stuck = 0; for (let n = 0; n < 120; n += 1) { const it = from(0.3, -2 - rnd() * 50); let still = 0; for (let t = 0; t < 45 * 30; t += 1) { if (t % 50 === 0) it.me.turn += (rnd() - 0.5) * 3; const { x, z } = it.me; it.step(1 / 30, { ahead: true, fast: rnd() < 0.5, jump: rnd() < 0.01 }); const d = Math.hypot(it.me.x - x, it.me.z - z); far += d; still = d < 1e-4 ? still + 1 : 0; if (still === 400) { stuck += 1; console.log("STUCK at", it.me.x.toFixed(2), it.me.z.toFixed(2)); } if (!inside(it.me) || it.me.y < -0.05) { wrong += 1; console.log("OUT at", it.me.x.toFixed(1), it.me.z.toFixed(1)); break; } } }
console.log(`${Math.round(far)} m walked, ${wrong} times out, ${stuck} times stuck`); process.exitCode = wrong || stuck ? 1 : 0;
