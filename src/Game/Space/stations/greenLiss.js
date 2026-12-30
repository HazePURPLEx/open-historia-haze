/*! Open Historia — the station of the green Liss: one tree, and a ring its boughs hold © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The measures are the Wheel's (wheel.js), so that its harbours, its streets and the way round it are the same: the axis along z, up; a plain wall over the street behind the leaves.
import { createGrown, eased, grownPaints, mix, plus, unit } from "./grown.js";
import { hollowCart, hollowHall, hollowMouth, hollowSeen } from "./hollowHall.js";
import { HOLLOWS, hollowStreet } from "./hollowStreet.js";
import { at, band, RIGHT, stood, TAU } from "./rings.js";
import { byLevel, createSlabs, slabsLit } from "./slabs.js";
import { SPOKES } from "./wheel.js";

const WARM = [1, 0.74, 0.36], BAYS = 60, STEP = TAU / BAYS, SILL = -6, HEAD = 8.5;
// The ring, cut across: [how far out, how high]: what is behind its leaves and roots.
const ROOF = [[107.5, 9], [108.5, 19], [113, 24], [120, 25], [126.5, 20], [129.6, 11]], BELLY = [[130.4, SILL], [128.5, -14], [122, -21.5], [113, -21.5], [108.4, -15], [107.6, SILL]];
// How thick the tree is at each height.
const BOLE = [[78, 8.5], [58, 10.5], [36, 13], [14, 18], [-8, 24], [-30, 31.5], [-52, 34], [-70, 31], [-88, 23], [-106, 15], [-126, 9.5]], bole = (z) => { for (let n = 0; n < BOLE.length - 1; n += 1) { const [z0, r0] = BOLE[n], [z1, r1] = BOLE[n + 1]; if (z >= z1) { const t = Math.min(1, Math.max(0, (z0 - z) / (z0 - z1))), s = t * t * (3 - 2 * t); return r0 + (r1 - r0) * s; } } return BOLE.at(-1)[1]; };

// The light of the rooms on the wood round them.
const LIGHT = `{ float r_ = length(o.xy); const vec3 WARM_ = vec3(1.3, .82, .36); if (r_ > 100.) own += c * WARM_ * (r_ > 118. ? .7 : .5) * exp(-max(0., abs(o.z - 1.) - 5.) * .3); else own += c * WARM_ * .25 * smoothstep(40., 10., r_) * smoothstep(20., 50., o.z) * smoothstep(95., 60., o.z); }`;
// Its paints: those of the plates behind, and what is grown.
const PAINTS = { ...slabsLit({ light: LIGHT, skin: [0.15, 0.085, 0.042], shade: [0.09, 0.052, 0.028], edge: [0.25, 0.145, 0.068], glow: [2.2, 1.45, 0.55], cyan: 0, lit: 88 }), earth: { paint: [0.04, 0.034, 0.018], rough: 0.95, metal: 0, plates: 0.2, seams: 0, more: "c = paint * (.4 + 1.1 * cloudy(o * .4, 4)); rough = .95;" }, ...grownPaints({ light: LIGHT }) };
const SOFTLY = { rough: 0.9, metal: 0, plates: 0, seams: 0 };
/** Its harbour (tones.js): bark, moss and wood, and the light of fireflies. */
export const HOLLOW = {
  ink: { sign: "#fff1cf", board: "#17150c", rule: "#5a4a2a", words: "#efe8cf", bright: "#c6a04a", quiet: "#a9b48a" }, day: [0.85, 0.76, 0.48], post: [2.4, 1.45, 0.55], table: [2.2, 1.3, 0.5], street: hollowStreet, stuff: HOLLOWS, hall: hollowHall, cart: hollowCart, seen: hollowSeen, mouth: hollowMouth, pane: [0.20, 0.24, 0.14],
  wall: "#5a3f2a", foot: "#3b2a1c", dark: "#241a10", frame: "#8a6a45", rib: "#5a3f2a", line: "#c6a04a", deck: "#7a6040", grate: "#4a3a26", end: "#5a3f2a", shaft: "#6d4e34", pipes: ["#6d4e34", "#4f7a35", "#5a3f2a", "#8a6a45"], pool: [2.3, 1.55, 0.70], fill: [0.74, 0.70, 0.46], soft: 0.55, lit: 0.8, fire: [1, 0.68, 0.24], tint: [0.95, 0.95, 0.75], lamps: [WARM, WARM],
  paints: { mark: { paint: [0.42, 0.29, 0.08], metal: 0, seams: 0, plates: 0.1 }, rib: { paint: [0.27, 0.18, 0.10], seams: 0, metal: 0 }, deck: { paint: [0.20, 0.145, 0.08], seams: 0, plates: 0.2, metal: 0 }, inside: { paint: [0.12, 0.078, 0.044], seams: 0, plates: 0.1, metal: 0 }, shaft: { paint: [0.16, 0.10, 0.06], seams: 0, metal: 0 }, shade: { paint: [0.03, 0.026, 0.014] }, pipe: { paint: [0.16, 0.10, 0.06], metal: 0 }, strip: { paint: [0.9, 0.7, 0.35], glows: [2.0, 1.25, 0.45] },
    bough: { ...SOFTLY, paint: [0.125, 0.084, 0.048], more: `{ float n_ = cloudy(o * .22, 3), l_ = cloudy(vec3(atan(o.y, o.x) * 22., o.z * .12, length(o.xy) * .3), 3); c = paint * (.50 + .95 * smoothstep(.25, .7, l_)) * (.8 + .4 * n_); c = mix(c, vec3(.050, .066, .026), smoothstep(.58, .74, n_) * .6); own += c * vec3(1., .74, .42) * .7; }` }, moss: { ...SOFTLY, paint: [0.05, 0.08, 0.025], more: "c = paint * (.5 + 1.1 * cloudy(o * .8, 3)); own += c * vec3(1., .8, .35) * .8;" }, green: { ...SOFTLY, both: true, paint: [0.075, 0.135, 0.038], more: "{ float l_ = cloudy(o * 4.2, 2), m_ = cloudy(o * 1.3 + 5., 2); if (l_ * .6 + m_ * .5 < .56) discard; c = paint * (.25 + 1.3 * l_); own += c * vec3(1.1, .85, .35) * .8; }" } },
};
/** For LOOKS of look.js: worked out once. */
export const GREEN = { size: "wheel", harbour: HOLLOW, parts: byLevel((levels) => greenParts(levels)), paints: Object.fromEntries(Object.entries(PAINTS).map(([name, one]) => [`slab-${name}`, one])) };
/** Its parts, as wheelParts of wheel.js gives them. */
export const greenParts = (levels = [0, 1]) => levels.flatMap((level) => [true, false].map((turns) => { const how = { seed: turns ? 23 : 41, fine: !level }, b = createSlabs(how), g = createGrown(how), lamps = []; (turns ? ring : tree)(b, g, lamps); return { level, turns, shapes: [...b.done(), ...g.done()], lamps }; }));

