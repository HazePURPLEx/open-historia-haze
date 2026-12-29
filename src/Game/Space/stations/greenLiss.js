/*! Open Historia — the station of the green Liss: one tree, and a ring its boughs hold © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The measures are the Wheel's (wheel.js), so that its harbours, its streets and the way round it are the same: the axis along z, up; a plain wall over the street behind the leaves.
import { createGrown, eased, grownPaints, mix, plus } from "./grown.js";
import { at, band, RIGHT, stood, TAU } from "./rings.js";
import { createSlabs, slabsLit } from "./slabs.js";
import { SPOKES } from "./wheel.js";

const WARM = [1, 0.74, 0.36], BAYS = 60, STEP = TAU / BAYS, SILL = -6, HEAD = 8.5;
// The ring, cut across: [how far out, how high]: what is behind its leaves and roots.
const ROOF = [[107.5, 9], [108.5, 19], [113, 24], [120, 25], [126.5, 20], [129.6, 11]], BELLY = [[130.4, SILL], [128.5, -14], [122, -21.5], [113, -21.5], [108.4, -15], [107.6, SILL]];
// How thick the tree is at each height.
const BOLE = [[78, 8.5], [58, 10.5], [36, 13], [14, 18], [-8, 24], [-30, 31.5], [-52, 34], [-70, 31], [-88, 23], [-106, 15], [-126, 9.5]], bole = (z) => { for (let n = 0; n < BOLE.length - 1; n += 1) { const [z0, r0] = BOLE[n], [z1, r1] = BOLE[n + 1]; if (z >= z1) { const t = Math.min(1, Math.max(0, (z0 - z) / (z0 - z1))), s = t * t * (3 - 2 * t); return r0 + (r1 - r0) * s; } } return BOLE.at(-1)[1]; };

// The light of the rooms on the wood round them.
const LIGHT = `{ float r_ = length(o.xy); const vec3 WARM_ = vec3(1.3, .82, .36); if (r_ > 100.) own += c * WARM_ * (r_ > 118. ? .9 : .6) * exp(-max(0., abs(o.z - 1.) - 5.) * .3); else own += c * WARM_ * .25 * smoothstep(40., 10., r_) * smoothstep(20., 50., o.z) * smoothstep(95., 60., o.z); }`;
// Its paints: those of the plates behind, and what is grown.
const PAINTS = { ...slabsLit({ light: LIGHT, skin: [0.15, 0.085, 0.042], shade: [0.09, 0.052, 0.028], edge: [0.25, 0.145, 0.068], glow: [2.2, 1.45, 0.55], cyan: 0, lit: 88 }), earth: { paint: [0.04, 0.034, 0.018], rough: 0.95, metal: 0, plates: 0.2, seams: 0, more: "c = paint * (.4 + 1.1 * cloudy(o * .4, 4)); rough = .95;" }, ...grownPaints({ light: LIGHT }) };
let made = null;
/** For LOOKS of look.js: worked out once. */
export const GREEN = { size: "wheel", parts: () => (made ??= greenParts()), paints: Object.fromEntries(Object.entries(PAINTS).map(([name, one]) => [`slab-${name}`, one])) };
/** Its parts, as wheelParts of wheel.js gives them. */
export const greenParts = () => [0, 1].flatMap((level) => [true, false].map((turns) => { const how = { seed: turns ? 23 : 41, fine: !level }, b = createSlabs(how), g = createGrown(how), lamps = []; (turns ? ring : tree)(b, g, lamps); return { level, turns, shapes: [...b.done(), ...g.done()], lamps }; }));

