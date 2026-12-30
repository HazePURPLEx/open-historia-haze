/*! Open Historia — a shop one can look into from right before its window: its front, its room and all that is for sale © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Everything here has its own shape, down to an apple and the handle of the door. One shop is built once and set down before every house that has one (shops.js).
// The light in it is worked out once for each of its points: what the lamps under the ceiling throw, what comes in by the window, and what stands in the way.
// Metres: x along the front, y up from the paving, z out to the street; the glass is at 0 and the room behind it.
import { Matrix4, Vector3 } from "three";
import { hash } from "../ground/land.js";
import { SHIPPED } from "../human/tones.js";
import { builder, KIND } from "./shapes.js";

const { panel, printed, metal, lamp, paint } = KIND, { white: WHITE, dark: DARK, steel: STEEL, orange: ORANGE, blue: BLUE, cool: COOL, warm: WARM } = SHIPPED, PLATE = "#dcddda", GREY = "#9a9d9e";
/** What a shop is made of besides (shops.js draws them): a printed label, the skin of a fruit, a full bottle, a letter that is lit by night, bread. */
export const OWN = Object.freeze({ label: 40, fruit: 41, bottle: 42, letter: 43, crust: 44 });
/** Half as wide as it is, how deep and how high its room is, and where its door stands. */
export const ROOM = Object.freeze({ half: 3.8, deep: 4.3, high: 3.4, top: 3.85, door: [1.15, 2.95] });
const { label, fruit, bottle, letter, crust } = OWN, H = ROOM.half, D = ROOM.deep;

const v = new Vector3(), sides = [[[-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]], [[1, -1, -1], [-1, -1, -1], [-1, 1, -1], [1, 1, -1]], [[1, -1, 1], [1, -1, -1], [1, 1, -1], [1, 1, 1]], [[-1, -1, -1], [-1, -1, 1], [-1, 1, 1], [-1, 1, -1]], [[-1, 1, 1], [1, 1, 1], [1, 1, -1], [-1, 1, -1]], [[-1, -1, -1], [1, -1, -1], [1, -1, 1], [-1, -1, 1]]];
/** A block that may lie aslant: `m` puts it where it goes, then half its width, height and depth. */
const slab = (b, m, w, h, d, kind, hex, luck = 0) => { for (const side of sides) b.quad(side.map(([x, y, z]) => v.set(x * w, y * h, z * d).applyMatrix4(m).toArray()), kind, hex, { luck }); };
const at = (x, y, z, ax = 0, ay = 0, az = 0) => new Matrix4().makeRotationY(ay).multiply(new Matrix4().makeRotationX(ax)).multiply(new Matrix4().makeRotationZ(az)).setPosition(x, y, z);
const flatOn = (b, m, w, h, kind, hex, luck, skin) => b.sheet((s, t) => v.set((s * 2 - 1) * w, (t * 2 - 1) * h, 0).applyMatrix4(m).toArray(), 1, 1, kind, hex, { luck, skin });

// --- Letters, as strokes on a field one high: [[x, y], …] each.
const bow = (cx, cy, rx, ry, from, to, steps = 8) => Array.from({ length: steps + 1 }, (_, n) => { const a = ((from + ((to - from) * n) / steps) * Math.PI) / 180; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; });
const STROKES = {
  A: [0.7, [[0, 0], [0.35, 1], [0.7, 0]], [[0.13, 0.33], [0.57, 0.33]]], B: [0.58, [[0.3, 0.53], [0, 0.53]], [[0, 0], [0, 1], ...bow(0.3, 0.765, 0.24, 0.235, 90, -90)], [...bow(0.3, 0.265, 0.28, 0.265, 90, -90), [0, 0]]], C: [0.68, bow(0.38, 0.5, 0.38, 0.5, 50, 310, 14)],
  E: [0.52, [[0.52, 1], [0, 1], [0, 0], [0.52, 0]], [[0, 0.52], [0.44, 0.52]]], F: [0.5, [[0.5, 1], [0, 1], [0, 0]], [[0, 0.52], [0.42, 0.52]]], G: [0.74, [...bow(0.38, 0.5, 0.38, 0.5, 50, 350, 14), [0.74, 0.45], [0.45, 0.45]]], H: [0.62, [[0, 0], [0, 1]], [[0.62, 0], [0.62, 1]], [[0, 0.52], [0.62, 0.52]]], K: [0.6, [[0, 0], [0, 1]], [[0.58, 1], [0, 0.42]], [[0.2, 0.6], [0.6, 0]]],
  L: [0.48, [[0, 1], [0, 0], [0.48, 0]]], O: [0.78, bow(0.39, 0.5, 0.39, 0.5, 0, 360, 18)], R: [0.6, [[0, 0], [0, 1], ...bow(0.3, 0.75, 0.26, 0.25, 90, -90), [0, 0.5]], [[0.28, 0.5], [0.6, 0]]], S: [0.56, [...bow(0.28, 0.745, 0.26, 0.255, 40, 270, 9), ...bow(0.28, 0.25, 0.28, 0.25, 90, -140, 9).slice(1)]], T: [0.62, [[0, 1], [0.62, 1]], [[0.31, 1], [0.31, 0]]], Y: [0.66, [[0, 1], [0.33, 0.48], [0.66, 1]], [[0.33, 0.48], [0.33, 0]]],
};
const written = (b, word, x, y, z, high, hex) => {
  const gap = 0.24, long = [...word].reduce((sum, one) => sum + STROKES[one][0] + gap, -gap) * high, thick = high * 0.075; let from = x - long / 2;
  for (const one of word) { const [wide, ...lines] = STROKES[one]; for (const line of lines) for (let n = 1; n < line.length; n += 1) { const [ax, ay] = line[n - 1], [bx, by] = line[n], dx = (bx - ax) * high, dy = (by - ay) * high, far = Math.hypot(dx, dy); slab(b, at(from + ((ax + bx) / 2) * high, y + ((ay + by) / 2) * high, z, 0, 0, Math.atan2(dy, dx)), far / 2 + thick * 0.85, thick, 0.03, letter, hex); } from += (wide + gap) * high; }
};

