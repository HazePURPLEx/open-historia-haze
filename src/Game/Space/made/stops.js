/*! Open Historia — made worlds: what stands in the way of somebody walking © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Pure. What walk/solid.js is for a city with an edge, this is for a world without one: it asks what stands near by, wherever that is. Round things stop him (kit.js: how wide), and
// up on the terraces and ways the rails do. It gives what walk/walker.js asks for.
import { ROW } from "./spread.js";

const CELL = 8, RAIL = 0.42, UP = -1.2;
// How high a stone he steps onto without a jump, in metres.
const STEP = 0.16, ROUND = Array.from({ length: 8 }, (_, n) => [Math.sin((n * Math.PI) / 4), Math.cos((n * Math.PI) / 4)]);
/** `land`: land.js's; `wide(name)`: how wide a shape stops him, times its own width; 0: not at all; or several rings [x, z, r, how high up] as the shape has them, turned and widened with it. `tops(name)`: how high a stone is at each spot (tops.js) and whether it is "whole" or "capped": { top, as }, or null for what isn't stone. */
export const createStops = (land, wide, tops = () => null) => {
  const cells = new Map(), key = (i, j) => `${i},${j}`;
  const ring = (x, z, y, r, high, tell) => { for (let i = Math.floor((x - r) / CELL); i <= Math.floor((x + r) / CELL); i += 1) for (let j = Math.floor((z - r) / CELL); j <= Math.floor((z + r) / CELL); j += 1) tell(key(i, j), { x, z, y, r, high }); };
  // (A stone, as it is drawn: how high it is at a spot, and with `foot` the ring round a foot that is thinner than what it carries.)
  const put = (x, z, y, turn, w, tall, { top, as }, foot, tell) => { const r = top.r * w, one = { x, z, y, r, high: y + top.high * tall, c: Math.cos(turn), s: Math.sin(turn), w, tall, top, whole: as === "whole" }; for (let i = Math.floor((x - r) / CELL); i <= Math.floor((x + r) / CELL); i += 1) for (let j = Math.floor((z - r) / CELL); j <= Math.floor((z + r) / CELL); j += 1) tell(key(i, j), one); };
  const topAt = (one, x, z) => { const dx = x - one.x, dz = z - one.z; if (dx * dx + dz * dz > one.r * one.r) return -Infinity; return one.y + one.top.at((dx * one.c + dz * one.s) / one.w, (dz * one.c - dx * one.s) / one.w) * one.tall; };
  const here = (x, z) => cells.get(key(Math.floor(x / CELL), Math.floor(z / CELL))) || [];
  // (Out of a stone to the side where there is less of it, a little at a time; where that doesn't help he may not go there at all.)
  const outOf = (one, to, r, y) => {
    for (let turn = 0; turn < 10; turn += 1) { let ux = 0, uz = 0, many = topAt(one, to.x, to.z) > y + STEP ? 1 : 0; for (const [a, b] of ROUND) if (topAt(one, to.x + a * r * 0.5, to.z + b * r * 0.5) > y + STEP) { ux -= a; uz -= b; many += 1; } if (!many) return; const l = Math.hypot(ux, uz); if (l < 0.1) break; to.x += (ux / l) * 0.05; to.z += (uz / l) * 0.05; }
    to.x += 1;
  };
  const each = (list, name, tell) => { const k = wide(name), stone = tops(name); if (!k && !stone) return; for (let n = 0; n < list.length; n += ROW) { const [x, y, z, turn, w, tall] = list.subarray(n, n + 6), high = y + Math.max(1.2, tall); if (stone) put(x, z, y, turn, w, tall, stone, k, tell); if (!k || stone?.as === "whole") continue; if (typeof k === "number") { ring(x, z, y, w * k, high, tell); continue; } const c = Math.cos(turn), s = Math.sin(turn); for (const [a, b, r, up = 0] of k) ring(x + (a * c - b * s) * w, z + (a * s + b * c) * w, y + up, r * w, high + up, tell); } };
  const railed = (to, y) => {
    // (Up there he stays on what is paved or on planks, unless the ground beside it lies as high.)
    for (let n = 0; n < 3; n += 1) { const off = land.besides(to.x, to.z) + RAIL; if (off <= 0 || land.height(to.x, to.z) > y - 0.7) return; const e = 0.05, gx = land.besides(to.x + e, to.z) - land.besides(to.x - e, to.z), gz = land.besides(to.x, to.z + e) - land.besides(to.x, to.z - e), l = Math.hypot(gx, gz) || 1; to.x -= (gx / l) * off; to.z -= (gz / l) * off; }
  };
  // (The walls of houses in rows: towns.js `places`.)
  const walled = (to, r, y) => { const { towns } = land; if (!towns.say) return; for (const town of towns.near(to.x, to.z)) for (const here of town.places) { if (Math.hypot(to.x - town.x - here.x, to.z - town.z - here.z) > here.r) continue; for (const one of here.walls) { if (y > one.high) continue; const dx = to.x - town.x - one.x, dz = to.z - town.z - one.z, c = Math.cos(one.turn), s = Math.sin(one.turn), a = c * dx + s * dz, b = -s * dx + c * dz, pa = one.w + r - Math.abs(a), pb = one.d + r - Math.abs(b); if (pa <= 0 || pb <= 0) continue; if (pa < pb) { const k = Math.sign(a || 1) * pa; to.x += c * k; to.z += s * k; } else { const k = Math.sign(b || 1) * pb; to.x -= s * k; to.z += c * k; } } } };
  return {
    /** What has come to stand there, and what has gone: spread.js's lists. */
    add(own, rows) { for (const [name, list] of rows) each(list, name, (at, one) => { if (!cells.has(at)) cells.set(at, []); cells.get(at).push({ ...one, own }); }); },
    drop(own, rows) { for (const [name, list] of rows) each(list, name, (at) => { const left = (cells.get(at) || []).filter((one) => one.own !== own); if (left.length) cells.set(at, left); else cells.delete(at); }); },
    clear(x, z, r, y = 0) {
      const to = { x, z }; for (let turn = 0; turn < 2; turn += 1) for (const one of here(to.x, to.z)) { if (one.top) { if (one.whole && y < one.high) outOf(one, to, r, y); continue; } if (y > one.high || y + 1.8 < one.y) continue; const dx = to.x - one.x, dz = to.z - one.z, d = Math.hypot(dx, dz), least = one.r + r; if (d < least) { const k = d > 1e-4 ? least / d : 0; to.x = one.x + (d > 1e-4 ? dx * k : least); to.z = one.z + dz * k; } }
      walled(to, r, y); if (y > UP) railed(to, y); return to;
    },
    /** How high the stone is that he stands on or falls onto there, for somebody whose feet are at y. (Whoever is in the middle of one, because it came late, is lifted onto it.) */
    floor(x, z, y = 0) { let high = -Infinity; for (const one of here(x, z)) if (one.top && one.high > high) { const h = topAt(one, x, z); if (h > high && (one.whole || h <= y + STEP)) high = h; } return high; }, over: () => false,
    /** Whatever stands near a spot, for what is larger than he is: tells each { x, z, r, y, high, whole }, how high it is there, or null where only its ring counts, and how to ask that of a spot beside it. */
    near(x, z, tell) { for (const one of here(x, z)) tell(one, one.top ? topAt(one, x, z) : null, topAt); },
  };
};
