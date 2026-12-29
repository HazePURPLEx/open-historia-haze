/*! Open Historia — makes one piece of a town: its houses, and the picture its streets are drawn by © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Beside the picture (open/worker.js). A piece is asked for by name: "town/i/j/far" for its plain houses and its colours from above, "town/i/j/near" for all of it.
import { hash } from "../ground/land.js";
import { amidst, crossings, edges, filled, KINDS, offNet, roadsIn, softened, wideOf } from "./pieces.js";
import { housesOf, kinIn, lentBy, madeOf, risen } from "./houses.js";
import { quaysOf } from "./quays.js";
import { bridgesOf, decksOf, footingOf } from "./bridges.js";
import { landAt } from "./lands.js";
import { cablesOf, hungIn, withoutTowers } from "./cables.js";
import { lightsOf } from "./lights.js";
import { treesOf } from "./plants.js";
import { kit, marksIn, statuesIn } from "./landmarks.js";
import { ordersIn } from "./orders.js";
import { standingOf, waysOf } from "./written.js";

export const nameOf = (i, j, near) => `town/${i}/${j}/${near ? "near" : "far"}`;
export const isTown = (name) => name.startsWith("town/");
/** Points a side: the picture of the streets near him, and that of the whole piece from above. */
export const FINE = 1024, WIDE = 256;
const clamp = (v, low, high) => (v < low ? low : v > high ? high : v), whole = new Float32Array(1), bits = new Uint32Array(whole.buffer);
const half = (v) => { whole[0] = v; const b = bits[0], s = (b >>> 16) & 0x8000, e = ((b >>> 23) & 255) - 112; if (e <= 0) return s; return e > 30 ? s | 0x7bff : s | (e << 10) | ((b >>> 13) & 0x3ff); };

/** What the ground of the streets is drawn by (ground.js): `lines`: roadsIn's four numbers, as half floats; `soft`: four pictures in one, 0 to 255 each: how far a lawn or a wood begins (8 m either way), how far a path or a yard road does, how near a crossing is (16 m either way) and how far it is built up. */
export const floorOf = (piece, wide, n = FINE) => {
  const { data } = roadsIn(piece.roads.filter(({ bridge, kind }) => !bridge && kind !== "path" && kind !== "service"), n, wide), small = roadsIn(piece.roads.filter(({ bridge, kind }) => !bridge && (kind === "path" || kind === "service")), n, wide, 8), lines = new Uint16Array(data.length); for (let o = 0; o < data.length; o += 1) lines[o] = half(data[o]);
  const green = edges(piece.greens.filter(({ field }) => !field).map(({ rings }) => rings), n, wide, 8), soft = new Uint8Array(n * n * 4), k = n / wide, near = new Float32Array(n * n).fill(16); for (const [x, z, r] of crossings(piece.roads)) { const all = r + 17; for (let j = Math.max(0, Math.floor((z - all) * k)); j <= Math.min(n - 1, (z + all) * k); j += 1) for (let i = Math.max(0, Math.floor((x - all) * k)); i <= Math.min(n - 1, (x + all) * k); i += 1) { const d = Math.hypot((i + 0.5) / k - x, (j + 0.5) / k - z) - r; if (d < near[j * n + i]) near[j * n + i] = d; } }
  const m = 256, step = n / m, hard = filled(piece.houses.map(({ rings }) => rings), m, wide), built = softened(hard, m, 3), open = amidst(hard, m, wide);
  for (let j = 0; j < n; j += 1) for (let i = 0; i < n; i += 1) { const o = j * n + i, q = Math.floor(j / step) * m + Math.floor(i / step), b = Math.max(built[q], open[q] / 5); soft[o * 4] = clamp(128 + green[o] * 15.9, 0, 255); soft[o * 4 + 1] = clamp(128 + small.edge[o] * 15.9, 0, 255); soft[o * 4 + 2] = clamp(128 + near[o] * 7.9, 0, 255); soft[o * 4 + 3] = clamp(b * 5 * 255, 0, 255); }
  return { n, lines, soft };
};
// What each looks like from high up, in light.
const ROAD = [0.105, 0.105, 0.108], PAVED = [0.2, 0.19, 0.172], LAWN = [0.075, 0.105, 0.036], WOOD = [0.034, 0.05, 0.018], RAIL = [0.13, 0.115, 0.1], RIVER = [0.018, 0.043, 0.054], TREES = [0.05, 0.07, 0.026];
/** The piece from above, as roots of its light: red, green, blue, and how far it is town at all. */
export const aboveOf = (piece, wide) => {
  const n = WIDE, m = n * 2, cell = new Uint8Array(m * m), roofs = [[0, 0, 0]]; filled(piece.greens.filter(({ wood, field }) => !wood && !field).map(({ rings }) => rings), m, wide, cell, 1); filled(piece.greens.filter(({ wood }) => wood).map(({ rings }) => rings), m, wide, cell, 2);
  filled(piece.waters.map(({ rings }) => rings), m, wide, cell, 5); const { data, edge } = roadsIn(piece.roads.filter(({ bridge, kind }) => !bridge && kind !== "path"), m, wide, 4); for (let o = 0; o < cell.length; o += 1) if (edge[o] < 0) cell[o] = KINDS[data[o * 4 + 3] & 15] === "rail" ? 4 : 3;
  const tops = new Uint16Array(m * m); for (const one of piece.houses) { if (roofs.length > 65000) break; const its = madeOf(one); roofs.push(its.lead.map((v) => v / 255)); filled([one.rings], m, wide, tops, roofs.length - 1); }
  const hard = new Float32Array(m * m); for (let o = 0; o < hard.length; o += 1) hard[o] = tops[o] || cell[o] === 3 ? 1 : 0; const town = softened(hard, m, 8), open = amidst(Float32Array.from(tops, (v) => (v ? 1 : 0)), m, wide), out = new Uint8Array(n * n * 4), sum = [0, 0, 0];
  for (let j = 0; j < n; j += 1) for (let i = 0; i < n; i += 1) { sum[0] = sum[1] = sum[2] = 0; let much = 0; for (let k = 0; k < 4; k += 1) { const o = (j * 2 + (k >> 1)) * m + i * 2 + (k & 1), kind = cell[o], luck = hash(o % m, Math.floor(o / m), 83), c = tops[o] ? roofs[tops[o]] : kind === 5 ? RIVER : kind === 4 ? RAIL : kind === 3 ? ROAD : kind === 2 ? WOOD : kind === 1 ? (luck < 0.2 ? TREES : LAWN) : luck < 0.22 ? TREES : PAVED; for (let q = 0; q < 3; q += 1) sum[q] += c[q]; much += Math.min(1, Math.max(town[o] * 5, open[o])); if (kind === 1 || kind === 2 || kind === 4 || kind === 5) much += 1 - Math.min(1, Math.max(town[o] * 5, open[o])); } const o = (j * n + i) * 4; for (let q = 0; q < 3; q += 1) out[o + q] = 255 * Math.sqrt(sum[q] / 4); out[o + 3] = 255 * Math.min(1, much / 4); }
  return out;
};