const ring = (b, g, lamps) => {
  const { fine, dice } = g, many = fine ? BAYS * 2 : BAYS;
  band(b, "earth", ROOF, { many }); band(b, "earth", BELLY, { many });
  // Rooms behind arches, out to the stars and in to the tree.
  for (let n = 0; n < BAYS; n += 1) { const a = n * STEP, c = a + STEP; g.window("room", [at(129.8, a, SILL), at(129.8, c, SILL), at(129.8, c, HEAD + 2.5), at(129.8, a, HEAD + 2.5)], 4); g.window("room", [at(107.9, c, SILL), at(107.9, a, SILL), at(107.9, a, HEAD + 1), at(107.9, c, HEAD + 1)], 4); }
  for (const [r, wide, out] of [[131.6, STEP * 131.6, 1], [106.6, STEP * 106.6, -1]]) for (let n = 0; n < BAYS; n += 1) {
    const way = n * STEP, full = fine && out > 0, on = (s, z, off = 0) => { const v = at(r + off * out, way + s / r, z); return v; }, half = wide / 2;
    // A post that parts into two boughs, which meet the next post's in a point.
    g.trunk("wood", eased([on(0, SILL - 4.5, -1.6), on(0, SILL + 0.5), on(0, 0.5, 0.2)], fine ? 5 : 2), (t) => 0.8 + 1.1 * (1 - t) ** 2.4, { sides: full ? 9 : 4, folds: full ? 4 : 0, deep: 0.25, turn: 0.2 });
    for (const s of [-1, 1]) { const line = [on(0, -0.5, 0.2), on(s * half * 0.12, 3, 0.35), on(s * half * 0.5, 6.4, 0.5), on(s * half, HEAD + 0.9, 0.3)]; g.trunk("wood", eased(line, full ? 8 : fine ? 4 : 3), (t) => 0.78 - 0.34 * t, { sides: full ? 6 : fine ? 4 : 3 }); if (full) g.trunk("gilt", eased(line.map((v, k) => plus(plus(v, stood(way).out, 0.42 * out), [0, 0, -1], k ? 0.62 : 0)), 6), () => 0.12, { sides: 3 }); }
    if (fine) { const mid = at(r + 0.6 * out, way + STEP / 2, HEAD + 0.5), foot = plus(mid, [0, 0, -1], 1.9); g.trunk("gilt", [mid, foot], () => 0.06, { sides: 4 }); g.trunk("lamp", [0, 0.25, 0.5, 0.75, 1].map((t) => plus(foot, [0, 0, -1], t * 1.1)), (t) => 0.06 + 0.34 * Math.sin(Math.PI * t), { sides: 6 }); if (n % 3 === 0) lamps.push([...plus(foot, [0, 0, -1], 0.6), 1.5, WARM]); }
  }
  // Its roof: rows of leaves, each over the one below it, the lowest as eaves with a thin edge of gold.
  const roof = (rows, s) => { for (const [k, [r, z, lean, long, wide, count]] of rows.entries()) for (let n = 0; n < (fine ? count : count / 2); n += 1) {
    const way = (n + (k % 2) * 0.5 + (dice() - 0.5) * 0.5) * (TAU / (fine ? count : count / 2)), { out, up, along } = stood(way), o = out.map((v) => v * s), a = lean + (dice() - 0.5) * 0.3, dir = plus(plus(o.map((v) => v * Math.cos(a)), up, Math.sin(a)), along, (dice() - 0.5) * 0.45), face = plus(o.map((v) => -v * Math.sin(a)), up, Math.cos(a)), big = fine ? 1 : 1.9;
    g.leaf("leaf", at(r, way, z + 0.9 * dice()), dir, face, s > 0 ? Math.min(long * (0.8 + 0.4 * dice()), (134.6 - r) / Math.max(0.3, Math.cos(a))) : long * (0.8 + 0.4 * dice()), wide * big * (0.85 + 0.3 * dice()), { cup: 0.16, bow: 0.1, tip: 0.16, rim: k === 0 && s > 0 ? "gilt" : null, both: k === 0, rows: fine ? (s > 0 && k < 4 ? 6 : 4) : 2 });
  } };
  roof([[128.9, 14.2, -1.12, 8, 6.8, 150], [127.6, 17.6, -1, 8.4, 7.4, 132], [125.4, 20.8, -0.8, 8, 7, 116], [122.6, 23.4, -0.55, 8, 7.2, 112], [119, 25.2, -0.3, 8, 7.4, 104], [115.4, 25.9, -0.1, 8, 7.4, 100], [112.6, 25.6, 0.05, 7, 7.4, 96]], 1); roof([[108.6, 14.5, -1.25, 7, 6.4, 104], [109.4, 18.6, -1.15, 7.4, 6.6, 104], [111, 22.4, -0.85, 7.4, 7, 100], [114.4, 25.4, -0.45, 7.4, 7.2, 96]], -1);
  // Its belly: thick roots that begin and end in each other, over and under.
  const under = (t) => { const v = t * (BELLY.length - 1), k = Math.min(BELLY.length - 2, Math.floor(v)); return mix(BELLY[k], BELLY[k + 1], v - k); }, ROOTS = 46;
  for (let k = 0; k < ROOTS; k += 1) { const from = dice() * TAU, long = 0.9 + 1.3 * dice(), first = dice() * TAU, first2 = dice() * TAU, thick = 1.9 + 2.6 * dice() * dice() + (k % 4 ? 0 : 0.8), steps = Math.round(long * (fine ? 13 : 7)), t0 = ((k * 0.382) % 1), t1 = t0 + (dice() - 0.5) * 0.6, line = Array.from({ length: steps + 1 }, (_, n) => { const s = n / steps, way = from + long * s, t = t0 + (t1 - t0) * s + 0.06 * Math.sin(way * 6 + first), [r, z] = under(Math.min(0.96, Math.max(0.04, t))), mid = [119, -5], sunk = 2.6 * (Math.max(0, 0.16 - s) + Math.max(0, s - 0.84)) / 0.16, off = 1 + (thick * 0.35 + 0.8 * Math.sin(way * 5 + first2) - sunk) / Math.hypot(r - mid[0], z - mid[1]); return at(mid[0] + (r - mid[0]) * off, way, mid[1] + (z - mid[1]) * off); }); g.trunk("bark", line, (t) => thick * (0.12 + 0.88 * Math.min(1, 6 * t, 6 * (1 - t))) * (1 + 0.14 * Math.sin(t * 19 * long + first)), { sides: fine ? 9 : 5, folds: fine ? 4 : 0, deep: 0.22, turn: long }); }
  // The sill the arches stand on: roots that lie close along it, one end over the next.
  for (const [z, off, thick, count] of [[-8.2, 1.2, 3.1, 11], [-9.4, -20.6, 2.6, 9], [-13.6, 0.4, 3, 10]]) for (let k = 0; k < count; k += 1) { const from = (k / count) * TAU, long = (TAU / count) * 1.35, steps = fine ? 14 : 6, first = dice() * TAU; g.trunk("bark", Array.from({ length: steps + 1 }, (_, n) => { const s = n / steps; return at(129 + off + 0.5 * Math.sin(s * 5 + first) - 1.6 * Math.abs(2 * s - 1) ** 6, from + long * s, z + 0.9 * Math.sin(s * 4 + first) + (s - 0.5) * 1.6); }), (t) => thick * (0.3 + 0.7 * Math.min(1, 7 * t, 7 * (1 - t))) * (1 + 0.1 * Math.sin(t * 17 + first)), { sides: fine ? 11 : 5, folds: fine ? 4 : 0, deep: 0.22, turn: 1 }); }
  // Thin roots that hang from it.
  if (fine) for (let n = 0; n < 130; n += 1) { const way = dice() * TAU, r = 109 + 19 * dice(), z = r > 124 ? -17 : -21, long = 4 + 15 * dice() * dice(), sway = (dice() - 0.5) * 4; g.trunk("bark", eased([at(r, way, z), at(r + sway * 0.4, way, z - long * 0.5), at(r - sway * 0.3, way + sway * 0.006, z - long)], 5), (t) => (0.2 + 0.4 * (n % 3 ? 0.4 : 1)) * (1.03 - t), { sides: 3 }); }
  // A house over every bough: a bud wrapped in leaves, with arches in its foot. (The houses on their own world are the same.)
  for (const spoke of SPOKES) for (const [off, big] of [[0, 1], [-6.2, 0.68], [6.6, 0.6]]) bud(g, at(118.5, (spoke + off) * RIGHT, 24.2), stood((spoke + off) * RIGHT), 24 * big, 5.4 * big, lamps);
  // Six boughs, over the lifts of the street, from the wreath round the tree to the ring; in each some thinner ones twisted together.
  for (const spoke of SPOKES) { const way = spoke * RIGHT, { along, out, up } = stood(way), rows = 5, steps = fine ? 26 : 9; for (let k = 0; k < rows; k += 1) { const first = (k / rows) * TAU, line = Array.from({ length: steps + 1 }, (_, n) => { const t = n / steps, r = 30 + 80 * t, open = 2.2 + 5.2 * (2 * t - 1) ** 4, a = first + t * TAU * 0.8, mid = -5 + 7 * Math.sin(Math.PI * t) - 2 * t; return plus(plus(plus([0, 0, 0], out, r), along, Math.cos(a) * open), up, mid + Math.sin(a) * open * 1.1); }); g.trunk("bark", line, (t) => 2.1 + 1.3 * (2 * t - 1) ** 4, { sides: fine ? 12 : 5, folds: fine ? 4 : 0, deep: 0.22, turn: 1 }); }
    for (let n = 0; n < (fine ? 34 : 8); n += 1) { const t = 0.12 + 0.74 * dice(), s = n % 2 ? 1 : -1, from = plus(plus(plus([0, 0, 0], out, 30 + 80 * t), along, s * 1.5), up, -2 + 7 * Math.sin(Math.PI * t)); g.leaf("leaf", from, plus(plus(along.map((v) => v * s), out, 0.5 + 0.4 * dice()), up, 0.45), up, 4 + 4 * dice(), 3 + 2 * dice(), { cup: 0.2, bow: 0.3 }); } }
  // The wreath round the tree that the boughs begin at.
  for (let k = 0; k < 4; k += 1) { const first = (k / 4) * TAU, steps = fine ? 72 : 30; g.trunk("bark", Array.from({ length: steps + 1 }, (_, n) => { const way = (n / steps) * TAU, a = first + way * 5; return at(30 + 3 * Math.cos(a), way, -5 + 3.6 * Math.sin(a)); }), () => 2.5, { sides: fine ? 10 : 5, folds: fine ? 3 : 0, deep: 0.2, turn: 5 }); }
  if (fine) for (const z of [-11.5, 1.5]) g.trunk("gilt", Array.from({ length: 97 }, (_, n) => at(33, (n / 96) * TAU, z)), () => 0.35, { sides: 6 });
};

