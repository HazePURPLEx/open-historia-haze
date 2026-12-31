/*! Open Historia — the boats of the Liss, where one gets into them, and the gates of light they sail through © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The family of made/kitShips.js, made for the top of the water: a pearl body drawn out like a cowrie, two horns at its bow that carry a pearl of light between them, fins like a ray's at its sides, a fan of lit shell behind the
// seats, and over all of it a drop of clear glass (boat/looks.js draws that, because one sees through it). All in metres, the nose to -z, the water at 0. Part of the kits in kit.js.
import { mix } from "./noise.js";
import { blend, OF } from "./net.js";
import { GLOW, GOLD, less, mouth, PEARL, SEA, SHADE, ship, TURN } from "./kitShips.js";

/** Half its length before and behind the middle, half its width, how deep it lies, where its driver sits and holds the wheel, and where others sit. */
export const BOAT = { bow: 4.0, stern: 3.6, wide: 1.42, deep: 0.45, deck: 0.20, seat: { x: 0, z: -0.62 }, helm: { x: 0, y: 1.14, z: -1.28 }, seats: [[-0.72, 1.32, Math.PI / 2], [0.72, 1.32, -Math.PI / 2], [0, 1.98, 0]], fin: { x: 1.16, y: 0.16, z: 0.55 } };
const CORAL = "#c9784f", long = BOAT.bow + BOAT.stern, at = (v) => v * long - BOAT.bow;
/** Along the boat, 0 at the bow and 1 at the stern: half as wide as, the edge as high as, and the keel as low as. */
export const wideAt = (v) => 1.36 * Math.sin(Math.PI * Math.min(1, 0.006 + 0.990 * v ** 0.72)) ** 0.60 + 0.012, edgeAt = (v) => 0.42 + 0.95 * (1 - v) ** 4.2 + 0.30 * v ** 6, keelAt = (v) => mix(edgeAt(v) - 0.03, -0.46 + 0.30 * v ** 4, Math.min(1, v / 0.30) ** 0.55 * (1 - Math.max(0, (v - 0.86) / 0.14) ** 2.4 * 0.97));
// Its skin: `a` 0 at the right edge, 1 at the keel, 2 at the left one. It bellies out under the edge, as a shell does.
const hull = (a, v, k = 1) => { const s = a < 1 ? 1 : -1, d = a < 1 ? a : 2 - a, c = Math.cos((d * Math.PI) / 2), w = wideAt(v) * k; return [s * w * Math.abs(c) ** 0.72 * (1 + 0.13 * Math.sin(d * Math.PI) ** 1.2), mix(edgeAt(v), keelAt(v), Math.sin((d * Math.PI) / 2) ** 1.25), at(v)]; };
/** How far round its skin it is so high: for the line of light over the water. */
const roundTo = (v, y) => { const e = edgeAt(v), k = keelAt(v); return (2 / Math.PI) * Math.asin(Math.min(1, Math.max(0, (e - y) / Math.max(0.01, e - k)) ** 0.8)); };
/** How wide it is inside at the height of the deck; and its sheets are laid closer towards its two ends. */
function inner(v) { return Math.max(0.012, wideAt(v) * 0.86 - 0.03 * Math.min(1, (1 - v) * 9)); }
const floorAt = (v) => Math.min(inner(v), Math.abs(hull(roundTo(v, BOAT.deck), v)[0])) * 0.93, round = (v) => v + 0.06 * Math.sin(Math.PI * 2 * v) * -1;
/** The opening of its deck, and the glass over it: `u` round from the right over the top to the left, `v` from its nose to where the fan begins. */
const OPEN = [0.135, 0.985];
export const domeAt = (u, v) => { const t = mix(OPEN[0], OPEN[1], v), a = u * Math.PI, up = 1.54 * Math.sin(Math.PI * Math.min(1, 0.015 + 0.80 * v ** 0.74)) ** 0.72 * (1 - 0.42 * v ** 3), c = Math.cos(a), s = Math.sin(a), e = edgeAt(t) + 0.10; return [Math.sign(c) * Math.abs(c) ** 0.86 * inner(t) * (1 + 0.10 * Math.sin(a) ** 2), e + up * Math.max(0, s) ** 0.90, at(t)]; };
const from = () => [0, 0.2, 0];