// --- The front: a foot cast from the ground of the place, four panes and a door with two wings in a dark frame, plates over them with the shop's name, a thin roof with a line of light under it.
const PANES = [[-H, -1.42], [-1.42, 1], [3.1, H]];
/** `clays`: human/tones.js claysOf. */
export const front = (word, clays) => {
  const b = builder(), [d0, d1] = ROOM.door, bolt = (x, y, z) => b.box(x, z, 0.012, 0.006, y - 0.012, y + 0.012, metal, STEEL), post = (x, w, deep = 0.075) => b.box(x, 0, w, deep, 0, 2.86, metal, DARK);
  // Under the windows: cast slabs with an open joint between them, a steel sill, a dark foot.
  for (const [a, c] of PANES) { const w = (c - a) / 2, x = (a + c) / 2, many = Math.max(1, Math.round(w)); b.box(x, 0, w, 0.03, 0, 0.5, paint, DARK).box(x, 0.02, w + 0.015, 0.105, 0.5, 0.535, metal, STEEL).box(x, 0, w, 0.095, 0, 0.09, metal, DARK); for (let n = 0; n < many; n += 1) { const half = (c - a) / many / 2 - 0.012; b.box(a + ((n + 0.5) * (c - a)) / many, 0.035, half, 0.045, 0.1, 0.49, printed, clays[2], { luck: 0.2 * n, r: 0.012 }); } }
  for (const x of [-H + 0.045, -1.42, 1.06, 3.04, H - 0.045]) { post(x, 0.045); b.box(x, 0.078, 0.014, 0.004, 0.56, 2.8, metal, STEEL); }
  b.box(0, 0, H, 0.05, 2.3, 2.34, metal, DARK).box(0, 0, H, 0.07, 2.82, 2.92, metal, DARK);
  // The door: two wings with glass in steel frames, plates to push, long handles, hinges, a grating to step on.
  const mid = (d0 + d1) / 2 - 0.005; b.box(mid, 0.2, 0.98, 0.3, 0, 0.028, metal, "#5c6266"); for (let n = 0; n < 24; n += 1) b.box(mid - 0.92 + n * 0.08, 0.2, 0.012, 0.28, 0.028, 0.036, metal, STEEL);
  for (const s of [-1, 1]) {
    const x = mid + s * 0.45, w = 0.435; for (const [ox, y0, y1, hw] of [[-w + 0.04, 0.05, 2.28, 0.04], [w - 0.04, 0.05, 2.28, 0.04], [0, 0.05, 0.42, w], [0, 2.17, 2.28, w], [0, 1.0, 1.08, w]]) b.box(x + ox, -0.01, hw, 0.028, y0, y1, metal, DARK);
    b.box(x, 0.022, w - 0.06, 0.004, 0.1, 0.36, metal, STEEL); for (const e of [-1, 1]) for (const y of [0.13, 0.33]) bolt(x + e * 0.35, y, 0.028); b.box(x, 0.02, w - 0.09, 0.003, 1.025, 1.055, paint, ORANGE);
    const hx = mid + s * 0.075; b.bar([hx, 0.62, 0.085], [hx, 1.6, 0.085], 0.015, metal, "#b9bdc0", { sides: 10 }); for (const y of [0.7, 1.52]) b.bar([hx, y, 0.012], [hx, y, 0.085], 0.01, metal, STEEL, { sides: 8 }); for (const y of [0.35, 1.2, 2.0]) b.bar([mid + s * 0.895, y - 0.06, 0.03], [mid + s * 0.895, y + 0.06, 0.03], 0.013, metal, STEEL, { sides: 8 });
  }
  flatOn(b, at(mid - 0.45, 1.19, 0.022), 0.13, 0.085, label, "#ffffff", 62, (s, t) => [s, t]);
  // The board: a dark plate between two white ones, each a little before the wall, with bolts in their corners; an orange mark, a grille for the air, and the name on two rails.
  b.box(0, 0.0, H, 0.06, 2.92, ROOM.top + 0.02, paint, "#4a5055"); const plates = [[-H + 0.02, -2.26], [-2.24, 1.9], [1.92, H - 0.02]]; for (const [n, [a, c]] of plates.entries()) { b.box((a + c) / 2, 0.075, (c - a) / 2, 0.03, 2.97, 3.62, n === 1 ? paint : panel, n === 1 ? "#2f353a" : PLATE, { luck: 0.31 * n, r: 0.012 }); for (const x of [a + 0.06, c - 0.06]) for (const y of [3.02, 3.57]) bolt(x, y, 0.108); }
  b.box(-3.55, 0.107, 0.06, 0.004, 3.08, 3.51, paint, ORANGE).box(-3.4, 0.107, 0.02, 0.004, 3.08, 3.51, paint, ORANGE); b.box(-2.78, 0.107, 0.34, 0.004, 3.12, 3.47, paint, DARK); for (let n = 0; n < 9; n += 1) slab(b, at(-2.78, 3.145 + n * 0.038, 0.118, 0.6), 0.33, 0.003, 0.018, metal, STEEL);
  for (const y of [3.17, 3.43]) b.box(-0.17, 0.112, 1.42, 0.007, y - 0.008, y + 0.008, metal, STEEL); written(b, word, -0.17, 3.145, 0.155, 0.31, COOL);
  b.box(2.86, 0.107, 0.3, 0.004, 3.14, 3.45, paint, DARK); for (const [x, y, w] of [[2.86, 3.37, 0.22], [2.79, 3.295, 0.15], [2.82, 3.22, 0.18]]) b.box(x, 0.113, w, 0.003, y - 0.012, y + 0.012, lamp, BLUE);
  // A thin roof out over the pavement on four arms, its edge white with a line of blue light, and cool light under it.
  b.box(0, 0.42, H, 0.42, 3.72, 3.78, panel, WHITE, { luck: 0.6 }).box(0, 0.85, H, 0.014, 3.69, 3.8, panel, PLATE, { luck: 0.6 }).box(0, 0.868, H - 0.05, 0.004, 3.735, 3.75, lamp, BLUE).box(0, 0.42, H - 0.3, 0.05, 3.7, 3.72, lamp, COOL); for (const x of [-3.72, -1.3, 1.3, 3.72]) { b.box(x, 0.42, 0.025, 0.4, 3.66, 3.72, metal, DARK); b.bar([x, 3.36, 0.09], [x, 3.68, 0.62], 0.016, metal, STEEL, { sides: 8 }).box(x, 0.105, 0.045, 0.012, 3.28, 3.44, metal, STEEL); }
  // On one post a small box with a round eye, and a cable up to it.
  b.box(3.04, 0.11, 0.05, 0.035, 1.42, 1.62, panel, PLATE, { r: 0.012 }).box(3.04, 0.147, 0.03, 0.002, 1.54, 1.59, lamp, BLUE).bar([3.04, 1.62, 0.1], [3.04, 2.84, 0.1], 0.008, metal, DARK, { sides: 6 });
  return b.done();
};
/** The glass: every pane by itself, a hair out of line with the next as real ones are. */
export const panes = () => { const b = builder(), [d0, d1] = ROOM.door, mid = (d0 + d1) / 2 - 0.005, put = (a, c, y0, y1, z = 0) => b.quad([[a, y0, z], [c, y0, z], [c, y1, z], [a, y1, z]], KIND.glass, "#ffffff", { luck: hash(Math.round(a * 9), Math.round(y0 * 9), 4) }); for (const [a, c] of PANES) { put(a, c, 0.55, 2.3); put(a, c, 2.36, 2.82); } put(d0, d1, 2.36, 2.82); for (const s of [-1, 1]) { const x = mid + s * 0.45; put(x - 0.34, x + 0.34, 0.42, 1, -0.01); put(x - 0.34, x + 0.34, 1.08, 2.17, -0.01); } return b.done(); };

