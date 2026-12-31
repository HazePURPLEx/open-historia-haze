/*! Open Historia — made worlds: is everything solid that looks solid, and can one always get away again? © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node scripts/space-age/city-life/solid.mjs [part]: somebody goes everywhere he can from where he starts, step by step as walk/walker.js lets him. Where he can stand, nothing that is drawn (between knee and head) may be; and from everywhere he
// must be able to come back. Says what he can walk into, as [shape: where, in its own measures], and where he would be stuck. Parts: see PARTS; none: all of them, one after the other.
import fs from "node:fs";
import { KITS, shapesOf } from "../../../src/Game/Space/made/kit.js";
import { CITY } from "../../../src/Game/Space/made/city.js";
import { openFile } from "../../../src/Game/Space/made/inside/squeezed.js";
import { stopsOf } from "../../../src/Game/Space/made/inside/stops.js";
import { createLand } from "../../../src/Game/Space/made/land.js";
import { ROW } from "../../../src/Game/Space/made/spread.js";
import { createStops } from "../../../src/Game/Space/made/stops.js";
import { WIDE } from "../../../src/Game/Space/walk/solid.js";
import { OF } from "../../../src/Game/Space/made/net.js";
import LISS_CITY from "../../../src/Game/Space/made/doings/liss/city.js";

const { say, rooms, doings } = LISS_CITY, kit = { ...shapesOf(say.dyes), ...KITS[say.kit]() }, land = createLand(say), stops = createStops(land, (name) => kit[name]?.[3] || 0);
/** [x0, z0, x1, z1] and where he begins. */
const PARTS = { square: [-60, -75, 60, 60, 6, -20], street: [-60, -330, 45, -60, -34, -172], market: [-60, -540, 45, -330, -34, -400], club: [-60, -640, 45, -470, 34, -604], pools: [-60, -800, 45, -640, 34, -742], end: [-60, -1085, 45, -800, -31, -1000], hall: [-240, -510, -60, -330, -80, -420], garden: [60, -800, 262, -600, 80, -700], seven: [-150, -1362, 150, -1060, 0, -1080], port: [-160, 40, 160, 185, 0, 60], homes: [56, -82, 188, 18, 70, -12], flats: [-142, -46, -56, 18, -70, -12] };
const HEIGHTS = [0.25, 0.45, 0.8, 1.15, 1.5], CELL = 0.1, STEP = 0.15, SOFT = new Set([OF.leaf, OF.leaves, OF.water, OF.light]), ground = (x, z, y) => (land.besides(x, z) <= 0 ? Math.max(0, land.height(x, z), land.city.deck(x, z)) : land.height(x, z));
if (say.insides) stops.fixed(stopsOf(say.insides.units));

const cut = new Map(), linesOf = (key, pos, index, stuff) => {
  // (Where each triangle goes through one of the heights: short lines on the ground, [ax, az, bx, bz, height].)
  if (cut.has(key)) return cut.get(key); const out = []; for (let n = 0; n < index.length; n += 3) { const [a, b, c] = [index[n], index[n + 1], index[n + 2]]; if (stuff && SOFT.has(stuff[a * 4])) continue; for (const h of HEIGHTS) { const hits = []; for (const [p, q] of [[a, b], [b, c], [c, a]]) { const y0 = pos[p * 3 + 1] - h, y1 = pos[q * 3 + 1] - h; if (y0 < 0 === y1 < 0) continue; const k = y0 / (y0 - y1); hits.push(pos[p * 3] + (pos[q * 3] - pos[p * 3]) * k, pos[p * 3 + 2] + (pos[q * 3 + 2] - pos[p * 3 + 2]) * k); } if (hits.length === 4) out.push([...hits, h]); } } cut.set(key, out); return out;
};
const shopOf = async (name) => { const raw = fs.readFileSync(`public/${say.insides.folder}${name}.bin`), file = raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length), { head: { parts, box: { grain = 2048 } = {} }, body, from: start } = await openFile(file), pos = [], index = []; for (const [at, many, from, count] of Object.values(parts)) { const own = new Int16Array(body, start + at, many * 16), first = pos.length / 3; for (let n = 0; n < many; n += 1) pos.push(own[n * 16] / grain, own[n * 16 + 1] / grain, own[n * 16 + 2] / grain); for (const k of new Uint32Array(body, start + from, count)) index.push(first + k); } return [pos, index]; };