const skiff = (fine) => {
  const n = ship(fine), near = fine > 0.3;
  n.skin((u, v) => hull(u * 2, round(v)), 26, 36, (u, v) => HULL(hull(u * 2, round(v))[1]), OF.litshell, { from, skin: (u, v) => [0.10 + 0.36 * Math.max(0, 1 - Math.abs(u - 0.5) * 0.4) * Math.min(1, Math.max(0, hull(u * 2, round(v))[1] / 0.5)), 0.5] });
  // (The rim between its edge and the glass: broad, soft, and rolled in.)
  for (const s of [-1, 1]) n.skin((u, v) => { const w = wideAt(v), i = v < OPEN[0] ? w * 0.02 : inner(v), k = u; return [s * mix(w, i, k), edgeAt(v) + 0.12 * Math.sin(k * Math.PI * 0.62) + (v < OPEN[0] ? 0.05 * k : 0), at(v)]; }, 6, 30, PEARL, OF.shell, { from: () => [0, -4, 0] });
  if (!near) {
    // (Far off: the glass as a dark bright body, the gold edge, the light at the water.)
    n.skin((u, v) => domeAt(u, 0.02 + v * 0.93), 10, 10, (u, v) => CABIN(1 - 1.4 * Math.abs(u - 0.5)), OF.lamp, { from }); for (const s of [0, 1]) { n.sheet((u, v) => { const p = hull(s ? 2 : 0, 0.02 + v * 0.96, 1.015); return [p[0], p[1] + (u - 0.5) * 0.09, p[2]]; }, 1, 10, GOLD, OF.metal); n.sheet((u, v) => { const t = 0.05 + v * 0.93, y = 0.13, p = hull(s ? 2 - roundTo(t, y) : roundTo(t, y), t, 1.02); return [p[0], p[1] + (u - 0.5) * 0.10, p[2]]; }, 1, 10, GLOW, OF.light); }
    fan(n, fine); horns(n, fine); return n.done();
  }
  for (const s of [0, 1]) {
    const g = (a) => (s ? 2 - a : a); n.edge((v) => hull(g(0), 0.004 + v * 0.992, 1.012), (v) => 0.034 + 0.014 * Math.sin(Math.PI * v), 34, GOLD, OF.metal, 6); n.edge((v) => { const t = mix(OPEN[0], 1, v * 0.985); return [(s ? -1 : 1) * inner(t), edgeAt(t) + 0.115, at(t)]; }, 0.022, 28, GOLD, OF.metal, 5);
    // (The line of light just over the water, a thread of gold above it, and the painted sea below.)
    const line = (y, k = 1.012) => (v) => { const t = 0.055 + v * 0.925; return hull(g(roundTo(t, y + 0.42 * Math.max(0, 0.16 - t) / 0.16)), t, k); }; n.lit(line(0.135), 0.052, 40, GLOW); n.edge(line(0.215, 1.022), 0.012, 40, GOLD, OF.metal, 4);
    // (Flutes over its side, from the stern forward, as on a shell.)
    for (let k = 0; k < 7; k += 1) n.edge((v) => { const t = 0.97 - v * (0.62 - k * 0.055), a = 0.07 + 0.052 * k + 0.16 * v * (k / 7); return hull(g(a), t, 1.0); }, (v) => 0.013 * (1 - v) + 0.002, 14, k % 3 ? SHADE : PEARL, OF.shell, 4);
    // (Out of its stern: a thread of gold that rises and ends in light, and the mouth it drives itself with.)
    n.edge((v) => [(s ? -1 : 1) * (0.52 + 0.30 * v + 0.10 * Math.sin(v * 3)), 0.62 + 0.62 * v ** 1.6, 3.36 + 0.95 * v - 0.25 * v * v], (v) => 0.034 * (1 - v) + 0.009, 12, GOLD, OF.metal, 5); n.lit((v) => [(s ? -1 : 1) * (0.82 + 0.02 * v), 1.17 + 0.10 * v, 4.02 + v * 0.05], 0.05, 2, GLOW, [1, 0, 0]); mouth(n, (s ? -1 : 1) * 0.40, -0.02, 3.42, 0.15, 0.8);
  }
  // Inside: the deck, woven seats round its back, the driver's own seat like the half of a shell, and the stalk of the wheel.
  n.skin((u, v) => { const t = mix(0.15, 0.975, v), w = floorAt(t); return [(u - 0.5) * 2 * w, BOAT.deck, at(t)]; }, 8, 20, (u, v) => DECK(0.5 + 0.5 * Math.cos(v * 26 + Math.abs(u - 0.5) * 9)), OF.litshell, { skin: () => [0.52, 0.5], from: () => [0, -9, 0] });
  for (const s of [-1, 1]) n.skin((u, v) => { const t = mix(0.15, 0.975, v); return [s * mix(floorAt(t), inner(t), u ** 0.6), mix(BOAT.deck, edgeAt(t) + 0.10, u), at(t)]; }, 5, 20, (u) => SIDE(u), OF.litshell, { skin: (u) => [0.20 + 0.34 * u, 0.5], from: () => [s * 9, 0, 0] });
  n.skin((u, v) => { const t = 0.15; return [(u - 0.5) * 2 * mix(floorAt(t), inner(t), v ** 0.6), mix(BOAT.deck, edgeAt(t) + 0.12, v), at(t) - 0.12 * Math.sin(v * 3)]; }, 6, 5, (u, v) => SIDE(v), OF.litshell, { skin: () => [0.34, 0.5], from: () => [0, 0, -99] });
  { const ring = (v) => { const a = (v - 0.5) * 3.5; return [Math.sin(a), Math.cos(a)]; }, /* (Seven shells side by side, their backs standing up in ribs.) */ shell = (v) => Math.abs(Math.sin(v * 7 * Math.PI)) ** 0.55, lie = (r_, y_, up = 0) => (v) => { const [x, z] = ring(v), long_ = Math.min(1, 1.25 - 0.25 * Math.abs(v - 0.5)), k = shell(v), r = r_ * (1 - 0.055 * (1 - k)) + 0.012 * up * Math.sin(v * 98), y = y_ - (0.035 + 0.13 * up) * (1 - k); return [x * r * 0.86 * long_, y - 0.02 + BOAT.deck * 0.9, 0.98 + z * r * 1.45]; }, row = [[0.58, 0.05, "#7c4631"], [0.62, 0.40, CORAL], [0.68, 0.475, CORAL], [0.90, 0.475, CORAL], [0.96, 0.52, CORAL], [1.02, 0.80, CORAL], [1.08, 0.84, CORAL], [1.12, 0.78, CORAL]]; n.sheet((u, v) => { const k = u * (row.length - 1), i = Math.min(row.length - 2, Math.floor(k)), f = k - i; return lie(mix(row[i][0], row[i + 1][0], f), mix(row[i][1], row[i + 1][1], f), Math.max(0, (u - 0.55) / 0.45))(v); }, 14, less(84, fine, 14), (u, v) => WOVEN((u < 0.18 ? 0.1 : 0.45 + 0.55 * shell(v)) * (0.86 + 0.14 * Math.sin(v * 98))), OF.litshell, { flip: true, skin: () => [0.58, 0.5] }); n.edge((v) => lie(1.10, 0.842, 1)(0.01 + v * 0.98), 0.018, 84, GOLD, OF.metal, 5); }
  { const { x, z } = BOAT.seat, D = BOAT.deck - 0.02; n.lathe([[0.03, 0.16], [0.10, 0.10], [0.28, 0.09], [0.37, 0.24], [0.415, 0.27]].map(([y, q]) => [y + D, q]), 16, PEARL, OF.shell, { x, z }); n.lathe([[0.405, 0.27], [0.465, 0.265], [0.475, 0.18], [0.47, 0.001]].map(([y, q]) => [y + D, q]), 16, CORAL, OF.litshell, { skin: () => [0.34, 0.5], x, z }); n.skin((u, v) => { const a = (u - 0.5) * 2.5, r = 0.29 + 0.10 * v, up = D + 0.44 + 0.62 * v * (1 - 0.35 * (u * 2 - 1) ** 2); return [x + Math.sin(a) * r, up, z + Math.cos(a) * r * 0.95 + 0.05 * v]; }, 12, 6, PEARL, OF.shell, { from: () => [x, 0.7, z - 2] }); n.skin((u, v) => { const a = (u - 0.5) * 2.3, r = 0.265 + 0.09 * v, up = D + 0.47 + 0.55 * v * (1 - 0.35 * (u * 2 - 1) ** 2); return [x + Math.sin(a) * r, up, z + Math.cos(a) * r * 0.95 + 0.04 * v]; }, 12, 5, CORAL, OF.litshell, { skin: () => [0.34, 0.5], from: () => [x, 0.7, z + 3] }); n.edge((v) => { const u = v, a = (u - 0.5) * 2.5, up = D + 0.44 + 0.62 * (1 - 0.35 * (u * 2 - 1) ** 2); return [x + Math.sin(a) * 0.39, up, z + Math.cos(a) * 0.37 + 0.05]; }, 0.014, 14, GOLD, OF.metal, 5); }
  { const { x, y, z } = BOAT.helm; n.edge((v) => [x, mix(BOAT.deck, y - 0.08, v), z - 0.52 + 0.10 * Math.sin(v * 2.4) + 0.42 * v * v], (v) => 0.075 - 0.045 * v, 12, PEARL, OF.shell, 8); n.edge((v) => { const a = v * TURN; return [x + Math.cos(a) * 0.05, y - 0.09 + Math.sin(a) * 0.045, z - 0.075 + Math.sin(a) * 0.03]; }, 0.013, 10, GOLD, OF.metal, 5); }
  // (The ribs of the glass, gold and thin; the keel of white it hangs from.)
  for (const v_ of [0.30, 0.55, 0.80]) n.edge((v) => domeAt(v, v_), 0.017, 20, GOLD, OF.metal, 5); n.edge((v) => domeAt(0.5, 0.02 + v * 0.80), (v) => 0.034 - 0.012 * v, 22, PEARL, OF.shell, 6);
  for (const s of [0.13, 0.87]) n.lit((v) => { const p = domeAt(s, 0.10 + v * 0.80); return [p[0] * 0.985, p[1], p[2]]; }, 0.018, 22, "#ffd9a0");
  // (Under it two blades to rise on, with light behind them.)
  for (const [z, w] of [[-0.9, 1.25], [2.1, 0.95]]) { n.skin((u, v) => [0.05 * Math.sin(u * TURN) * (1 - 0.4 * v), mix(-0.36, -1.02, v), z + (u < 0.5 ? u * 4 - 1 : 3 - u * 4) * 0.20 + 0.24 * v], 8, 3, PEARL, OF.shell, { from: () => [0, -0.6, z] }); for (const s of [-1, 1]) { n.sheet((u, v) => [s * v * w, -1.02 + 0.16 * v * v, z + 0.10 + 0.34 * v ** 1.6 + u * 0.36 * (1 - 0.65 * v)], 2, 6, SEA, OF.shell); n.lit((v) => [s * v * w, -1.02 + 0.16 * v * v, z + 0.46 + 0.34 * v ** 1.6 - 0.234 * v], 0.05, 6, GLOW, [0, 0, 1]); } }
  fan(n, fine); horns(n, fine); return n.done();
};
const HULL = (() => { const run = blend([[0, "#0d4c58"], [0.36, "#1b7f86"], [0.50, "#bfe0dc"], [0.58, "#eef1f0"], [1, "#f6f6f2"]]); return (y) => run((y + 0.46) / 1.1); })(), CABIN = blend([[0, "#0b3a44"], [0.35, "#157a80"], [0.7, "#b98f57"], [1, "#f0c68c"]]), DECK = blend([[0, "#b98a5c"], [1, "#d9b68a"]]), SIDE = blend([[0, "#8a5a40"], [0.5, "#d8c2a2"], [1, "#eef1f0"]]), WOVEN = blend([[0, "#8a4a3c"], [0.5, "#d99a86"], [0.8, "#f3d6c6"], [1, "#fbeee4"]]);
/** Behind the seats: a fan of thin shell, light in it, that the glass grows out of. */
function fan(n, fine) {
  const RIBS = 9, on = (u, v, o = 0) => { const p = domeAt(0.5 + (u - 0.5) * 0.985, mix(0.80, 1, v)), k = Math.abs(Math.sin(u * RIBS * Math.PI)) ** 0.6, e = edgeAt(0.97) + 0.1; return [p[0] * (1.0 + o), e + (p[1] - e) * (1 + o + 0.10 * k * (1 - v)) * (1 - v ** 2.4) + 0.02 * (1 - v), p[2] - 0.16 * k * (1 - v) + o * 0.6]; };
  n.skin((u, v) => on(u, v, 0.045), RIBS * (fine > 0.3 ? 5 : 2), 7, PEARL, OF.litshell, { from, skin: (u) => [0.52, u * RIBS] }); { const y = edgeAt(0.985) + 0.13, z = at(0.985) - 0.02; n.lathe([[y - 0.24, 0.06], [y - 0.16, 0.13], [y - 0.05, 0.155], [y + 0.03, 0.135], [y + 0.09, 0.05], [y + 0.10, 0.001]], less(14, fine, 6), PEARL, OF.litshell, { z, skin: () => [0.7, 0.5] }); } n.sheet((u, v) => on(u, v, 0.0), less(RIBS * 5, fine, 10), less(6, fine, 2), "#ffdcae", OF.litshell, { skin: (u) => [0.62, u * RIBS] }); if (fine > 0.3) { n.edge((v) => { const p = on(v, 0, 0.022); return [p[0], p[1], p[2] - 0.012]; }, 0.026, RIBS * 7, GOLD, OF.metal, 5); for (let k = 1; k < RIBS; k += 1) n.edge((v) => on(k / RIBS, v, 0.05), 0.012, 8, GOLD, OF.metal, 4); }
}
/** Two horns that bend towards each other before the bow, a pearl of light between them. */
function horns(n, fine) {
  for (const s of [-1, 1]) { const line = (v) => { const p = hull(s > 0 ? 0.02 : 1.98, 0.17 * (1 - v) ** 1.0 + 0.0, 1), q = v * v; return [p[0] + s * (0.40 * Math.sin(v * Math.PI * 0.80) - 0.10 * q), p[1] + 0.02 + 0.24 * q, p[2] - 0.92 * v ** 1.8]; }; n.edge(line, (v) => 0.095 * (1 - v) ** 0.7 + 0.016, 20, PEARL, OF.litshell, 8); if (fine > 0.3) { n.edge((v) => { const p = line(0.10 + 0.86 * v); return [p[0], p[1] + 0.10 * (1 - v) ** 0.8 + 0.012, p[2]]; }, 0.013, 14, GOLD, OF.metal, 4); const [x, y, z] = line(1); n.lathe([[-0.045, 0.001], [-0.03, 0.034], [0, 0.045], [0.03, 0.034], [0.045, 0.001]].map(([h, q]) => [y + h, q]), 8, GOLD, OF.metal, { x, z }); } }
  const y = edgeAt(0) + 0.13, z = -4.36, ball = (r) => Array.from({ length: 9 }, (_, k) => { const a = (k / 8 - 0.5) * Math.PI; return [y + Math.sin(a) * r, Math.max(0.001, Math.cos(a) * r)]; }); n.lathe(ball(0.115), less(16, fine, 6), "#d9fbff", OF.light, { z }); if (fine > 0.3) { n.edge((v) => { const a = v * TURN; return [Math.cos(a) * 0.155, y + Math.sin(a) * 0.155, z]; }, 0.012, 22, GOLD, OF.metal, 5); n.edge((v) => [0, mix(edgeAt(0.01), y - 0.15, v), mix(-3.93, z, v ** 0.7)], 0.02, 6, GOLD, OF.metal, 5); }
}
/** A fin, by itself: it folds up at rest, lies out while it drives, and dips when it turns. Its root is at 0, `s` 1: the right one. */
const finOf = (s) => (fine) => {
  const n = ship(fine), on = (t, c) => [s * t * 1.72, 0.10 * Math.sin(t * Math.PI) - 0.10 * t * t, -0.75 + 1.95 * t ** 1.6 + c * 1.55 * (1 - t ** 2.3) ** 0.72 + 0.05 * c], thick = (t, c) => 0.055 * (1 - t) ** 0.8 * Math.sin(Math.PI * Math.min(1, 0.05 + c * 0.92)) ** 0.6 + 0.004;
  for (const up of [1, -1]) { const p = (t, c) => { const q = on(t, c); return [q[0], q[1] + up * thick(t, c), q[2]]; }, away = () => [s * 0.8, up > 0 ? -9 : 9, 0.6]; n.skin((u, v) => p(u * 0.66, v), 8, 6, up > 0 ? PEARL : SHADE, OF.shell, { from: away }); n.skin((u, v) => p(0.66 + u * 0.34, v), 6, 5, (u) => TIP(u), OF.shell, { from: away }); }
  if (fine > 0.3) for (const c of [0.30, 0.55, 0.80]) n.edge((v) => { const p = on(0.05 + 0.80 * v, c - 0.10 * v); return [p[0], p[1] + thick(0.05 + 0.80 * v, c) + 0.004, p[2]]; }, (v) => 0.008 * (1 - v) + 0.003, 8, GLOW, OF.light, 4);
  n.edge((v) => on(v * 0.985, 0.01), (v) => 0.026 * (1 - v * 0.6), 18, GOLD, OF.metal, 5); n.lit((v) => { const p = on(0.10 + v * 0.88, 1); return [p[0], p[1] + 0.012, p[2]]; }, 0.045, 16, GLOW, [0, 0, 1]); return n.done();
};
const TIP = blend([[0, "#dfeeec"], [0.35, "#3fa9ab"], [1, "#0f6a78"]]);
/** The wheel: a ring of gold that floats over its stalk, light in its inside, and three thin rays. It leans the way he steers. */
const helm = (fine) => { const n = ship(fine), r = 0.215, on = (a, q, o = 0) => [Math.cos(a) * q, Math.sin(a) * q * 0.80 + o * 0.6, Math.sin(a) * q * 0.60 - o * 0.8]; n.edge((v) => on(v * TURN, r), 0.0165, 36, GOLD, OF.metal, 8); n.edge((v) => on(v * TURN, r - 0.024), 0.006, 36, GLOW, OF.light, 4); for (let k = 0; k < 3; k += 1) n.edge((v) => on((k / 3) * TURN + Math.PI / 2 + 0.55 * v, 0.045 + (r - 0.06) * v), 0.0075, 8, PEARL, OF.shell, 5); n.lathe([[-0.03, 0.001], [-0.02, 0.03], [0.012, 0.036], [0.03, 0.001]], 12, "#bff6ff", OF.light); return n.done(); };