const tree = (b, g, lamps) => {
  const { fine, dice } = g, HARBOUR = -50;
  // Its bole: stems grown into one, that part above into boughs and below into roots; round the two harbours they give way.
  const STEMS = 15, give = (p) => { for (const s of [-1, 1]) { const side = [p[1], p[2] - HARBOUR], d = Math.hypot(...side); if (p[0] * s > 14 && d < 27) { const k = (27 - d) * 0.96; const l = d || 1; return [p[0], p[1] + (side[0] / l) * k, p[2] + (side[1] / l) * k]; } } return p; };
  for (let k = 0; k < STEMS; k += 1) {
    const first = (k / STEMS) * TAU, luck = dice(), low = -128 - 60 * dice(), high = 78, steps = fine ? 48 : 20, spread = 6 + 14 * dice(), sway = dice() * TAU;
    const line = Array.from({ length: steps + 1 }, (_, n) => { const z = high + (low - high) * (n / steps), r = bole(z) * 0.86, below = Math.max(0, (-112 - z) / (-112 - low)), way = first + (z - 78) * 0.0075 + 0.1 * Math.sin(z * 0.06 + sway); return give(at(z < -112 ? r + spread * below ** 1.6 * (0.6 + 0.4 * Math.sin(below * 5 + sway)) - r * 0.35 * below : r, way + 0.5 * below * Math.sin(sway), z)); });
    g.trunk("bark", line, (t) => { const z = high + (low - high) * t, below = Math.max(0, (-104 - z) / (-104 - low)); return Math.max(0.25, bole(z) * (0.235 + 0.05 * Math.sin(z * 0.05 + sway)) * (1 - 0.93 * below)); }, { sides: fine ? 13 : 7, folds: fine ? 5 : 0, deep: 0.2, turn: 1.5, luck });
  }
  band(b, "earth", BOLE.slice(0, -1).map(([z, r]) => [r * 0.8, z]), { many: fine ? 24 : 12 });
  // Roots that hold the mouths of the harbours.
  for (const s of [-1, 1]) for (let k = 0; k < 5; k += 1) { const first = (k / 5) * TAU, steps = fine ? 40 : 14; g.trunk("bark", Array.from({ length: steps + 1 }, (_, n) => { const t = n / steps, a = first + t * TAU * 0.55, r = 25.4 - 1.2 * t; return [s * (22 + 47 * t), Math.cos(a) * r, HARBOUR + Math.sin(a) * r]; }), (t) => 3.1 - 2.2 * t, { sides: fine ? 12 : 5, folds: fine ? 4 : 0, deep: 0.2, turn: 1 }); }
  // Halls in the bole over the ring: arches with light behind them.
  for (const [z, high, count] of [[24, 8, 8], [43, 7, 7]]) for (let n = 0; n < count; n += 1) {
    const way = (n + 0.5) * (TAU / count), { along, out } = stood(way), r = bole(z + high / 2) * 1.13 + 0.6, half = 2.3, p = (s, u, off = 0) => plus(plus([out[0] * (r + off), out[1] * (r + off), z + u], along, s), [0, 0, 0]);
    g.window("room", [p(-half, 0), p(half, 0), p(half * 0.95, high * 0.62), p(-half * 0.95, high * 0.62)], 2); g.window("room", [p(-half * 0.95, high * 0.62), p(half * 0.95, high * 0.62), p(0.1, high), p(-0.1, high)], 1);
    for (const s of [-1, 1]) { const line = [p(s * half * 0.8, -1.4, -1), p(s * (half + 0.3), 0.8, 0.2), p(s * (half + 0.1), high * 0.6, 0.3), p(0, high + 0.5, 0.2)]; g.trunk("wood", eased(line, fine ? 10 : 4), (t) => 0.75 - 0.25 * t, { sides: fine ? 7 : 4 }); if (fine) g.trunk("gilt", eased(line.map((v) => plus(plus(v, out, 0.45), along, -s * 0.5)), 10), () => 0.12, { sides: 4 }); }
    if (fine) lamps.push([...p(0, high * 0.45, 1), 2.2, WARM]);
  }
  // Its crown: boughs that part and part again, and over their ends pads of leaves in tiers, like a cedar's.
  const pad = (mid, r, luck) => { const count = Math.round((fine ? 0.5 : 0.12) * r * r), big = fine ? 1 : 2.1; for (let n = 0; n < count; n += 1) { const t = Math.sqrt((n + 0.5) / count), a = n * 2.39996 + luck * 9, { out, up } = stood(a), from = plus(plus(mid, out, r * t * (0.74 + 0.3 * Math.sin(a * 2 + luck * 31) ** 2 + 0.1 * dice())), up, r * 0.24 * (1 - t * t) + 1.6 * (dice() - 0.3) + 0.12 * r * Math.sin(a * 3 + luck * 20)), drop = -0.12 - 0.55 * t * t + 0.35 * (dice() - 0.5); g.leaf("leaf", from, plus(out, up, drop), plus(up, out, -drop), (4.6 + 3 * dice()) * big, (3.2 + 1.7 * dice()) * big, { cup: 0.18, bow: 0.16, tip: 0.05, rows: fine ? 2 : 1, across: 2 }); } };
  const BOUGHS = 11; for (let k = 0; k < BOUGHS; k += 1) {
    const tier = k % 3, first = (k / BOUGHS) * TAU + (dice() - 0.5) * 0.35, reach = [70, 52, 28][tier] + 8 * dice(), top = [84, 108, 132][tier] + 8 * dice(), turn = 0.5 * (dice() - 0.5), line = eased([at(4, first, 52), at(8, first, 72), at(reach * 0.42, first + turn * 0.4, 72 + (top - 72) * 0.7), at(reach * 0.8, first + turn, top - 2)], fine ? 16 : 6);
    g.trunk("bark", line, (t) => 5 * (1 - t) ** 1.2 + 0.8, { sides: fine ? 11 : 5, folds: fine ? 4 : 0, deep: 0.2, turn: 1 });
    for (let n = 0; n < 6; n += 1) { const t = [0.5, 0.62, 0.74, 0.86, 0.95, 1][n], spot = line[Math.round(t * (line.length - 1))], a = first + turn + (n === 5 ? 0 : (n % 2 ? 1 : -1) * (0.75 + 0.4 * dice())), long = n === 5 ? reach * 0.2 : reach * (0.2 + 0.18 * dice()), to = plus(plus(spot, stood(a).out, long), [0, 0, 1], 3 + 5 * dice()), r = (n === 5 ? 15 : 11) * (0.8 + 0.45 * dice()); g.trunk("bark", eased([spot, plus(mix(spot, to, 0.5), [0, 0, 1], -1.2), to], fine ? 6 : 3), (q) => 1.5 * (1 - q) + 0.35, { sides: fine ? 6 : 3 });
      if (fine) for (let m = 0; m < 5; m += 1) { const s = stood((m / 5) * TAU + n).out; g.trunk("bark", [plus(to, [0, 0, 1], -0.6), plus(plus(to, s, r * 0.4), [0, 0, 1], 0.4), plus(plus(to, s, r * 0.75), [0, 0, 1], 0.2)], (q) => 0.34 * (1.1 - q), { sides: 3 }); } pad(to, r, dice()); }
  }
  bud(g, [0, 0, 74], stood(0), 58, 9.5, lamps);
};