const added = new Set(), standing = []; const squares = ([x0, z0, x1, z1]) => { for (let i = Math.floor((x0 - 60) / CITY); i <= Math.floor((x1 + 60) / CITY); i += 1) for (let j = Math.floor((z0 - 60) / CITY); j <= Math.floor((z1 + 60) / CITY); j += 1) { if (added.has(`${i},${j}`)) continue; added.add(`${i},${j}`); const rows = Object.entries(land.city.rowsIn(i, j)); stops.add(`${i},${j}`, rows); for (const [name, list] of rows) if (kit[name]) for (let n = 0; n < list.length; n += ROW) standing.push([name, ...list.subarray(n, n + 6)]); } };

let wrong = 0; for (const part of process.argv[2] ? process.argv[2].split(",") : Object.keys(PARTS)) {
  const [x0, z0, x1, z1, sx, sz] = PARTS[part], W = Math.ceil((x1 - x0) / CELL), H = Math.ceil((z1 - z0) / CELL), drawn = new Uint32Array(W * H), said = [""], from = Date.now(); squares(PARTS[part]);
  const mark = (name, lines, [x, y, z, turn, w, tall]) => { const c = Math.cos(turn), s = Math.sin(turn); for (const [ax, az, bx, bz, h] of lines) { const many = Math.ceil((Math.hypot(bx - ax, bz - az) * w) / (CELL * 0.7)) || 1; for (let k = 0; k <= many; k += 1) { const a = ax + ((bx - ax) * k) / many, b = az + ((bz - az) * k) / many, i = Math.floor((x + (a * c - b * s) * w - x0) / CELL), j = Math.floor((z + (a * s + b * c) * w - z0) / CELL); if (i < 0 || j < 0 || i >= W || j >= H || drawn[j * W + i]) continue; said.push([name, a, b, h]); drawn[j * W + i] = said.length - 1; } } void y; void tall; };
  // (The heights are metres over his feet; a shape that stands higher or is stretched is cut where that is in its own measures.)
  for (const [name, x, y, z, turn, w, tall] of standing) { const far = 60 + w * 1.1; if (x < x0 - far || x > x1 + far || z < z0 - far || z > z1 + far || (kit[name][1].at(-1) > 2e4 && y < -20)) continue; const key = `${name},${y.toFixed(1)},${tall.toFixed(2)}`; if (!cut.has(key)) { const g = kit[name][0](1), pos = Float32Array.from(g.attributes.position.array); for (let n = 1; n < pos.length; n += 3) pos[n] = pos[n] * tall + y; linesOf(key, pos, g.index.array, g.attributes.stuff.array); } mark(name, cut.get(key), [x, y, z, turn, w, tall]); }
  for (const [name, x, z, turn] of [...(say.insides?.units || []), ...(say.insides?.halls || []), ...(say.insides?.homes || [])]) { if (x < x0 || x > x1 || z < z0 || z > z1) continue; if (!cut.has(`shop ${name}`)) linesOf(`shop ${name}`, ...(await shopOf(name))); mark(`shop ${name}`, cut.get(`shop ${name}`), [x, 0, z, turn, 1, 1]); }
  for (const { id, house, build } of rooms) { const { at: [x, z], turn } = house; if (x < x0 || x > x1 || z < z0 || z > z1) continue; const room = build(); const own = ["solid", "clear"].filter((one) => room[one]); for (const one of own) linesOf(`room ${id} ${one}`, room[one].attributes.position.array, room[one].index.array); for (const one of own) mark(`room ${id}`, cut.get(`room ${id} ${one}`), [x, 0, z, turn, 1, 1]); }
  // He goes everywhere: a place is known by where it is and how high (on a bridge, or on the bank beside it).
  const ids = new Map(), xs = [], zs = [], ys = [], to = [], back = [], key = (x, z, y) => `${Math.round((x - x0) / STEP)},${Math.round((z - z0) / STEP)},${Math.round(y / 1.2)}`, note = (x, z, y) => { const k = key(x, z, y); let id = ids.get(k); if (id === undefined) { id = xs.length; ids.set(k, id); xs.push(x); zs.push(z); ys.push(y); } return id; };
  { const first = stops.clear(sx, sz, WIDE, ground(sx, sz, 0)); note(first.x, first.z, ground(first.x, first.z, 0)); }
  for (let n = 0; n < xs.length; n += 1) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const y = ys[n], at = stops.clear(xs[n] + a * STEP, zs[n] + b * STEP, WIDE, y); if (at.tight || at.x < x0 || at.x > x1 || at.z < z0 || at.z > z1 || Math.hypot(at.x - xs[n], at.z - zs[n]) > 0.55) continue; const then = ground(at.x, at.z, y); if (then > y + 0.35 || then < y - 0.6) continue; const id = note(at.x, at.z, then); if (id !== n) { to.push(n, id); } }
  void back; const heads = new Int32Array(xs.length).fill(-1), next = new Int32Array(to.length / 2); for (let e = 0; e < to.length; e += 2) { next[e / 2] = heads[to[e + 1]]; heads[to[e + 1]] = e / 2; } const home = new Uint8Array(xs.length), line = [0]; home[0] = 1; while (line.length) { const n = line.pop(); for (let e = heads[n]; e >= 0; e = next[e]) { const m = to[e * 2]; if (!home[m]) { home[m] = 1; line.push(m); } } }
  const into = new Map(), stuck = new Map(); let hits = 0; for (let n = 0; n < xs.length; n += 1) {
    if (!home[n]) { const k = `${Math.round(xs[n])}, ${Math.round(zs[n])}`; stuck.set(k, (stuck.get(k) || 0) + 1); } if (ys[n] > 0.3) continue; const i = Math.floor((xs[n] - x0) / CELL), j = Math.floor((zs[n] - z0) / CELL); let hit = 0; for (let a = -1; a <= 1 && !hit; a += 1) for (let b = -1; b <= 1 && !hit; b += 1) if (i + a >= 0 && j + b >= 0 && i + a < W && j + b < H) hit = drawn[(j + b) * W + i + a]; if (!hit || said[hit][3] < ys[n] + 0.12) continue;
    hits += 1; const [name, a, b, h] = said[hit]; if (!into.has(name)) into.set(name, new Map()); const at = `${Math.round(a * 2) / 2}, ${Math.round(b * 2) / 2}`, one = into.get(name); one.set(at, [(one.get(at)?.[0] || 0) + 1, Math.min(one.get(at)?.[1] ?? 9, h), one.get(at)?.[2] || `${xs[n].toFixed(1)}, ${zs[n].toFixed(1)}`]);
  }
  console.log(`${part}: he can stand in ${xs.length} places; in ${hits} of them something is drawn; from ${[...stuck.values()].reduce((a, b) => a + b, 0)} he can't get back. (${Math.round((Date.now() - from) / 2048)} s)`); wrong += hits + stuck.size;
  for (const [name, all] of into) { const rows = [...all].sort((a, b) => b[1][0] - a[1][0]); console.log(`  ${name}: ${rows.reduce((a, [, [m]]) => a + m, 0)}: ${rows.slice(0, 14).map(([at, [m, h, where]]) => `[${at}] ×${m} from ${h} (${where})`).join("; ")}`); }
  // (And he can get to whatever there is to do there.)
  for (const { name, at: [x, z], reach = 1.8 } of doings) { if (x < x0 || x > x1 || z < z0 || z > z1) continue; let least = 99; for (let n = 0; n < xs.length; n += 1) least = Math.min(least, Math.hypot(xs[n] - x, zs[n] - z)); if (least > reach * 0.7) { wrong += 1; console.log(`  ${name}: he gets no nearer than ${least.toFixed(1)} m`); } }
  for (const [at, many] of [...stuck].sort((a, b) => b[1] - a[1]).slice(0, 12)) console.log(`  stuck at ${at} (${many})`);
}
process.exitCode = wrong ? 1 : 0;
