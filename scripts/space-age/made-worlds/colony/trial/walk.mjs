/*! Open Historia — the trial of a colony one walks in: walks through it with the game's own walker © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node walk.mjs <stops.json: { town, house }>      From the landing place through both doors to the end of the street and back, round the free ground, into the glasshouse; then many aimless walks. Nobody may get through a wall or get stuck.
import fs from "node:fs";
import { createStops } from "../../../../../src/Game/Space/made/stops.js";
import { createWalker } from "../../../../../src/Game/Space/walk/walker.js";
import { footing, groundOf, inside, level } from "./ground.js";

const say = JSON.parse(fs.readFileSync(process.argv[2])), house = { x: 28, z: 0, y: footing(28, 0) }, stops = createStops({ besides: () => -9, height: () => -14, towns: {} }, () => 0), rows = (list, dx = 0, dz = 0) => list.map(([x, z, r, y, high]) => ({ x: x + dx, z: z + dz, r, y, high: y + high })); stops.fixed(rows(say.town)); stops.fixed(rows(say.house, house.x, house.z));
const from = (x, z) => createWalker({ x, z, solid: stops, ground: groundOf(() => house), sea: -1e9 }); let wrong = 0;
const goes = (me, [tx, tz], seconds = 60) => { for (let n = 0; n < seconds * 30; n += 1) { me.me.turn = Math.atan2(tx - me.me.x, -(tz - me.me.z)); if (Math.hypot(tx - me.me.x, tz - me.me.z) < 0.5) return true; me.step(1 / 30, { ahead: true }); } return false; };
const one = from(3.4, 30.5); for (const at of [[0, 19], [0, 14.5], [0, 10], [0, 0], [0, -20], [0, -45.5], [0, -10], [0, 13], [0, 20], [12, 22], [12.6, 0], [20, 10], [28, 11], [28, 5], [28, -6], [28, 10], [40, 10], [40, -20], [12, -30], [8, 24]]) { const came = goes(one, at); if (!came) wrong += 1; console.log(came ? "came to" : "DIDN'T COME TO", at.join(", "), came ? "" : `is at ${one.me.x.toFixed(2)}, ${one.me.z.toFixed(2)}`, "height", one.me.y.toFixed(2)); }
let seed = 7, stuck = 0, far = 0; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, under = ({ x, z }) => inside(x, z) && Math.hypot(x, 0) < 9;
for (let n = 0; n < 160; n += 1) { const it = n % 2 ? from(0, 8 - rnd() * 50) : (n % 8 === 0 ? from(28, 5.5 - rnd() * 11) : from(12 + rnd() * 10, 24 - rnd() * 50)); let still = 0, was = under(it.me); for (let t = 0; t < 40 * 30; t += 1) { if (t % 50 === 0) it.me.turn += (rnd() - 0.5) * 3; const { x, z } = it.me; it.step(1 / 30, { ahead: true, fast: rnd() < 0.5, jump: rnd() < 0.01 }); const d = Math.hypot(it.me.x - x, it.me.z - z); far += d; still = d < 1e-4 ? still + 1 : 0; if (still === 400) { stuck += 1; console.log("STUCK at", it.me.x.toFixed(2), it.me.z.toFixed(2)); }
  const now = under(it.me); if (now !== was && !(Math.abs(it.me.x) < 2.2 && it.me.z > 12)) { wrong += 1; console.log("THROUGH A WALL at", it.me.x.toFixed(1), it.me.z.toFixed(1)); break; } was = now; } }
console.log(`${Math.round(far)} m walked, ${wrong} times wrong, ${stuck} times stuck`); process.exitCode = wrong || stuck ? 1 : 0;