// --- Things for sale
const spun = new Matrix4();
/** One fruit: `form(t)` how wide it is from its stem (0) to its other end (1), as [out, up]. */
const FORMS = {
  apple: (t) => { const a = t * Math.PI, dip = 0.32 * Math.exp(-((t / 0.13) ** 2)) + 0.14 * Math.exp(-(((1 - t) / 0.1) ** 2)); return [Math.sin(a) * (1.04 - 0.1 * t), Math.cos(a) * 0.93 - dip * Math.cos(a)]; },
  round: (t) => [Math.sin(t * Math.PI), Math.cos(t * Math.PI) * 0.96], lemon: (t) => { const a = t * Math.PI; return [Math.sin(a) ** 1.25 * 0.82, Math.cos(a) * 1.12 + 0.12 * Math.cos(a) ** 9]; }, pear: (t) => { const a = t * Math.PI; return [Math.sin(a) * (0.55 + 0.42 * t ** 0.9), Math.cos(a) * 1.25]; }, tomato: (t) => { const a = t * Math.PI; return [Math.sin(a) * 1.05, Math.cos(a) * 0.8 - 0.25 * Math.exp(-((t / 0.14) ** 2))]; },
};
const one = (b, form, x, y, z, r, hex, seed) => { const shape = FORMS[form], m = spun.makeRotationY(hash(seed, 1, 5) * 6.283).multiply(at(0, 0, 0, (hash(seed, 2, 5) - 0.5) * 1.9, 0, (hash(seed, 3, 5) - 0.5) * 1.9)).setPosition(x, y, z).clone(), size = r * (0.92 + 0.16 * hash(seed, 4, 5)); b.sheet((s, t) => { const [out, up] = shape(Math.min(0.999, Math.max(0.001, t))), a = -s * 6.2832, wob = 1 + 0.03 * Math.sin(a * 3 + seed); return v.set(Math.cos(a) * out * size * wob, up * size, Math.sin(a) * out * size * wob).applyMatrix4(m).toArray(); }, 9, 6, fruit, hex, { luck: hash(seed, 5, 5), skin: (s, t) => [s, t] });
  if (form !== "round" && form !== "lemon") { const p = v.set(0, size * 0.6, 0).applyMatrix4(m).toArray(), q = v.set(size * 0.12, size * 1.12, 0).applyMatrix4(m).toArray(); b.bar(p, q, 0.0022, KIND.trodden, form === "tomato" ? "#4d6b2a" : "#5b4128", { sides: 4 }); } };