/** A house of theirs: a bud that stands on `foot`, `tall` and `r` round, wrapped in leaves, with arches of light in its foot and a point of gold. */
const bud = (g, foot, { along, out, up }, tall, r, lamps) => {
  const { fine, dice } = g, ringAt = (a, q, h) => plus(plus(plus(foot, along, Math.cos(a) * q), out, Math.sin(a) * q), up, h), shape = (t) => r * (0.62 + 0.55 * Math.sin(Math.PI * Math.min(1, t * 1.15 + 0.12))) * (1 - t) ** 0.62, ARCHES = fine ? 7 : 5, low = Math.min(4.2, tall * 0.22);
  g.trunk("bark", Array.from({ length: fine ? 9 : 5 }, (_, n) => plus(foot, up, tall * (n / (fine ? 8 : 4)))), (t) => Math.max(0.05, shape(t) * 0.8), { sides: fine ? 14 : 6 });
  for (let n = 0; n < ARCHES; n += 1) { const a = (n / ARCHES) * TAU, c = a + TAU / ARCHES, q = r * 0.98; g.window("room", [ringAt(c, q, 0), ringAt(a, q, 0), ringAt(a, q, low), ringAt(c, q, low)], 1); for (const s of fine ? [-1, 1] : []) { const e = a + (s * TAU) / ARCHES / 2; g.trunk("wood", eased([ringAt(a, q * 1.1, -1.2), ringAt(a, q * 1.06, low * 0.45), ringAt(a + (e - a) * 0.5, q * 1.05, low * 0.85), ringAt(e, q * 1.0, low * 1.08)], 5), (t) => r * (0.085 - 0.04 * t), { sides: 5 }); } }
  const ROWS = fine ? 5 : 3; for (let k = 0; k < ROWS; k += 1) { const t = 0.9 * (k / ROWS), many = fine ? 8 - k : 5, long = tall * (0.34 + 0.06 * k) * (fine ? 1 : 1.2); for (let n = 0; n < many; n += 1) { const a = ((n + (k % 2) / 2 + 0.15 * (dice() - 0.5)) / many) * TAU, h = low * 0.86 + (tall - low) * t, q = shape(h / tall) * 1.02, side = plus(ringAt(a, 1, 0), foot, -1), lean = 0.32 - 0.75 * t; g.leaf("leaf", ringAt(a, Math.max(0.2, q), h), plus(up, side, lean), side, long, (TAU * Math.max(q, r * 0.45) * 1.25) / many, { cup: -0.28, bow: 0.13, tip: k === 0 ? 0.12 : 0.02, rim: k === 0 ? "gilt" : null, both: k === 0 }); } }
  if (fine) { g.trunk("gilt", [0, 0.3, 0.5, 1].map((t) => plus(foot, up, tall * (0.94 + 0.2 * t))), (t) => r * 0.07 * (t < 0.5 && t > 0.2 ? 1.6 : 1) * (1.05 - t), { sides: 6 }); lamps.push([...ringAt(TAU / 4, r * 1.35, low * 0.6), r * 0.28, WARM]); }
};