/** A landing: a crescent of pale stone on one leg that holds a boat in its bay, gold at its edge, light under it, a lamp like a bud. The water is to -z; `long` 12 across, its walk 3.2 deep, its top at 0. */
export const LANDING = { half: 6.2, deep: 3.3 };
const landing = (fine) => {
  const n = ship(fine), H = LANDING.half, D = LANDING.deep, front = (x) => -D + 1.15 * Math.exp(-((x / 3.4) ** 4)) - 0.0 + 0.25 * (Math.abs(x) / H) ** 2, edge = (u) => { const x = (u - 0.5) * 2 * H, k = Math.max(0, (Math.abs(x) - H + 1.4) / 1.4); return [x, mix(front(x), 0, k ** 2.2)]; };
  n.sheet((u, v) => { const [x, z] = edge(u); return [x, 0.004, mix(0.35, z, v)]; }, less(44, fine, 14), 3, "#e9e6dc", OF.paved, { face: () => [0, 1, 0] }); n.skin((u, v) => { const [x, z] = edge(u); return [x, -0.42 * v, z - 0.16 * Math.sin(v * 2.6)]; }, 44, 5, PEARL, OF.shell, { from: () => [0, 0, 6] }); n.skin((u, v) => { const [x, z] = edge(u); return [x * (1 - 0.25 * v), -0.42 - 0.75 * v ** 1.5, mix(z, 0.35, v)]; }, 30, 4, SHADE, OF.shell, { from: () => [0, 6, 0] });
  n.edge((v) => { const [x, z] = edge(v); return [x, 0.015, z - 0.005]; }, 0.035, 60, GOLD, OF.metal, 5); n.edge((v) => { const [x, z] = edge(v); return [x, -0.34, z - 0.155]; }, 0.022, 60, GLOW, OF.light, 4);
  // (Two posts like buds, that a boat is held by: no rope, only light from one to the other.)
  for (const s of [-1, 1]) { const x = s * 4.35, z = front(x) + 0.42; n.lathe([[0, 0.17], [0.05, 0.13], [0.40, 0.07], [0.78, 0.085], [0.95, 0.15], [1.02, 0.155]], less(16, fine, 7), PEARL, OF.shell, { x, z }); n.lathe([[1.0, 0.13], [1.16, 0.15], [1.30, 0.09], [1.38, 0.001]], less(16, fine, 7), "#ffdca6", OF.lamp, { x, z }); n.lathe([[0.985, 0.158], [1.015, 0.168], [1.045, 0.158]], less(18, fine, 7), GOLD, OF.metal, { x, z }); }
  return n.done();
};
/** What leads down to a landing from a bank a metre higher: broad steps between two pearl cheeks that roll out like the lips of a shell, and pale slabs from their foot to the landing. In the landing's own measures, behind it. */
const quaystair = (fine) => {
  const n = ship(fine), HIGH = 0.97, W = 1.5, STEPS = 6, z0 = 2.35, z1 = 4.75; n.sheet((u, v) => [(u - 0.5) * 2 * W, 0.002, mix(z0 + 0.05, 0.2, v)], 1, 1, "#e9e6dc", OF.paved, { face: () => [0, 1, 0] });
  for (let k = 0; k < STEPS; k += 1) { const y = ((k + 1) / STEPS) * HIGH, a = mix(z0, z1, k / STEPS), b = mix(z0, z1, (k + 1) / STEPS); n.sheet((u, v) => [(u - 0.5) * 2 * W, y, mix(b, a, v)], 1, 1, "#eceae2", OF.paved, { face: () => [0, 1, 0] }); n.sheet((u, v) => [(u - 0.5) * 2 * W, mix(y, y - HIGH / STEPS, v), a], 1, 1, PEARL, OF.shell, { face: () => [0, 0, -1] }); n.sheet((u, v) => [(u - 0.5) * 2 * (W - 0.08), y - 0.035 - 0.02 * v, a - 0.004], 1, 1, GLOW, OF.light, { face: () => [0, 0, -1] }); }
  for (const s of [-1, 1]) { const line = (v) => [s * (W + 0.10 + 0.55 * Math.max(0, v - 0.72) ** 1.6 * 4), mix(HIGH + 0.52, 0.10, Math.min(1, v * 1.15) ** 1.5) , mix(z1 + 0.1, 0.55, v)]; n.skin((u, v) => { const p = line(v), a = u * TURN; return [p[0] + Math.cos(a) * 0.09, Math.max(-0.05, p[1] + Math.sin(a) * 0.09 - (Math.sin(a) < 0 ? p[1] * -Math.sin(a) : 0)), p[2]]; }, 12, 22, PEARL, OF.shell, { from: () => [s * W, 0.2, 2] }); n.edge((v) => { const p = line(v); return [p[0], p[1] + 0.095, p[2]]; }, 0.018, 24, GOLD, OF.metal, 5); }
  return n.done();
};
/** A gate for boats: a hoop that stands in the water, thin as the great ring over their city; boat/gates.js spreads the light in it. `GATE.r` from its middle to its inside, the middle `GATE.up` over the water. */
export const GATE = { r: 6.2, up: 2.6 };
const gate = (fine) => {
  const n = ship(fine), { r, up } = GATE, ring = (a, q, z = 0) => [Math.cos(a) * q, up + Math.sin(a) * q, z], wing = (a, c, out) => { const t = (out ? 0.42 : 0.10) * Math.sin(Math.PI * Math.min(1, 0.04 + c * 0.92)) ** 0.7 * (1 + 0.35 * Math.sin(a)); return ring(a, r + 0.12 + (out ? t : -t), (c - 0.5) * (1.7 + 0.5 * Math.sin(a))); };
  for (const out of [true, false]) n.sheet((u, v) => wing(u * TURN, v, out), less(72, fine, 24), less(8, fine, 3), out ? PEARL : SHADE, OF.shell, { flip: !out }); for (const e of [0.0, 1.0]) n.edge((v) => wing(v * TURN, e, true), 0.055, 80, GOLD, OF.metal, 6); n.edge((v) => ring(v * TURN, r - 0.02, 0), 0.045, 80, GLOW, OF.light, 5);
  if (fine > 0.2) for (let k = 0; k < 24; k += 1) { const a = (k / 24) * TURN; n.edge((v) => wing(a, 0.03 + v * 0.94, true), 0.022, 6, k % 6 ? SHADE : GOLD, k % 6 ? OF.shell : OF.metal, 4); } return n.done();
};
// (What of a landing stops a boat, and not who walks on it: so it ends just under its top; and its two posts, which stop both.)
const HELD = [{ x: 0, z: -0.9, w: 5.5, d: 1.25, y: -1.4, high: -0.03 }, { x: -4.7, z: -2.2, w: 1.0, d: 0.75, y: -1.4, high: -0.03 }, { x: 4.7, z: -2.2, w: 1.0, d: 0.75, y: -1.4, high: -0.03 }, [-4.35, -2.55, 0.17], [4.35, -2.55, 0.17]];
/** [how it is made, how far off each of its plainer nets begins, does it throw a shadow, what of it is solid]. */
export const boatShapes = () => ({ skiff: [skiff, [26, 90, 900], true, 0], skiffFin0: [finOf(-1), [26, 90, 600], true, 0], skiffFin1: [finOf(1), [26, 90, 600], true, 0], skiffHelm: [helm, [30], false, 0], landing: [landing, [70, 220, 1600], true, HELD], quaystair: [quaystair, [70, 220, 900], true, [-1, 1].map((s) => ({ x: s * 1.62, z: 2.7, w: 0.12, d: 2.1, y: -0.5, high: 1.6 }))], seagate: [gate, [120, 420, 3000], true, 0] });