// How high a wood is, along a line: 0 to 1.
const wave1 = (x) => 0.5 + 0.25 * Math.sin(x) + 0.25 * Math.sin(x * 1.7 + 2);
const ring = (b, g, lamps) => {
  const { fine, dice } = g, many = fine ? BAYS * 2 : BAYS;
  band(b, "earth", ROOF, { many }); band(b, "earth", BELLY, { many });
  // Its wall, out to the stars and in to the tree: bark with openings on four floors.
  for (let n = 0; n < BAYS; n += 1) { const a = n * STEP, c = a + STEP; g.window("room", [at(130, a, SILL - 1), at(130, c, SILL - 1), at(129.4, c, HEAD + 6), at(129.4, a, HEAD + 6)]); g.window("room", [at(107.7, c, SILL - 1), at(107.7, a, SILL - 1), at(108.2, a, HEAD + 6), at(108.2, c, HEAD + 6)]); }
  // Boughs that rise before it from the sill, part, and meet under the leaves.
  for (const [r, out] of [[131.2, 1], [106.9, -1]]) for (let n = 0; n < BAYS; n += 2) {
    const way = (n + 0.4 * (dice() - 0.5)) * STEP, full = fine && out > 0, on = (s, z, off = 0) => at(r + off * out, way + s / r, z), wide = STEP * r, up = 1.5 + 2 * dice();
    g.trunk("bark", eased([on(0, SILL - 5, -1.4), on(0.3, SILL + 1, 0.3), on(-0.2, up, 0.2), on(0, HEAD + 5, -0.6), on(0, HEAD + 8, -4)], full ? 9 : 3), (t) => 1.5 - 1.2 * t, { sides: full ? 9 : 4, folds: full ? 4 : 0, deep: 0.2, turn: 0.3 });
    for (const s of [-1, 1]) g.trunk("bark", eased([on(0, SILL + 0.5, 0.1), on(s * wide * 0.12, up + 0.5, 0.4), on(s * wide * 0.5, HEAD + 0.5, 0.3), on(s * wide * 0.86, HEAD + 5, -0.6), on(s * wide * 1.05, HEAD + 8, -4)], full ? 12 : 4), (t) => 0.95 * (1 - t) ** 0.8 + 0.12, { sides: full ? 7 : 3, folds: full ? 3 : 0, deep: 0.18 });
    // Before some of them small lamps hang in a row from the boughs.
    if (out > 0 && n % 4 === 0) { const { up: u, along } = stood(way); for (const s of [-3.4, -1.2, 1.1, 3.1]) { const spot = plus(at(132.4, way, HEAD + 0.8 - 0.5 * Math.cos(s * 2.1)), along, s); if (fine) g.trunk("lamp", [0, 0.3, 0.7, 1].map((t) => plus(spot, u, -0.6 * t)), (t) => 0.04 + 0.19 * Math.sin(Math.PI * t), { sides: 7 }).trunk("bark", [plus(spot, u, 4), plus(spot, u, -0.05)], () => 0.03, { sides: 3 }); if (s === 1.1) lamps.push([...plus(spot, u, -0.3), 1.3, WARM]); } }
  }
  // Its roof: a wood seen from above. Crowns of small leaves, high and low, close together, that hang over the edges.
  const over = [[106.8, 13.5], [106.6, 18], [108.2, 22.4], [112, 25.4], [116.5, 27], [121, 26.6], [125.4, 24], [128.6, 20], [130, 15.6], [130.2, 12.8]];
  for (const [k, [r, z]] of over.entries()) { const edge = k === 0 || k === over.length - 1, count = Math.round((TAU * r) / (edge ? 4.2 : 5) / (fine ? 1 : 2.4)); for (let n = 0; n < count; n += 1) { if (dice() < (edge ? 0.22 : 0.07)) continue; const way = (n + (k % 2) * 0.5 + (dice() - 0.5) * 0.7) * (TAU / count), tall = 2.4 * (wave1(way * 9) + wave1(way * 23 + 4) - 0.8), size = dice(), big = (edge ? 2.5 : 3.6) * (size < 0.4 ? 0.58 : size < 0.8 ? 0.98 : 1.5) * (fine ? 1 : 1.6), hue = [0, 0.15, 0.7, 1][Math.floor(4 * wave1(way * 5 + k * 1.7) * 0.6 + 1.6 * dice()) % 4], { out, up } = stood(way), lean = (r - 118) / 13, top = [...out.map((v) => v * Math.max(-1, Math.min(1, lean)) * 0.7)]; top[2] = up[2]; g.clump(at(Math.min(r + 0.5 * dice(), 134 - big * 0.75), way, z + (edge ? -1.4 * dice() : Math.max(-0.6, tall))), big, { up: unit(top), flat: 0.8, hue, dark: edge ? 0.18 : 0.15 * dice() }); } }
  // Fireflies: small warm lights that stand among the leaves, in loose swarms.
  for (let k = 0; k < 26; k += 1) { const way = dice() * TAU, r = 110 + 17 * dice(), z = 27.6 - ((r - 118) / 11) ** 2 * 3.2; for (let n = 0; n < (fine ? 7 : 2); n += 1) { const spot = at(r + 5 * (dice() - 0.5), way + (dice() - 0.5) * 0.09, z + 1.6 + 2.6 * dice()); g.trunk("lamp", [0, 0.35, 0.65, 1].map((t) => plus(spot, [0, 0, 1], 0.34 * t)), (t) => 0.02 + (fine ? 0.13 : 0.3) * Math.sin(Math.PI * t), { sides: 5 }); if (!n && k % 2) lamps.push([...spot, 1.6, WARM]); } }
  // Its belly: thick roots that begin and end in each other, over and under.
  const under = (t) => { const v = t * (BELLY.length - 1), k = Math.min(BELLY.length - 2, Math.floor(v)); return mix(BELLY[k], BELLY[k + 1], v - k); }, ROOTS = 46;
  for (let k = 0; k < ROOTS; k += 1) { const from = dice() * TAU, long = 0.9 + 1.3 * dice(), first = dice() * TAU, first2 = dice() * TAU, thick = 1.9 + 2.6 * dice() * dice() + (k % 4 ? 0 : 0.8), steps = Math.round(long * (fine ? 13 : 7)), t0 = ((k * 0.382) % 1), t1 = t0 + (dice() - 0.5) * 0.6, line = Array.from({ length: steps + 1 }, (_, n) => { const s = n / steps, way = from + long * s, t = t0 + (t1 - t0) * s + 0.06 * Math.sin(way * 6 + first), [r, z] = under(Math.min(0.96, Math.max(0.04, t))), mid = [119, -5], sunk = 2.6 * (Math.max(0, 0.16 - s) + Math.max(0, s - 0.84)) / 0.16, off = 1 + (thick * 0.35 + 0.8 * Math.sin(way * 5 + first2) - sunk) / Math.hypot(r - mid[0], z - mid[1]); return at(mid[0] + (r - mid[0]) * off, way, mid[1] + (z - mid[1]) * off); }); g.trunk("bark", line, (t) => thick * (0.12 + 0.88 * Math.min(1, 6 * t, 6 * (1 - t))) * (1 + 0.14 * Math.sin(t * 19 * long + first)), { sides: fine ? 9 : 5, folds: fine ? 4 : 0, deep: 0.22, turn: long }); }
  // The sill the arches stand on: roots that lie close along it, one end over the next.
  for (const [z, off, thick, count] of [[-8.2, 1.2, 3.1, 11], [-9.4, -20.6, 2.6, 9], [-13.6, 0.4, 3, 10]]) for (let k = 0; k < count; k += 1) { const from = (k / count) * TAU, long = (TAU / count) * 1.35, steps = fine ? 14 : 6, first = dice() * TAU; g.trunk("bark", Array.from({ length: steps + 1 }, (_, n) => { const s = n / steps; return at(129 + off + 0.5 * Math.sin(s * 5 + first) - 1.6 * Math.abs(2 * s - 1) ** 6, from + long * s, z + 0.9 * Math.sin(s * 4 + first) + (s - 0.5) * 1.6); }), (t) => thick * (0.3 + 0.7 * Math.min(1, 7 * t, 7 * (1 - t))) * (1 + 0.1 * Math.sin(t * 17 + first)), { sides: fine ? 11 : 5, folds: fine ? 4 : 0, deep: 0.22, turn: 1 }); }
  // Thin roots that hang from it.
  if (fine) for (let n = 0; n < 130; n += 1) { const way = dice() * TAU, r = 109 + 19 * dice(), z = r > 124 ? -17 : -21, long = 4 + 15 * dice() * dice(), sway = (dice() - 0.5) * 4; g.trunk("bark", eased([at(r, way, z), at(r + sway * 0.4, way, z - long * 0.5), at(r - sway * 0.3, way + sway * 0.006, z - long)], 5), (t) => (0.2 + 0.4 * (n % 3 ? 0.4 : 1)) * (1.03 - t), { sides: 3 }); }
  // A house over every bough: a bud wrapped in leaves, with arches in its foot. (The houses on their own world are the same.)
  for (const spoke of SPOKES) for (const [off, big] of [[0, 1], [-6.2, 0.68], [6.6, 0.6]]) pod(g, at(118.5, (spoke + off) * RIGHT, 24), stood((spoke + off) * RIGHT), 23 * big, 5.6 * big, lamps);
  // Six boughs, over the lifts of the street, from the wreath round the tree to the ring; in each some thinner ones twisted together.
  for (const spoke of SPOKES) { const way = spoke * RIGHT, { along, out, up } = stood(way), rows = 5, steps = fine ? 26 : 9; for (let k = 0; k < rows; k += 1) { const first = (k / rows) * TAU, line = Array.from({ length: steps + 1 }, (_, n) => { const t = n / steps, r = 23 + 87 * t, open = 2.2 + 5.2 * (2 * t - 1) ** 4, a = first + t * TAU * 0.8, mid = -5 + 7 * Math.sin(Math.PI * t) - 2 * t; return plus(plus(plus([0, 0, 0], out, r), along, Math.cos(a) * open), up, mid + Math.sin(a) * open * 1.1); }); g.trunk("bark", line, (t) => (2.1 + 1.3 * (2 * t - 1) ** 4) * Math.min(1, 0.12 + t * 9, 0.3 + (1 - t) * 12), { sides: fine ? 12 : 5, folds: fine ? 4 : 0, deep: 0.22, turn: 1 }); }
    for (let n = 0; n < (fine ? 30 : 8); n += 1) { const t = 0.08 + 0.84 * dice(), s = dice() * 2 - 1; g.clump(plus(plus(plus([0, 0, 0], out, 30 + 80 * t), along, s * 3.4), up, -2.4 + 7 * Math.sin(Math.PI * t) - 2 * t + 2.2 * (1 - s * s)), 1.5 + 1.5 * dice(), { cards: fine ? 5 : 2 }); } }
  // The wreath round the tree that the boughs begin at.
  for (let k = 0; k < 4; k += 1) { const first = (k / 4) * TAU, steps = fine ? 72 : 30; g.trunk("bark", Array.from({ length: steps + 1 }, (_, n) => { const way = (n / steps) * TAU, a = first + way * 5; return at(30 + 3 * Math.cos(a), way, -5 + 3.6 * Math.sin(a)); }), () => 2.5, { sides: fine ? 10 : 5, folds: fine ? 3 : 0, deep: 0.2, turn: 5 }); }
};

