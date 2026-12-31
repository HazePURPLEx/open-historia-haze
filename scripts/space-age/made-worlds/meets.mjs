/*! Open Historia — made worlds: does any ship over a city fly through another? © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node scripts/space-age/made-worlds/meets.mjs [world] [seconds]: looks at every two ships once a second, each as a flat box as long, wide and high as it is. Says which kinds, how often, and where first.
import { SHIPS } from "../../../src/Game/Space/made/kitShips.js";
import { createShips } from "../../../src/Game/Space/made/ships.js";
import { ROW } from "../../../src/Game/Space/made/spread.js";

const { default: say } = await import(`../../../src/Game/Space/made/worlds/${process.argv[2] || "liss-city"}.js`), ships = createShips(say.city.lanes, say.seed), hits = new Map(), most = Number(process.argv[3]) || 4000;
// (Is any of a's points inside b? Points along its length and across it.)
const inside = (a, b) => { for (let p = -6; p <= 6; p += 1) for (let q = -2; q <= 2; q += 1) { const x = a.x + (a.on * a.long * p) / 6 - (a.off * a.half * q) / 2 - b.x, z = a.z + (a.off * a.long * p) / 6 + (a.on * a.half * q) / 2 - b.z; if (Math.abs(x * b.on + z * b.off) < b.long && Math.abs(z * b.on - x * b.off) < b.half) return true; } return false; };
for (let t = 0; t < most; t += 1) {
  const all = []; for (const [name, [list, many]] of Object.entries(ships.rows(t))) for (let k = 0; k < many; k += 1) { const o = k * ROW, size = list[o + 4]; if (size < 0.3) continue; const [half, low, top, long] = SHIPS[name].map((v) => v * size); all.push({ name, x: list[o], y: list[o + 1], z: list[o + 2], on: Math.sin(list[o + 3]), off: -Math.cos(list[o + 3]), half, long, low: list[o + 1] + low, top: list[o + 1] + top }); }
  for (let i = 0; i < all.length; i += 1) for (let j = i + 1; j < all.length; j += 1) { const a = all[i], b = all[j]; if (a.low > b.top || b.low > a.top || Math.hypot(a.x - b.x, a.z - b.z) > a.long + b.long + a.half + b.half || !(inside(a, b) || inside(b, a))) continue; const n = `${a.name} and ${b.name}`; if (!hits.has(n)) hits.set(n, { times: 0, first: `after ${t} seconds at ${[a.x, a.y, a.z].map(Math.round).join(", ")}` }); hits.get(n).times += 1; }
}
console.log(`${ships.many} places for ships, ${most} seconds; ${hits.size} kinds of meeting`); for (const [n, { times, first }] of hits) console.log(`  ${n}: ${times} times, first ${first}`); process.exitCode = hits.size ? 1 : 0;