/** An open white tray with a rim to lift it by, `m` where the middle of its floor is. It is filled with rows of fruit, some more lie on top. */
const crate = (b, m, w, d, { form, r, hex }, seed) => {
  for (const s of [-1, 1]) { slab(b, m.clone().multiply(at(0, 0.07, s * d)), w, 0.07, 0.005, paint, PLATE); slab(b, m.clone().multiply(at(s * w, 0.07, 0)), 0.005, 0.07, d, paint, PLATE); slab(b, m.clone().multiply(at(0, 0.142, s * (d + 0.006))), w + 0.012, 0.006, 0.013, paint, WHITE); slab(b, m.clone().multiply(at(s * (w + 0.006), 0.142, 0)), 0.013, 0.006, d + 0.012, paint, WHITE); } slab(b, m.clone().multiply(at(-w * 0.62, 0.075, d + 0.0058)), 0.05, 0.02, 0.001, paint, ORANGE);
  slab(b, m.clone().multiply(at(0, 0.004, 0)), w, 0.004, d, paint, GREY); const p = new Vector3(), across = Math.floor((w - 0.01) / r), deep = Math.floor((d - 0.01) / (r * 0.9)); let n = seed * 100;
  for (let j = 0; j < deep; j += 1) for (let i = 0; i < across; i += 1) { n += 1; p.set(-w + ((i + 0.5 + (j % 2) * 0.3) * (2 * w - r * 0.6)) / across, 0.095 + (hash(n, 6, 5) - 0.5) * 0.02, -d + ((j + 0.5) * 2 * d) / deep).applyMatrix4(m); one(b, form, p.x, p.y, p.z, r, hex[Math.floor(hash(n, 7, 5) * hex.length)], n); }
  for (let k = 0; k < across * deep * 0.38; k += 1) { n += 1; p.set((hash(n, 8, 5) - 0.5) * 2 * (w - r * 2), 0.095 + r * 1.35, (hash(n, 9, 5) - 0.5) * 2 * (d - r * 2)).applyMatrix4(m); one(b, form, p.x, p.y, p.z, r, hex[Math.floor(hash(n, 7, 5) * hex.length)], n); }
};
const FRUIT = [
  { form: "apple", r: 0.041, hex: ["#a3201c", "#b5352a", "#8f1a1c", "#c25a35"] }, { form: "round", r: 0.043, hex: ["#ea7a10", "#f08a1e", "#df6c0c"] }, { form: "lemon", r: 0.034, hex: ["#f0c41c", "#f5d23a", "#e6b414"] }, { form: "apple", r: 0.04, hex: ["#7d9a35", "#8ba73f", "#93a544"] },
  { form: "tomato", r: 0.038, hex: ["#b3261a", "#bd3a20", "#a81f18"] }, { form: "pear", r: 0.037, hex: ["#a9a444", "#b3a94e", "#9a9a3c"] }, { form: "round", r: 0.03, hex: ["#5b2740", "#6a2f45", "#4d2138"] }, { form: "round", r: 0.045, hex: ["#e39a3e", "#eaa850", "#d88732"] },
];
// Full bottles, jars, tins, boxes and bags, each with its label turned to whoever comes in: how wide they are, and what draws one at x, y, z facing (sx, sz).
const round = (b, x, y, z, rings, kind, hex, luck) => b.lathe(x, z, rings.map(([up, r]) => [y + up, r]), kind, hex, { sides: 10, luck });
const wrap = (b, x, y0, y1, z, r, cell, turn, half = 1.25) => b.sheet((s, t) => { const a = turn + (s - 0.5) * 2 * half; return [x + Math.sin(a) * r, y0 + (y1 - y0) * t, z + Math.cos(a) * r]; }, 5, 1, label, "#ffffff", { luck: cell, skin: (s, t) => [s, t] });
const GOODS = {
  wine: { wide: 0.082, high: 0.31, put(b, x, y, z, turn, cell, hex) { round(b, x, y, z, [[0, 0.036], [0.19, 0.037], [0.225, 0.03], [0.245, 0.0145], [0.3, 0.014], [0.3, 0.001]], bottle, hex, 0.4); round(b, x, y, z, [[0.25, 0.0155], [0.302, 0.0155], [0.303, 0.001]], paint, "#7a2a22"); wrap(b, x, y + 0.06, y + 0.155, z, 0.0378, cell, turn); } },
  oil: { wide: 0.075, high: 0.27, put(b, x, y, z, turn, cell, hex) { round(b, x, y, z, [[0, 0.032], [0.16, 0.033], [0.2, 0.012], [0.25, 0.012], [0.25, 0.001]], bottle, hex, 0.8); round(b, x, y, z, [[0.235, 0.0145], [0.268, 0.0145], [0.269, 0.001]], metal, "#c0a050"); wrap(b, x, y + 0.04, y + 0.135, z, 0.0338, cell, turn); } },
  jar: { wide: 0.092, high: 0.125, put(b, x, y, z, turn, cell, hex) { round(b, x, y, z, [[0, 0.036], [0.006, 0.04], [0.085, 0.04], [0.098, 0.034]], bottle, hex, 0.7); round(b, x, y, z, [[0.098, 0.036], [0.118, 0.037], [0.121, 0.001]], metal, "#b9b2a0"); wrap(b, x, y + 0.02, y + 0.075, z, 0.0408, cell, turn); } },
  tin: { wide: 0.08, high: 0.11, put(b, x, y, z, turn, cell) { round(b, x, y, z, [[0, 0.035], [0.003, 0.0365], [0.107, 0.0365], [0.11, 0.035], [0.107, 0.033], [0.107, 0.001]], metal, "#b8bcbd"); wrap(b, x, y + 0.006, y + 0.103, z, 0.0368, cell, turn, 3.1); } },
  box: { wide: 0.15, high: 0.23, put(b, x, y, z, turn, cell, hex) { const m = at(x, y + 0.113, z, 0, turn); slab(b, m, 0.068, 0.113, 0.03, paint, hex); flatOn(b, m.clone().multiply(at(0, 0, 0.0305)), 0.066, 0.111, label, "#ffffff", cell, (s, t) => [s, t]); } },
  bag: { wide: 0.13, high: 0.2, put(b, x, y, z, turn, cell, hex) { const m = at(x, y, z, 0, turn), side = (front_) => b.sheet((s, t) => { const u = s * 2 - 1, puff = 0.032 * Math.sqrt(Math.max(0, 1 - u ** 4)) * (1 - Math.max(0, t - 0.8) / 0.2) * Math.min(1, 0.65 + t * 2) + 0.003; return v.set(u * 0.055 * front_, t * 0.19, puff * front_).applyMatrix4(m).toArray(); }, 6, 5, paint, hex); side(1); slab(b, m.clone().multiply(at(0, 0.18, 0)), 0.05, 0.012, 0.007, paint, "#cfc8b8"); b.sheet((s, t) => { const u = (s * 2 - 1) * 0.72, y1 = 0.03 + 0.12 * t; return v.set(u * 0.055, y1, 0.0365 * Math.sqrt(1 - u ** 4)).applyMatrix4(m).toArray(); }, 4, 1, label, "#ffffff", { luck: cell, skin: (s, t) => [s, t] }); } },
};
const TINTS = { wine: ["#1d2f1c", "#232016", "#5a2222"], oil: ["#a08a22", "#8f7a1e"], jar: ["#9b3a1e", "#c07a1c", "#6d1f2c", "#8a6a2c"], tin: ["#ffffff"], box: ["#c9b08a", "#a8503a", "#3f6a72", "#d8cdb0"], bag: ["#c8b38c", "#7d5a3c", "#e0d8c6"] };
/** A board full of goods from x0 to x1, in groups of the same thing. `turn`: which way they look. `along(l, s)`: where l metres along the board and s metres in from its edge is. */
const filled = (b, from, to, y, room, turn, along, seed) => {
  let l = from, n = seed * 50; while (l < to - 0.12) {
    n += 1; const names = Object.keys(GOODS).filter((key) => GOODS[key].high < room), key = names[Math.floor(hash(n, 1, 6) * names.length)], thing = GOODS[key], many = 3 + Math.floor(hash(n, 2, 6) * 4), cell = Math.floor(hash(n, 3, 6) * 40), hex = TINTS[key][Math.floor(hash(n, 4, 6) * TINTS[key].length)];
    for (let k = 0; k < many && l + thing.wide < to; k += 1, l += thing.wide) { if (hash(n, k, 7) < 0.07) continue; for (let row = 0; row < (key === "box" || key === "bag" || k % 2 ? 1 : 2); row += 1) { const [x, z] = along(l + thing.wide / 2, 0.055 + row * thing.wide * 1.02); thing.put(b, x, y, z, turn + (hash(n, k, 9) - 0.5) * 0.25, cell, hex); if (key === "tin" && room > 0.25 && row === 0 && k % 3 !== 2) thing.put(b, x, y + 0.111, z, turn + (hash(n, k, 10) - 0.5) * 0.4, cell, hex); } } l += 0.03;
  }
};
const loaf = (b, x, y, z, long, r, turn, seed) => b.sheet((s, t) => { const a = s * 6.2832, k = Math.sqrt(Math.max(0, 1 - (t * 2 - 1) ** 4)), cut = 1 + 0.06 * Math.max(0, Math.sin(a)) * Math.sin(t * long * 70 + s * 3), l = (t - 0.5) * long, px = Math.cos(a) * r * k * cut, py = Math.max(-0.55, Math.sin(a)) * r * 0.82 * k * cut + r * 0.45, c = Math.cos(turn), q = Math.sin(turn); return [x + l * c - px * q, y + py, z + l * q + px * c]; }, 12, 14, crust, ["#b5743a", "#a5652f", "#c08a4c"][seed % 3], { luck: hash(seed, 1, 3), skin: (s, t) => [s, t * long * 10] });