/** `lying`: lying.js createLying; `heights`: open/real.js createReal. Gives what scene.js takes in, and what it lends. */
export const makeTown = async (name, { lying, heights }) => {
  const [, a, b, how] = name.split("/"), i = Number(a), j = Number(b), { radius } = heights, wide = wideOf(j, radius), p = [0, 0, 0], places = []; for (let y = -1; y <= 1; y += 1) for (let x = -1; x <= 1; x += 1) { offNet(i + 0.5 + x * 0.56, j + 0.5 + y * 0.56, p); places.push(...p); }
  await heights.ready(places, 30); const piece = await lying.read(i, j), at = (x, z) => { offNet(i + x / wide, j + z / wide, p); return heights.at(p[0], p[1], p[2], 1.3); }, ground = (x, z) => at(x, z).high, full = how === "near", marks = marksIn(piece, i, j, wide); withoutTowers(piece, { i, j, wide }); risen(piece.houses); const land = landAt(i, j); if (land) for (const one of piece.houses) one.land = land; marks.push(...statuesIn(piece)); kinIn(piece.houses); marks.push(...ordersIn(piece, kit, (one) => madeOf(one).colour));
  const decks = decksOf(piece, at, hungIn({ i, j, wide })), by = 768, { edge } = roadsIn(piece.roads.filter(({ bridge }) => !bridge), by, wide, 3), kerb = (x, z) => edge[Math.min(by - 1, Math.max(0, Math.floor((z / wide) * by))) * by + Math.min(by - 1, Math.max(0, Math.floor((x / wide) * by)))], trees = treesOf(piece, wide, ground, kerb), { shape, plans, fronts } = housesOf(piece, { i, j, wide, radius, full, ground, marks, trees: full ? null : trees }), lent = lentBy(shape), out = { name, i, j, near: full, wide, radius, shape, lying: lying.kept(i, j) || null, houses: piece.houses.length, empty: !piece.houses.length && !piece.roads.length };
  if (full) { out.floor = floorOf(piece, wide); out.plans = plans; out.trees = trees; out.fronts = fronts; out.standing = standingOf(piece, { i, j, wide, ground, kerb }); out.ways = waysOf(piece, wide, ground, decks); out.footing = footingOf(decks); lent.push(out.footing.buffer); lent.push(fronts.buffer, out.standing.buffer, out.ways.points.buffer, out.ways.starts.buffer, out.ways.kinds.buffer, out.floor.lines.buffer, out.floor.soft.buffer, plans.rings.buffer, plans.starts.buffer, plans.tops.buffer, plans.feet.buffer, trees.buffer); } else { out.above = aboveOf(piece, wide); lent.push(out.above.buffer); out.lights = lightsOf(piece, { i, j, wide, radius, ground, decks }); if (out.lights) lent.push(out.lights.position.buffer, out.lights.tint.buffer); }
  const works = { i, j, wide, radius, at, decks, full }; for (const [key, made] of [["quays", quaysOf(piece, works)], ["bridges", bridgesOf(piece, works)], ["cables", cablesOf(works)]]) if (made) { out[key] = made; lent.push(...lentBy(made)); } if (out.lying) out.lying = { town: out.lying.town.slice(), shore: out.lying.shore?.slice() || null, level: out.lying.level?.slice() || null };
  return { out, lent };
};