const tree = (b, g, lamps) => {
  const { fine, dice } = g, HARBOUR = -50;
  // Its bole: stems grown into one, that part above into boughs and below into roots; round the two harbours they give way.
  const STEMS = 15, give = (p) => { for (const s of [-1, 1]) { const side = [p[1], p[2] - HARBOUR], d = Math.hypot(...side); if (p[0] * s > 14 && d < 29.5) { const k = 29.5 - d; const l = d || 1; return [p[0], p[1] + (side[0] / l) * k, p[2] + (side[1] / l) * k]; } } return p; };
  for (let k = 0; k < STEMS; k += 1) {
    const first = (k / STEMS) * TAU, luck = dice(), low = -128 - 60 * dice(), high = 78, steps = fine ? 48 : 20, spread = 6 + 14 * dice(), sway = dice() * TAU;
    const line = Array.from({ length: steps + 1 }, (_, n) => { const z = high + (low - high) * (n / steps), r = bole(z) * 0.86, below = Math.max(0, (-112 - z) / (-112 - low)), way = first + (z - 78) * 0.0075 + 0.1 * Math.sin(z * 0.06 + sway); return give(at(z < -112 ? r + spread * below ** 1.6 * (0.6 + 0.4 * Math.sin(below * 5 + sway)) - r * 0.35 * below : r, way + 0.5 * below * Math.sin(sway), z)); });
    g.trunk("bark", line, (t) => { const z = high + (low - high) * t, below = Math.max(0, (-104 - z) / (-104 - low)); return Math.max(0.25, bole(z) * (0.235 + 0.05 * Math.sin(z * 0.05 + sway)) * (1 - 0.93 * below)); }, { sides: fine ? 13 : 7, folds: fine ? 5 : 0, deep: 0.2, turn: 1.5, luck });
  }
  band(b, "earth", BOLE.slice(0, -1).map(([z, r]) => [r * 0.8, z]), { many: fine ? 24 : 12 });
  // Roots that hold the mouths of the harbours.
  for (const s of [-1, 1]) for (let k = 0; k < 5; k += 1) { const first = (k / 5) * TAU, steps = fine ? 40 : 14; g.trunk("bark", Array.from({ length: steps + 1 }, (_, n) => { const t = n / steps, a = first + t * TAU * 0.55, r = 25.4 - 1.2 * t; return [s * (22 + 47 * t), Math.cos(a) * r, HARBOUR + Math.sin(a) * r]; }), (t) => 3.1 - 2.2 * t, { sides: fine ? 12 : 5, folds: fine ? 4 : 0, deep: 0.2, turn: 1 }); }
  // Homes in the bole over the ring: galleries of openings between the stems, on ledges of root.
  for (const [z, high] of [[12, 8.2], [27, 8.2], [42, 8.2]]) { const r = (h) => bole(z + h) * 1.115 + 0.25, many = fine ? 14 : 8; for (let n = 0; n < many; n += 1) { const a = (n / many) * TAU, c = ((n + 1) / many) * TAU; g.window("room", [at(r(0), a, z), at(r(0), c, z), at(r(high), c, z + high), at(r(high), a, z + high)]); }
    for (const [h, thick] of [[-0.3, 0.9], [high * 0.5, 0.5], [high + 0.2, 0.8]]) g.trunk("bark", Array.from({ length: fine ? 49 : 17 }, (_, n) => { const a = (n / (fine ? 48 : 16)) * TAU; return at(r(h) + 0.45, a, z + h + 0.35 * Math.sin(a * 3 + z)); }), (t) => thick * (1 + 0.25 * Math.sin(t * 40)), { sides: fine ? 7 : 4 });
    for (let n = 0; n < (fine ? 16 : 6); n += 1) { const a = dice() * TAU; g.clump(at(r(high) + 0.8, a, z + high + 0.8), 1.1 + 1.1 * dice(), { cards: fine ? 5 : 2 }); } for (let n = 0; n < 5; n += 1) if (fine) lamps.push([...at(r(high) + 1.6, (n / 5) * TAU + z, z + high * 0.96), 1.2, WARM]); }
  // The two harbours, wrapped in bark; round each mouth a wreath of roots with warm lamps in it.
  for (const s of [-1, 1]) {
    const on = (x, r, a) => [s * x, Math.cos(a) * r, HARBOUR + Math.sin(a) * r]; g.trunk("bark", Array.from({ length: fine ? 13 : 5 }, (_, n) => [s * (28 + 45.6 * (n / (fine ? 12 : 4))), 0, HARBOUR]), (t) => 25.2 - 1 * t + 0.35 * Math.sin(t * 14), { sides: fine ? 60 : 24, folds: fine ? 17 : 0, deep: 0.05, turn: 0.18, luck: 0.4 });
    for (let k = 0; k < 7; k += 1) { const first = (k / 7) * TAU, steps = fine ? 64 : 24; g.trunk("bark", Array.from({ length: steps + 1 }, (_, n) => { const a = 3.6 + k * 0.9 + (n / steps) * TAU * 1.05, w = first + a * 4; return on(74.3 + 0.75 * Math.sin(w), 20.9 + 3.1 * Math.cos(w), a); }), (t) => (1.35 + 0.2 * Math.sin(t * 37 + k)) * Math.min(1, 0.1 + t * 22, 0.1 + (1 - t) * 22), { sides: fine ? 9 : 4, folds: fine ? 3 : 0, deep: 0.18, turn: 5 }); }
    for (let n = 0; n < 12; n += 1) { const a = ((n + 0.5) / 12) * TAU, spot = on(76.4, 19.4, a); if (fine) g.trunk("lamp", [0, 0.3, 0.7, 1].map((t) => on(75.9 + 0.9 * t, 19.4, a)), (t) => 0.05 + 0.3 * Math.sin(Math.PI * t), { sides: 7 }); lamps.push([...spot, 2.4, WARM]); }
    for (let n = 0; n < (fine ? 26 : 8); n += 1) { const a = 0.35 + 2.45 * dice(); g.clump(on(34 + 40 * dice(), 25.2, a), 1.6 + 1.8 * dice(), { up: unit([0, Math.cos(a), Math.sin(a)]), cards: fine ? 5 : 2 }); }
  }
  // Its crown: boughs that part and part again, and over their ends pads of leaves in tiers, like a cedar's.
  const pad = (mid, r, luck) => { const count = Math.round((fine ? 0.17 : 0.05) * r * r) + 2; for (let n = 0; n < count; n += 1) { const t = Math.sqrt((n + 0.4) / count), a = n * 2.39996 + luck * 9, { out, up } = stood(a), big = (fine ? 3.4 : 6) * (0.75 + 0.5 * dice()) * (1.15 - 0.3 * t); g.clump(plus(plus(mid, out, r * t * (0.8 + 0.35 * dice())), up, r * 0.26 * (1 - t * t) + 1.4 * (dice() - 0.4)), big, { flat: 0.62, up: unit(plus(up, out, t * 0.4)), dark: 0.2 * dice() }); } };
  const BOUGHS = 11; for (let k = 0; k < BOUGHS; k += 1) {
    const tier = k % 3, first = (k / BOUGHS) * TAU + (dice() - 0.5) * 0.35, reach = [70, 52, 28][tier] + 8 * dice(), top = [84, 108, 132][tier] + 8 * dice(), turn = 0.5 * (dice() - 0.5), line = eased([at(4, first, 52), at(8, first, 72), at(reach * 0.42, first + turn * 0.4, 72 + (top - 72) * 0.7), at(reach * 0.8, first + turn, top - 2)], fine ? 16 : 6);
    g.trunk("bark", line, (t) => 5 * (1 - t) ** 1.2 + 0.8, { sides: fine ? 11 : 5, folds: fine ? 4 : 0, deep: 0.2, turn: 1 });
    for (let n = 0; n < 6; n += 1) { const t = [0.5, 0.62, 0.74, 0.86, 0.95, 1][n], spot = line[Math.round(t * (line.length - 1))], a = first + turn + (n === 5 ? 0 : (n % 2 ? 1 : -1) * (0.75 + 0.4 * dice())), long = n === 5 ? reach * 0.2 : reach * (0.2 + 0.18 * dice()), to = plus(plus(spot, stood(a).out, long), [0, 0, 1], 3 + 5 * dice()), r = (n === 5 ? 15 : 11) * (0.8 + 0.45 * dice()); g.trunk("bark", eased([spot, plus(mix(spot, to, 0.5), [0, 0, 1], -1.2), to], fine ? 6 : 3), (q) => 1.5 * (1 - q) + 0.35, { sides: fine ? 6 : 3 });
      if (fine) for (let m = 0; m < 5; m += 1) { const s = stood((m / 5) * TAU + n).out; g.trunk("bark", [plus(to, [0, 0, 1], -0.6), plus(plus(to, s, r * 0.4), [0, 0, 1], 0.4), plus(plus(to, s, r * 0.75), [0, 0, 1], 0.2)], (q) => 0.34 * (1.1 - q), { sides: 3 }); } pad(to, r, dice()); }
  }
};