/** Where whoever serves there stands, and which way they look (0: out to the street). */
export const KEEPER = Object.freeze({ x: 2.35, z: -3.75, turn: 0 });
/** The lamps under its ceiling: three over the room and two in the window. */
export const LAMPS = Object.freeze([[-2.2, 2.5, -2.1], [0.3, 2.5, -2.1], [2.5, 2.5, -2.3], [-2.7, 2.3, -0.5], [-0.5, 2.3, -0.5]]);
/** The room of a grocer. */
export const grocer = (clays) => { const work = makeGrocer(clays); let now; do now = work.next(); while (!now.done); return now.value; };
/** The same, a little at a time. */
export const makeGrocer = function* (clays) {
  const b = builder(), h = ROOM.high, wall = clays[2];
  // A floor of pale tiles, cast walls, a white ceiling with beams of steel.
  b.quad([[-H, 0.03, 0], [H, 0.03, 0], [H, 0.03, -D], [-H, 0.03, -D]], KIND.paving, "#c4bfb6"); b.quad([[-H, 0, -D], [H, 0, -D], [H, h, -D], [-H, h, -D]], printed, wall).quad([[-H, 0, 0], [-H, 0, -D], [-H, h, -D], [-H, h, 0]], printed, wall).quad([[H, 0, -D], [H, 0, 0], [H, h, 0], [H, h, -D]], printed, wall).quad([[-H, h, -D], [H, h, -D], [H, h, 0], [-H, h, 0]], panel, PLATE); for (let n = 0; n < 5; n += 1) b.box(-H + 0.75 + n * 1.52, -D / 2, 0.06, D / 2, h - 0.14, h, metal, STEEL);
  for (const s of [-1, 1]) b.box(s * (H - 0.012), -D / 2, 0.012, D / 2, 0.03, 0.18, metal, DARK);
  // Shelves along the back wall and down the left one.
  const boards = [0.32, 0.72, 1.08, 1.44, 1.8, 2.14], back = -D + 0.02; for (const y of boards) b.box(-0.9, back + 0.17, 2.62, 0.17, y - 0.024, y, panel, WHITE).box(-0.9, back + 0.345, 2.62, 0.006, y - 0.034, y + 0.006, metal, GREY); for (const x of [-3.54, -1.78, -0.02, 1.74]) b.box(x, back + 0.17, 0.018, 0.17, 0.03, 2.44, metal, GREY); b.box(-0.9, back + 0.18, 2.66, 0.2, 2.44, 2.5, metal, GREY);
  for (const [n, y] of boards.entries()) for (const [x0, x1] of [[-3.5, -1.82], [-1.74, -0.06], [0.02, 1.7]]) { yield; filled(b, x0, x1, y, (boards[n + 1] ?? 2.44) - y - 0.03, 0, (l, s) => [l, back + 0.33 - s], n * 3 + Math.round(x0)); } yield;
  const left = -H + 0.02; for (const y of [0.32, 0.82, 1.24, 1.66, 2.06]) b.box(left + 0.17, -2.3, 0.17, 1.3, y - 0.024, y, panel, WHITE).box(left + 0.345, -2.3, 0.006, 1.3, y - 0.034, y + 0.006, metal, GREY); for (const z of [-3.6, -2.3, -1]) b.box(left + 0.17, z, 0.17, 0.018, 0.03, 2.4, metal, GREY); b.box(left + 0.18, -2.3, 0.2, 1.34, 2.4, 2.46, metal, GREY);
  for (const [n, y] of [0.82, 1.24, 1.66, 2.06].entries()) for (const [z0, z1] of [[-3.56, -2.34], [-2.26, -1.04]]) { yield; if (n !== 1) filled(b, z0, z1, y, 0.32, Math.PI / 2, (l, s) => [left + 0.33 - s, l], n * 3 + 40 + Math.round(z0)); else for (let k = 0; k < 5; k += 1) loaf(b, left + 0.17, y, z0 + 0.14 + k * 0.23, 0.29, 0.07, 0.1 * (k % 3) - 0.1, k + n * 5); } yield;
  for (let k = 0; k < 6; k += 1) b.box(left + 0.17, -3.35 + k * 0.42, 0.14, 0.17, 0.32, 0.56, paint, k % 3 ? GREY : ORANGE);
  // And a short one behind the narrow window.
  const right = H - 0.02; for (const y of [0.32, 0.82, 1.24, 1.66, 2.06]) b.box(right - 0.15, -1.15, 0.15, 0.95, y - 0.024, y, panel, WHITE).box(right - 0.305, -1.15, 0.006, 0.95, y - 0.034, y + 0.006, metal, GREY); for (const z of [-2.1, -0.2]) b.box(right - 0.15, z, 0.15, 0.018, 0.03, 2.4, metal, GREY); b.box(right - 0.16, -1.15, 0.18, 0.99, 2.4, 2.46, metal, GREY); [0.32, 0.82, 1.24, 1.66, 2.06].forEach((y, n) => filled(b, -2.05, -0.24, y, 0.32, -Math.PI / 2, (l, s) => [right - 0.29 + s, l], n + 70));
  // In the window: two steps of crates, leaning towards the street, each with a card.
  b.box(-1.45, -0.62, 2.3, 0.5, 0.03, 0.5, panel, WHITE); for (let n = 0; n < 7; n += 1) { const x = -3.38 + n * 0.645; for (const row of [0, 1]) { yield; const m = at(x, row ? 0.86 : 0.6, row ? -0.93 : -0.42, 0.42); crate(b, m, 0.3, 0.215, FRUIT[(n + row * 3) % 8], n + row * 9 + 1); const card = m.clone().multiply(at(0.02, 0.2, 0.222, -0.12)); slab(b, card, 0.05, 0.036, 0.002, paint, "#f1ecdd"); flatOn(b, card.clone().multiply(at(0, 0, 0.0025)), 0.048, 0.034, label, "#ffffff", 48 + ((n + row * 3) % 8), (s, t) => [s, t]); } }
  b.box(-1.45, -1.02, 2.3, 0.1, 0.5, 0.78, panel, WHITE);
  yield;
  // The counter, with its scales, a till, bread in a basket and a jar of sweets.
  const cz = -3.05; b.box(2.45, cz, 1.05, 0.3, 0.03, 0.93, printed, clays[1]).box(2.45, cz, 1.11, 0.36, 0.93, 0.98, panel, PLATE).box(2.45, cz + 0.303, 1.05, 0.004, 0.9, 0.915, lamp, BLUE); for (let n = 0; n < 4; n += 1) for (const [ox, oy, sw, sh] of [[0, 0.8, 0.2, 0.014], [0, 0.18, 0.2, 0.014], [-0.2, 0.49, 0.014, 0.31], [0.2, 0.49, 0.014, 0.31]]) b.box(1.66 + n * 0.525 + ox, cz + 0.306, sw, 0.012, oy - sh, oy + sh, metal, STEEL);
  b.box(1.98, cz, 0.13, 0.11, 0.98, 1.02, metal, DARK); slab(b, at(1.98, 1.17, cz + 0.02, -0.3), 0.15, 0.1, 0.012, metal, DARK); b.bar([1.98, 1.02, cz], [1.98, 1.15, cz], 0.02, metal, STEEL, { sides: 8 }); slab(b, at(1.98, 1.178, cz - 0.0, -0.3), 0.14, 0.09, 0.006, lamp, "#22404a");
  b.box(2.5, cz + 0.03, 0.15, 0.13, 0.98, 1.05, paint, "#d7d9d6", { r: 0.02 }).lathe(2.5, cz + 0.03, [[1.05, 0.03], [1.075, 0.03], [1.08, 0.15], [1.1, 0.165], [1.095, 0.155], [1.085, 0.001]], metal, "#c6cacb", { sides: 24 }); for (let k = 0; k < 3; k += 1) one(b, "apple", 2.46 + k * 0.045, 1.13, cz + 0.02 + (k % 2) * 0.05, 0.038, FRUIT[0].hex[k], 900 + k);
  b.lathe(3.15, cz, [[0.98, 0.15], [1.12, 0.2], [1.13, 0.205], [1.12, 0.19], [1.0, 0.14], [1.0, 0.001]], paint, PLATE, { sides: 24, wide: 1.25 }); for (let k = 0; k < 4; k += 1) loaf(b, 3.02 + k * 0.09, 1.08 + 0.02 * (k % 2), cz, 0.3, 0.05, 1.25 + 0.12 * k, k + 60);
  yield;
  // Bags of potatoes on the floor, baskets to take along, a small slate.
  for (const [x, z, r] of [[-0.2, -1.75, 0.24], [0.42, -1.6, 0.21]]) { b.lathe(x, z, [[0.03, r * 0.8], [0.12, r * 1.02], [0.34, r], [0.46, r * 0.9], [0.52, r], [0.5, r * 0.84], [0.42, r * 0.8]], crust, "#b3aa98", { sides: 22 }); for (let k = 0; k < 16; k += 1) { const a = k * 2.4, q = r * 0.72 * Math.sqrt((k + 0.5) / 16); one(b, "round", x + Math.cos(a) * q, 0.47 + 0.03 * hash(k, 1, 2), z + Math.sin(a) * q, 0.042, ["#a9854f", "#9a7743", "#b5935c"][k % 3], 700 + k + Math.round(x * 90)); } }
  for (let k = 0; k < 4; k += 1) { const y = 0.05 + k * 0.05; b.lathe(0.85, -0.75, [[y, 0.15], [y + 0.18, 0.2], [y + 0.19, 0.2], [y + 0.18, 0.185], [y + 0.01, 0.14]], metal, GREY, { sides: 20, wide: 1.3 }); }
  // Three lamps with grey shades on long cords.
  for (const [x, y, z] of LAMPS.slice(3)) b.bar([x, h, z], [x, y + 0.14, z], 0.008, metal, DARK, { sides: 6 }).lathe(x, z, [[y, 0.05], [y + 0.14, 0.045], [y + 0.145, 0.001]], metal, DARK, { sides: 16 }).lathe(x, z, [[y + 0.012, 0.043], [y + 0.011, 0.001]], lamp, WARM, { sides: 16 }); for (const [x, y, z] of LAMPS.slice(0, 3)) b.bar([x, h, z], [x, y + 0.2, z], 0.006, metal, DARK, { sides: 6 }).lathe(x, z, [[y + 0.22, 0.03], [y + 0.16, 0.045], [y + 0.1, 0.12], [y, 0.22]], paint, "#5f666a", { sides: 24 }).lathe(x, z, [[y + 0.002, 0.215], [y + 0.1, 0.11], [y + 0.15, 0.04]].reverse(), paint, PLATE, { sides: 24 }).lathe(x, z, [[y + 0.13, 0.02], [y + 0.09, 0.038], [y + 0.05, 0.045], [y + 0.015, 0.03], [y + 0.003, 0.002]].reverse(), lamp, WARM, { sides: 14 });
  yield; return b.done();
};
