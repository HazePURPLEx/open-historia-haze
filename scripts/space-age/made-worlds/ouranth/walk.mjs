/*! Open Historia — made worlds: walks through the Ouranth's avenue and their hall © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node walk.mjs <street.bin>      With the game's own walker: up the avenue, into the hall, round the table and back, then many aimless walks. Nobody may get out or into a thing. (As ../street/walk.mjs.)
import fs from "node:fs";
import zlib from "node:zlib";
import { createStops } from "../../../../src/Game/Space/made/stops.js";
import { createWalker } from "../../../../src/Game/Space/walk/walker.js";

const file = zlib.gunzipSync(fs.readFileSync(process.argv[2])), say = JSON.parse(file.subarray(4, 4 + file.readUInt32LE(0)).toString()), stops = createStops({ besides: () => -9, height: () => -30, towns: {} }, () => 0); stops.fixed(say.stops.map(([x, z, r, y, high]) => ({ x, z, r, y, high: y + high })));
const inside = ({ x, z }) => (x > -15.8 && x < 16 && z < 12.8 && z > -104) || (x >= 15.9 && x < 41.5 && z < -43.8 && z > -84.2), from = (x, z) => createWalker({ x, z, solid: stops, ground: () => 0, sea: -1e6 });
let wrong = 0; const goes = (me, [tx, tz]) => { for (let n = 0; n < 1500; n += 1) { me.me.turn = Math.atan2(tx - me.me.x, -(tz - me.me.z)); if (Math.hypot(tx - me.me.x, tz - me.me.z) < 0.5) return true; me.step(1 / 30, { ahead: true }); if (!inside(me.me)) { wrong += 1; return false; } } return false; };
const one = from(-9, 2); let missed = 0; for (const at of [[-9, -12], [0, -30], [2, -55], [12, -63], [20, -64], [22.5, -69.5], [30, -69], [36, -64], [36, -57], [30, -53], [22, -52.6], [21, -60], [14, -64], [2, -80], [-4, -102], [0, -40], [0, 0], [0, 11]]) { const came = goes(one, at); missed += came ? 0 : 1; console.log(came ? "came to" : "DIDN'T COME TO", at.join(", ")); }
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647; let far = 0, stuck = 0;
for (let n = 0; n < 120; n += 1) { const it = n % 2 ? from(2, -4 - rnd() * 90) : from(21.5, -60 - rnd() * 9); let still = 0; for (let t = 0; t < 45 * 30; t += 1) { if (t % 50 === 0) it.me.turn += (rnd() - 0.5) * 3; const { x, z } = it.me; it.step(1 / 30, { ahead: true, fast: rnd() < 0.5, jump: rnd() < 0.01 }); const d = Math.hypot(it.me.x - x, it.me.z - z); far += d; still = d < 1e-4 ? still + 1 : 0; if (still === 400) { stuck += 1; console.log("STUCK at", it.me.x.toFixed(2), it.me.z.toFixed(2)); } if (!inside(it.me) || it.me.y < -0.05) { wrong += 1; console.log("OUT at", it.me.x.toFixed(1), it.me.z.toFixed(1)); break; } } }
console.log(`${Math.round(far)} m walked, ${wrong} times out, ${stuck} times stuck`); process.exitCode = wrong || stuck || missed ? 1 : 0;