/** A house of theirs: a bole grown hollow on `foot`, `tall` and `r` round, with openings on every floor, a crooked top and leaves on it. */
const pod = (g, foot, { along, out, up }, tall, r, lamps) => {
  const { fine, dice } = g, lean = (dice() - 0.5) * 0.12 * tall, on = (a, q, h) => plus(plus(plus(foot, along, Math.cos(a) * q + lean * (h / tall) ** 2), out, Math.sin(a) * q), up, h), shape = (h) => r * (1.12 - 0.3 * Math.sin(Math.min(1, (h / tall) * 1.6) * 1.2) - 0.3 * (h / tall) ** 2), floors = Math.max(2, Math.round((tall * 0.62) / 4.1)), many = fine ? 12 : 6;
  for (let k = 0; k < floors; k += 1) for (let n = 0; n < many; n += 1) { const a = (n / many) * TAU, c = ((n + 1) / many) * TAU, h = k * 4.1, q0 = shape(h), q1 = shape(h + 4.1); g.window("room", [on(c, q0, h), on(a, q0, h), on(a, q1, h + 4.1), on(c, q1, h + 4.1)]); }
  for (let k = 0; k < 6; k += 1) { const first = (k / 6) * TAU; g.trunk("bark", Array.from({ length: fine ? 13 : 5 }, (_, n) => { const t = n / (fine ? 12 : 4), h = -2 + (tall + 2) * t; return on(first + t * 1.5, Math.max(0.3, shape(Math.max(0, h)) * (h < 1 ? 1.12 : 1.02) * (1 - Math.max(0, (t - 0.7) / 0.3) * 0.75)), h); }), (t) => r * (0.17 - 0.09 * t), { sides: fine ? 7 : 4, folds: fine ? 3 : 0, deep: 0.2 }); }
  for (let n = 0; n < (fine ? 15 : 5); n += 1) { const t = n / (fine ? 15 : 5), a = n * 2.4; g.clump(on(a, r * (0.95 - 0.8 * t), tall * (0.7 + 0.36 * t)), r * (0.62 - 0.12 * t) * (fine ? 1 : 1.5), { flat: 0.8, dark: 0.1 * dice() }); }
  for (let n = 0; n < (fine ? 9 : 0); n += 1) { const a = dice() * TAU; g.clump(on(a, shape(0) * 1.25, 0.3), 1.2 + dice(), { cards: 5 }); } if (fine) lamps.push([...on(TAU / 4, shape(3) * 1.2, 3), r * 0.25, WARM]);
};
