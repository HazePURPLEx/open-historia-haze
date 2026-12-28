/*! Open Historia — the inside of a ship, built © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Every room out of the same solids as a city (walk/shapes.js), so that one material draws them all (look.js) and walk/solid.js can tell from the very same shapes what
// stands in somebody's way. Metres, as in plan.js. Gives { shapes: [geometry], panes: [geometry], lights, posts }.
import { builder, KIND, rounded } from "../walk/shapes.js";
import { BEGINS as BOWS, DOOR, HIGH, INSIDES, LID, NARROWS, WALL, WIDE, wideAt } from "./plan.js";

/** What only a ship is made of (look.js draws them). */
export const OWN = Object.freeze({ padding: 20, deck: 21, screen: 22, cloth: 23, core: 24, keys: 25 });
const { metal, lamp, paint, wood } = KIND, { padding, deck, screen, cloth, core, keys } = OWN;
const PALE = "#c9c8c2", GREY = "#868b8e", DARK = "#34393d", INK = "#17191b", RUST = "#93492f", RUBBER = "#3b3f41", OAK = "#8a5f3c", SAND = "#b49a78", OLIVE = "#5c6448", STEEL = "#9a9fa3", WARM = "#ffd2a0", COOL = "#dcecff", AMBER = "#ff9b3d", BLUE = "#4fb4ff", GREEN = "#6fe3a0";
// (The rooms are written down where the Bastion has them; another ship has them nearer or further: `buildAboard` moves them.)
const STERN = INSIDES.bastion.stern;

// The hull seen from behind, going round from the lower right: what lies between two z is drawn from within.
const lineAt = (z, off = 0) => { const k = wideAt(z), w = WIDE * k - off, l = LID * k - off * 0.8; return [[w, 0], [w, WALL], [l, HIGH - off], [-l, HIGH - off], [-w, WALL], [-w, 0]]; };
const side = (b, z0, z1, n, kind, hex, how) => { const p = lineAt(z0), q = lineAt(z1); b.quad([[...p[n], z0], [...q[n], z1], [...q[n + 1], z1], [...p[n + 1], z0]], kind, hex, how); };
const part = (b, z0, z1, [x0, y0], [x1, y1], kind, hex, how) => b.quad([[x0, y0, z0], [x0, y0, z1], [x1, y1, z1], [x1, y1, z0]], kind, hex, how);

// A frame round a window with round corners, set into a wall: `put(u, v, d)` gives the point u along it, v up and d out of the room.
const frame = (b, put, u, v, w, h, r, { edge = 0.09, out = 0.2, hex = GREY } = {}) => {
  const inner = rounded(u, v, w, h, r, 0, 6), outer = rounded(u, v, w + edge, h + edge, 0.03, 0, 6), many = inner.length;
  for (let n = 0; n < many; n += 1) { const m = (n + 1) % many, a = inner[n], c = inner[m], d = outer[m], e = outer[n], lift = -0.035; b.quad([put(...a, lift), put(...c, lift), put(...d, lift), put(...e, lift)], paint, hex, { both: true }).quad([put(...e, lift), put(...d, lift), put(...d, 0.02), put(...e, 0.02)], paint, hex, { both: true }).quad([put(...a, lift), put(...c, lift), put(...c, out), put(...a, out)], metal, DARK, { both: true }); }
  return inner.map(([x, y]) => put(x, y, 0.12));
};
const pane = (points) => { const p = builder(), many = points.length, mid = points.reduce((sum, at) => sum.map((v, n) => v + at[n] / many), [0, 0, 0]); for (let n = 0; n < many; n += 1) p.quad([mid, points[n], points[(n + 1) % many], points[(n + 1) % many]], paint, "#ffffff", { both: true }); return p.done(); };

// Something stuffed: a box that bulges, its middle at (x, y, z), half as wide, high and deep as given. `turn`: round the upright; `lean`: how far its top tips back.
const soft = (b, [x, y, z], [w, h, d], hex, { turn = 0, lean = 0, hard = 0.28, kind = cloth } = {}) => {
  const c = Math.cos(turn), s = Math.sin(turn), cl = Math.cos(lean), sl = Math.sin(lean), full = (v) => Math.sign(v) * Math.abs(v) ** hard;
  return b.sheet((u, v) => { const a = -u * Math.PI * 2, e = (v - 0.5) * Math.PI, r = Math.abs(Math.cos(e)) ** hard, px = full(Math.cos(a)) * r * w, pz = full(Math.sin(a)) * r * d, py = full(Math.sin(e)) * h, qz = pz * cl + py * sl, qy = py * cl - pz * sl; return [x + px * c - qz * s, y + qy, z + px * s + qz * c]; }, 32, 14, kind, hex);
};
const chair = (b, x, z, turn, { hex = "#54402f" } = {}) => {
  // (`turn` as in plan.js: 0 looks towards the bow.)
  const c = Math.cos(turn), s = Math.sin(turn), at = (r, f) => [x + r * c + f * s, z + r * s - f * c], put = (r, y, f, size, h, more = {}) => { const [px, pz] = at(r, f); soft(b, [px, y, pz], size, h, { turn, ...more }); };
  b.lathe(x, z, [[0.0, 0.26], [0.05, 0.25], [0.07, 0.07], [0.34, 0.055]], metal, DARK, { sides: 18 }); put(0, 0.37, -0.01, [0.27, 0.05, 0.27], DARK, { kind: paint }); put(0, 0.45, 0.02, [0.25, 0.06, 0.26], hex, { hard: 0.4 });
  put(0, 0.83, -0.345, [0.255, 0.35, 0.035], DARK, { kind: paint, lean: 0.17 }); put(0, 0.83, -0.3, [0.2, 0.31, 0.055], hex, { lean: 0.17, hard: 0.4 }); for (const e of [-1, 1]) put(e * 0.2, 0.83, -0.29, [0.055, 0.31, 0.075], hex, { lean: 0.17, hard: 0.45 }); put(0, 1.3, -0.4, [0.15, 0.095, 0.05], hex, { lean: 0.12, hard: 0.42 }); for (const e of [-1, 1]) { const [px, pz] = at(e * 0.06, -0.4); b.bar([px, 1.1, pz], [px, 1.25, pz], 0.009, metal, STEEL, { sides: 8 }); }
  for (const e of [-1, 1]) { put(e * 0.315, 0.68, -0.02, [0.04, 0.026, 0.18], INK, { hard: 0.4 }); const [px, pz] = at(e * 0.315, -0.14); b.bar([px, 0.36, pz], [px, 0.67, pz], 0.018, metal, STEEL, { sides: 8 }).bar([px, 0.37, pz], [...at(e * 0.2, -0.1)].flatMap((v, n) => (n ? [0.37, v] : [v])), 0.018, metal, STEEL, { sides: 8 }); }
};
// A screen that leans: its middle, how wide and high, which way it faces (`turn` as above: it is looked at along it) and how far it leans back.
const display = (b, x, y, z, w, h, turn, lean, luck, hex = BLUE, { deep = 0.035 } = {}) => {
  const c = Math.cos(turn), s = Math.sin(turn), up = [Math.sin(lean) * s, Math.cos(lean), -Math.sin(lean) * c], right = [c, 0, s], out = [right[1] * up[2] - right[2] * up[1], right[2] * up[0] - right[0] * up[2], right[0] * up[1] - right[1] * up[0]];
  const at = (u, v, d) => [0, 1, 2].map((n) => [x, y, z][n] + right[n] * u + up[n] * v - out[n] * d), box = (g, d) => [[-w - g, -h - g], [w + g, -h - g], [w + g, h + g], [-w - g, h + g]].map(([u, v]) => at(u, v, d)), a = box(0.014, 0), e = box(0.02, deep);
  b.quad(a, paint, INK, { both: true }).quad(e, paint, DARK, { both: true }); for (let n = 0; n < 4; n += 1) b.quad([a[n], a[(n + 1) % 4], e[(n + 1) % 4], e[n]], paint, DARK, { both: true }); b.quad(box(0, -0.003), screen, hex, { luck, both: true });
};

const shell = (b, panes, { rooms, doors, stern }) => {
  const cuts = [], mess = rooms.some(({ key }) => key === "mess"); for (const { from, to } of rooms) { const many = Math.round((to - from) / 1.2); for (let n = 0; n < many; n += 1) cuts.push([from + ((to - from) * n) / many, from + ((to - from) * (n + 1)) / many]); }
  const looksOut = mess ? { from: -3.2, to: -0.8, low: 1.02, high: 1.78 } : { from: 0, to: 0 };
  // The deck, with a strip of light along both its edges.
  for (const [z0, z1] of cuts) {
    const p = lineAt(z0), q = lineAt(z1); b.quad([[-p[0][0], 0, z0], [-q[0][0], 0, z1], [q[0][0], 0, z1], [p[0][0], 0, z0]], deck, RUBBER);
    for (const n of [1, 3]) side(b, z0, z1, n, padding, PALE); side(b, z0, z1, 2, padding, "#8e9294");
    const [from, to] = [z0, z1], hole = from < looksOut.to && to > looksOut.from, bow = from < NARROWS - 0.05;
    for (const s of [1, -1]) {
      const wall = (za, zb, ya, yb, kind, hex) => { const wa = WIDE * wideAt(za) * s, wb = WIDE * wideAt(zb) * s; b.quad(s > 0 ? [[wa, ya, za], [wb, ya, zb], [wb, yb, zb], [wa, yb, za]] : [[wa, yb, za], [wb, yb, zb], [wb, ya, zb], [wa, ya, za]], kind, hex); };
      wall(from, to, 0, 0.34, paint, "#5a5f62"); wall(from, to, 0.34, 0.9, padding, PALE);
      if (s > 0 && hole) { const a = Math.max(from, looksOut.from), e = Math.min(to, looksOut.to); wall(from, to, 0.9, looksOut.low, padding, PALE); wall(from, to, looksOut.high, WALL, padding, PALE); if (a > from) wall(from, a, looksOut.low, looksOut.high, padding, PALE); if (e < to) wall(e, to, looksOut.low, looksOut.high, padding, PALE); }
      else if (bow) { const a = Math.max(from, -8.75), e = Math.min(to, -7.05); wall(from, to, 0.9, 1.0, padding, PALE); wall(from, to, 1.85, WALL, padding, PALE); if (a > from) wall(from, Math.min(a, to), 1.0, 1.85, padding, PALE); if (e < to) wall(Math.max(e, from), to, 1.0, 1.85, padding, PALE); }
      else wall(from, to, 0.9, WALL, padding, PALE);
    }
  }
  // Frames of the hull, standing in a little.
  for (const z of [...cuts.map(([from]) => from), stern]) { if (z === BOWS) continue; const outer = lineAt(z), inner = lineAt(z, 0.075); const over = z > looksOut.from && z < looksOut.to, bow = z > -8.75 && z < -7.05; for (let n = 0; n < 5; n += 1) { if ((n === 0 && (over || bow)) || (n === 4 && bow)) continue; const at = (line, k, d) => [...line[k], z + d]; b.quad([at(inner, n, -0.05), at(inner, n, 0.05), at(inner, n + 1, 0.05), at(inner, n + 1, -0.05)], paint, GREY); for (const d of [-0.05, 0.05]) b.quad([at(inner, n, d), at(inner, n + 1, d), at(outer, n + 1, d), at(outer, n, d)], paint, GREY, { both: true }); } }
  // The wall at the stern.
  { const p = lineAt(stern); b.quad([[p[0][0], 0, stern], [p[5][0], 0, stern], [p[4][0], WALL, stern], [p[1][0], WALL, stern]], padding, PALE).quad([[p[1][0], WALL, stern], [p[4][0], WALL, stern], [p[3][0], HIGH, stern], [p[2][0], HIGH, stern]], padding, PALE); }
  // Walls between the rooms, with a frame round the way through.
  for (const z of doors) {
    const { half, high, thick } = DOOR; for (const d of [-1, 1]) { const f = z + d * thick, face = (points) => b.quad(d < 0 ? points : [...points].reverse(), padding, "#a9aaa6"); for (const s of [1, -1]) { const [i, w, l] = [s * half, s * WIDE, s * LID], row = [[i, 0, f], [w, 0, f], [w, WALL, f], [i, WALL, f]]; face(s < 0 ? row : [...row].reverse()); const top = [[i, WALL, f], [w, WALL, f], [l, HIGH, f], [i, HIGH, f]]; face(s < 0 ? top : [...top].reverse()); } face([[half, high, f], [-half, high, f], [-half, HIGH, f], [half, HIGH, f]]); }
    const cut = 0.24, line = [[half, 0], [half, high - cut], [half - cut, high], [cut - half, high], [-half, high - cut], [-half, 0]], wide = [[half + 0.13, 0], [half + 0.13, high - cut + 0.07], [half - cut + 0.07, high + 0.13], [cut - half - 0.07, high + 0.13], [-half - 0.13, high - cut + 0.07], [-half - 0.13, 0]], t = thick + 0.05;
    for (let n = 0; n < 5; n += 1) { b.quad([[...line[n], z - t], [...line[n], z + t], [...line[n + 1], z + t], [...line[n + 1], z - t]], metal, DARK, { both: true }); for (const d of [-t, t]) b.quad([[...line[n], z + d], [...line[n + 1], z + d], [...wide[n + 1], z + d], [...wide[n], z + d]], paint, RUST, { both: true }); }
    for (const s of [1, -1]) b.quad([[s * half, high, z - t], [s * (half - cut), high, z - t], [s * half, high - cut, z - t], [s * half, high - cut, z - t]], paint, RUST, { both: true }).quad([[s * half, high, z + t], [s * (half - cut), high, z + t], [s * half, high - cut, z + t], [s * half, high - cut, z + t]], paint, RUST, { both: true });
    b.box(0, z, half, t, 0, 0.02, metal, STEEL);
  }
  // The window in the mess, and those of the bridge: one to each side, and three across the bow.
  if (mess) panes.push(pane(frame(b, (u, v, d) => [WIDE + d, v, u], (looksOut.from + looksOut.to) / 2, 1.4, 1.12, 0.32, 0.2)));
  for (const s of [1, -1]) panes.push(pane(frame(b, (u, v, d) => [s * (WIDE * wideAt(u) + d), v, u], -7.9, 1.425, 0.78, 0.36, 0.16)));
  const w = WIDE * wideAt(BOWS); for (const [y0, y1] of [[0, 0.88], [2.2, HIGH]]) b.quad([[-w, y0, BOWS], [w, y0, BOWS], [w, y1, BOWS], [-w, y1, BOWS]], padding, PALE); for (const s of [1, -1]) b.quad([[s * w, 0.88, BOWS], [s * (w - 0.1), 0.88, BOWS], [s * (w - 0.1), 2.2, BOWS], [s * w, 2.2, BOWS]], padding, PALE, { both: true });
  for (const [u, half] of [[-0.98, 0.36], [0, 0.5], [0.98, 0.36]]) panes.push(pane(frame(b, (x, y, d) => [x, y, BOWS - d], u, 1.54, half, 0.58, 0.12, { edge: 0.12, out: 0.26, hex: "#5e6468" })));
};

// Under the ceiling of each room: its strips of light, [x, from, to, colour, how wide], and its lamps, [x, y, z, colour, how bright, how far].
const LIT = {
  bridge: { strips: [[0, -8.4, -7, "#7f9fc4"], [0, -6.1, -5, "#8fb0d6"]], lamps: [[0, 2.2, -7.7, "#a9c8ec", 2.6, 5], [0, 0.95, -8.3, "#6fb6ff", 0.7, 2.6], [0.2, 2.2, -5.5, "#b4cfee", 3.2, 5.5]] },
  mess: { strips: [-0.7, 0.7].flatMap((x) => [[x, -3.9, -2.2, WARM], [x, -1.6, 0.4, WARM]]), lamps: [[0, 2.2, -2.8, WARM, 5.2, 7], [0, 2.2, -0.6, WARM, 4.6, 7]] },
  quarters: { strips: [-0.7, 0.7].flatMap((x) => [[x, 1.6, 3.1, COOL], [x, 3.7, 5.1, COOL]]), lamps: [[0, 2.2, 2.4, COOL, 4, 6.5], [0, 2.2, 4.4, COOL, 3.6, 6.5]] },
  engines: { strips: [[0, 6, 7.1, AMBER, 0.04]], lamps: [[0, 2.15, 6.6, AMBER, 2.4, 6], [0, 1.2, 7.45, "#58b7ff", 4.2, 6]] },
};
const ceiling = (b, lights, { rooms }, by) => {
  for (const { key, from, to } of rooms) {
    for (const [x, z0, z1, hex, wide = 0.05] of LIT[key].strips) { const z = (z0 + z1) / 2 + by[key], half = (z1 - z0) / 2; b.box(x, z, wide + 0.03, half + 0.03, HIGH - 0.05, HIGH, paint, DARK).box(x, z, wide, half, HIGH - 0.056, HIGH - 0.05, lamp, hex, { under: true }); }
    for (const [x, y, z, tint, power, reach] of LIT[key].lamps) lights.push({ x, y, z: z + by[key], tint, power, reach });
    // What runs along under it: pipes and cables on both sides.
    for (const [x, y, r, hex] of [[1.36, 2.33, 0.045, STEEL], [1.24, 2.355, 0.026, RUST], [-1.36, 2.33, 0.04, "#6b7a68"], [-1.25, 2.36, 0.02, INK], [-1.19, 2.36, 0.016, "#7a5a24"]]) b.bar([x, y, Math.max(from, NARROWS)], [x, y, to], r, metal, hex, { sides: 10 });
  }
};

const bridge = (b) => {
  // Under the window, from side to side, and between the two seats.
  b.box(0, -8.86, 1.42, 0.3, 0, 0.74, paint, "#4a4f53", { r: 0.05, top: keys, lid: "#2a2e31" }); for (const x of [-0.86, 0.86]) { b.box(x, -8.36, 0.42, 0.26, 0.56, 0.72, paint, "#4a4f53", { r: 0.05, top: keys, lid: "#25292c" }); display(b, x, 0.94, -8.52, 0.3, 0.17, 0, 0.32, x < 0 ? 0.1 : 0.3); display(b, x + (x < 0 ? 0.5 : -0.5), 0.9, -8.6, 0.15, 0.12, x < 0 ? 0.35 : -0.35, 0.32, 0.55, GREEN); b.bar([x - 0.2, 0.7, -8.2], [x - 0.2, 0.86, -8.16], 0.017, metal, INK, { sides: 10 }).bar([x + 0.2, 0.7, -8.2], [x + 0.2, 0.86, -8.16], 0.017, metal, INK, { sides: 10 }).bar([x - 0.24, 0.87, -8.16], [x + 0.24, 0.87, -8.16], 0.02, paint, INK, { sides: 10 }); }
  b.box(0, -7.7, 0.15, 0.62, 0, 0.6, paint, "#4a4f53", { r: 0.05, top: keys, lid: "#2a2e31" }); for (const [x, z] of [[-0.05, -7.95], [0.05, -7.95]]) b.bar([x, 0.6, z], [x, 0.75, z - 0.05], 0.012, metal, STEEL, { sides: 8 }).lathe(x, z - 0.05, [[0.74, 0.001], [0.75, 0.026], [0.79, 0.026], [0.8, 0.001]], paint, RUST, { sides: 12 });
  chair(b, -0.86, -7.42, 0); chair(b, 0.86, -7.42, 0);
  // Overhead, two rows of switches.
  b.box(0, -7.75, 0.5, 0.36, HIGH - 0.13, HIGH - 0.02, paint, "#4a4f53", { r: 0.05 }).quad([[-0.44, HIGH - 0.132, -8.05], [0.44, HIGH - 0.132, -8.05], [0.44, HIGH - 0.132, -7.45], [-0.44, HIGH - 0.132, -7.45]], keys, "#2a2e31", { both: true });
  // The guns: a desk along the right wall with three screens round whoever sits there.
  b.box(1.98, -5.5, 0.2, 0.72, 0, 0.72, paint, "#4a4f53", { r: 0.05, top: keys, lid: "#25292c" }); chair(b, 1.2, -5.5, Math.PI / 2, { hex: "#3b3f35" }); display(b, 2.02, 1.17, -5.5, 0.34, 0.22, Math.PI / 2, 0.12, 0.75, AMBER); display(b, 1.92, 1.13, -6.12, 0.2, 0.18, Math.PI / 2 - 0.5, 0.12, 0.1, AMBER); display(b, 1.92, 1.13, -4.88, 0.2, 0.18, Math.PI / 2 + 0.5, 0.12, 0.55, AMBER);
  for (const z of [-5.68, -5.32]) b.bar([1.74, 0.72, z], [1.68, 0.9, z], 0.02, paint, INK, { sides: 10 }).bar([1.68, 0.9, z], [1.7, 0.92, z], 0.024, paint, RUST, { sides: 10 });
};
// Across from the guns, the star chart and what is stowed.
const chart = (b) => {
  b.box(-1.99, -5.5, 0.19, 0.78, 0, 0.95, paint, "#6d7275", { r: 0.04 }); display(b, -2.08, 1.42, -5.5, 0.6, 0.34, -Math.PI / 2, 0.05, 0.92, BLUE); for (const z of [-6, -5.5, -5]) b.box(-1.795, z, 0.008, 0.21, 0.12, 0.86, paint, "#7d8386").box(-1.78, z + 0.13, 0.012, 0.02, 0.46, 0.56, metal, INK);
};

const mess = (b) => {
  // The galley: cupboards under and over, a sink, a stove, what stands about on it.
  b.box(-1.9, -2.55, 0.3, 1.3, 0.08, 0.88, paint, "#6f7a70", { r: 0.02, top: metal, lid: STEEL }).box(-1.9, -2.55, 0.27, 1.27, 0, 0.08, paint, INK).box(-1.62, -2.55, 0.03, 1.3, 0.88, 0.91, metal, STEEL).box(-2.03, -2.55, 0.16, 1.3, 1.45, 1.92, paint, "#6f7a70", { r: 0.02 }).box(-1.99, -2.55, 0.1, 1.2, 1.435, 1.45, lamp, WARM, { under: true });
  for (let n = 0; n < 5; n += 1) { const z = -3.6 + n * 0.52; b.box(-1.596, z, 0.006, 0.24, 0.13, 0.82, paint, "#7d897e").box(-1.58, z + 0.16, 0.012, 0.012, 0.6, 0.76, metal, STEEL).box(-1.866, z, 0.006, 0.24, 1.48, 1.89, paint, "#7d897e").box(-1.852, z + 0.16, 0.012, 0.012, 1.5, 1.62, metal, STEEL); }
  b.box(-1.9, -2.0, 0.2, 0.24, 0.875, 0.884, paint, INK); for (const z of [-2.12, -1.88]) b.lathe(-1.9, z, [[0.885, 0.09], [0.89, 0.09], [0.89, 0.07], [0.886, 0.001]], metal, DARK, { sides: 20 }); b.lathe(-1.9, -2.12, [[0.89, 0.085], [1.06, 0.095], [1.06, 0.088], [0.9, 0.08]], metal, STEEL, { sides: 22 }).bar([-1.82, 1.03, -2.06], [-1.66, 1.05, -1.95], 0.011, paint, INK, { sides: 8 });
  b.bar([-2.1, 0.88, -3.2], [-2.1, 1.16, -3.2], 0.014, metal, STEEL, { sides: 10 }).bar([-2.1, 1.16, -3.2], [-1.92, 1.14, -3.2], 0.012, metal, STEEL, { sides: 10 }).box(-1.9, -3.2, 0.18, 0.22, 0.879, 0.885, metal, DARK); for (const [x, z, hex] of [[-2.05, -2.72, "#b5532c"], [-2.03, -2.58, "#e0d6c2"], [-1.98, -2.45, "#3f5b62"]]) mug(b, x, 0.88, z, hex); b.box(-2.05, -1.5, 0.1, 0.13, 0.88, 1.2, paint, INK, { r: 0.03 }).box(-1.945, -1.5, 0.006, 0.1, 1.05, 1.16, lamp, "#5a2f12").lathe(-1.98, -1.5, [[0.9, 0.05], [1.0, 0.055], [1.02, 0.04]], metal, STEEL, { sides: 16 });
  // The table and its bench, under the window.
  b.box(1.95, -2, 0.25, 1.25, 0.08, 0.4, paint, "#7c6b58");for (const z of [-2.83, -2, -1.17]) { soft(b, [1.92, 0.43, z], [0.28, 0.05, 0.41], OLIVE); soft(b, [2.11, 0.71, z], [0.055, 0.22, 0.4], OLIVE); } soft(b, [1.9, 0.63, -0.95], [0.07, 0.17, 0.18], RUST, { turn: 0.15, lean: -0.25, hard: 0.5 });
  b.box(0.98, -2, 0.36, 0.82, 0.71, 0.75, wood, OAK, { r: 0.1 }).box(0.98, -2, 0.33, 0.79, 0.685, 0.71, metal, DARK, { r: 0.1 }).lathe(0.98, -2, [[0, 0.24], [0.03, 0.22], [0.06, 0.05], [0.69, 0.05]], metal, STEEL, { sides: 20 });
  mug(b, 0.82, 0.75, -2.4, "#e0d6c2"); mug(b, 1.15, 0.75, -1.5, "#b5532c"); for (const [x, z, t, hex] of [[0.93, -1.95, 0.2, "#d9d2bd"], [1.0, -1.98, 0.5, "#c9b98f"], [0.88, -2.02, -0.3, "#d9d2bd"], [1.06, -1.88, 1.0, "#c3452d"], [0.96, -1.82, 1.4, "#d9d2bd"]]) b.box(x, z, 0.032, 0.045, 0.75, 0.753, paint, hex, { turn: t }); b.lathe(1.16, -2.5, [[0.75, 0.1], [0.765, 0.13], [0.79, 0.14], [0.785, 0.125], [0.765, 0.09], [0.762, 0.001]], paint, "#cfc6b3", { sides: 24 }); for (const [x, z, hex] of [[1.12, -2.5, "#c4552a"], [1.2, -2.47, "#b9a53c"], [1.16, -2.56, "#8f2f22"]]) b.lathe(x, z, [[0.765, 0.02], [0.785, 0.038], [0.815, 0.04], [0.84, 0.022], [0.842, 0.001]], paint, hex, { sides: 14 });
  // Lockers with suits, by the way aft; a plant that somebody waters.
  for (const z of [-0.72, -0.12, 0.48]) { b.box(-1.93, z, 0.26, 0.285, 0.04, 1.93, paint, "#5f686c", { r: 0.02 }).box(-1.665, z, 0.008, 0.25, 0.1, 1.87, paint, "#737c80"); for (let n = 0; n < 4; n += 1) b.box(-1.655, z, 0.006, 0.13, 1.6 + n * 0.05, 1.615 + n * 0.05, paint, INK); b.box(-1.645, z + 0.18, 0.012, 0.014, 0.95, 1.12, metal, STEEL).box(-1.653, z - 0.02, 0.004, 0.07, 1.38, 1.44, paint, SAND); }
  b.lathe(1.93, 0.42, [[0, 0.14], [0.3, 0.18], [0.3, 0.155], [0.26, 0.15], [0.258, 0.001]], paint, RUST, { sides: 20 }); for (let n = 0; n < 15; n += 1) { const a = n * 2.4, r = 0.16 + 0.12 * ((n * 7) % 5) / 5, y = 0.5 + n * 0.045, x = 1.86, z = 0.42; b.sheet((u, v) => { const w = Math.sin(Math.min(1, u * 1.02) * Math.PI) * 0.055 * (v * 2 - 1), k = u * r; return [x + Math.cos(a) * k - Math.sin(a) * w, y + 0.12 * Math.sin(u * 2) - 0.09 * u * u + Math.abs(v - 0.5) * 0.03, z + Math.sin(a) * k + Math.cos(a) * w]; }, 6, 2, paint, n % 3 ? "#3e6a35" : "#55823f", { both: true }); } b.bar([1.86, 0.28, 0.42], [1.86, 1.12, 0.42], 0.012, paint, "#54452c", { sides: 6 });
};
const mug = (b, x, y, z, hex) => b.lathe(x, z, [[y, 0.034], [y + 0.095, 0.038], [y + 0.095, 0.033], [y + 0.02, 0.03], [y + 0.02, 0.001]], paint, hex, { sides: 16 }).bar([x + 0.036, y + 0.025, z], [x + 0.062, y + 0.05, z], 0.006, paint, hex).bar([x + 0.062, y + 0.05, z], [x + 0.036, y + 0.078, z], 0.006, paint, hex);

const bed = (b) => {
  // The sick bed with its ring that goes along it, screens at its head, cupboards of glass and steel.
  b.box(-1.77, 3.2, 0.4, 1, 0.1, 0.42, paint, "#7f868a", { r: 0.05 }).box(-1.77, 3.2, 0.38, 0.98, 0.42, 0.62, paint, "#d6dadb", { r: 0.05 }); soft(b, [-1.77, 0.655, 3.2], [0.36, 0.05, 0.96], "#bcd0d2"); soft(b, [-1.77, 0.735, 2.44], [0.24, 0.045, 0.15], "#dfe5e4", { hard: 0.5 }); soft(b, [-1.77, 0.69, 3.76], [0.37, 0.04, 0.38], "#5d7f86", { hard: 0.2 });
  const ring = (u) => { const a = Math.PI * (0.04 + 0.92 * u); return [-1.77 + Math.cos(a) * 0.46, 0.72 + Math.sin(a) * 0.62]; }; for (let n = 0; n < 24; n += 1) { const [x0, y0] = ring(n / 24), [x1, y1] = ring((n + 1) / 24); b.bar([x0, y0, 4.02], [x1, y1, 4.02], 0.05, paint, "#d6dadb", { sides: 10 }); if (n > 2 && n < 21) b.bar([x0 * 0.985 - 0.026, y0 - 0.052, 4.02], [x1 * 0.985 - 0.026, y1 - 0.052, 4.02], 0.008, lamp, "#8fe0ff"); }
  display(b, -2.1, 1.35, 2.75, 0.3, 0.2, -Math.PI / 2, 0.06, 0.4, GREEN); display(b, -2.1, 1.35, 3.5, 0.24, 0.2, -Math.PI / 2, 0.06, 0.55, "#7fd4ff");
};
const quarters = (b) => {
  b.box(-1.95, 5.0, 0.24, 0.5, 0.06, 0.9, paint, "#d6dadb", { r: 0.03, top: metal, lid: STEEL }); for (const z of [4.75, 5.25]) b.box(-1.705, z, 0.006, 0.22, 0.12, 0.84, paint, "#c3c9ca").box(-1.69, z, 0.01, 0.08, 0.68, 0.695, metal, STEEL); for (const y of [1.2, 1.5]) b.box(-2.05, 5.0, 0.13, 0.5, y, y + 0.02, metal, STEEL); for (let n = 0; n < 17; n += 1) { const z = 4.58 + (n % 9) * 0.105, y = n < 9 ? 1.22 : 1.52; b.lathe(-2.06, z, [[y, 0.028], [y + 0.1 + (n % 3) * 0.025, 0.028], [y + 0.13 + (n % 3) * 0.025, 0.014], [y + 0.16 + (n % 3) * 0.025, 0.014], [y + 0.161 + (n % 3) * 0.025, 0.001]], paint, ["#c9d6d5", "#8c4a2b", "#dcd7c5", "#446a78"][n % 4], { sides: 12 }); }
  b.box(-2.02, 1.5, 0.16, 0.34, 0.06, 1.9, paint, "#d6dadb", { r: 0.03 }).box(-1.85, 1.5, 0.006, 0.1, 1.25, 1.29, paint, "#c23a2c").box(-1.85, 1.5, 0.006, 0.02, 1.17, 1.37, paint, "#c23a2c");
  // Four bunks, two over two, each with its lamp and a curtain; ladders between.
  for (const [z, first] of [[2.2, 0], [4.45, 2]]) {
    for (const [n, y] of [0.42, 1.38].entries()) { b.box(1.7, z, 0.46, 1.02, y - 0.16, y - 0.02, paint, "#75665a", { r: 0.02 }); soft(b, [1.7, y + 0.03, z], [0.43, 0.06, 0.98], "#8d8a80"); soft(b, [1.68, y + 0.07, z + 0.27], [0.425, 0.05, 0.7], ["#6e3b2a", "#3f5560", "#5c6448", "#7a6338"][first + n], { hard: 0.2 }); soft(b, [1.72, y + 0.13, z - 0.77], [0.27, 0.055, 0.16], "#cfcabd", { hard: 0.5 }); b.box(2.12, z - 0.72, 0.02, 0.1, y + 0.42, y + 0.45, lamp, WARM); b.box(1.25, z + 0.2, 0.012, 0.6, y + 0.06, y + 0.17, paint, "#75665a"); }
    for (const e of [-1.06, 1.06]) b.box(1.72, z + e, 0.48, 0.035, 0, 1.97, paint, "#75665a"); for (let n = 0; n < 7; n += 1) b.box(1.235 + 0.018 * (n % 2), z - 1 + n * 0.045, 0.01, 0.026, 1.36, 1.93, cloth, "#a08a63").box(1.235 + 0.018 * (n % 2), z - 1 + n * 0.045, 0.01, 0.026, 0.42, 1.2, cloth, "#a08a63");
  }
  for (const z of [3.26, 3.4]) b.bar([1.2, 0, z], [1.2, 1.7, z], 0.014, metal, STEEL, { sides: 8 }); for (const y of [0.3, 0.6, 0.9, 1.2, 1.5]) b.bar([1.2, y, 3.26], [1.2, y, 3.4], 0.011, metal, STEEL, { sides: 8 });
};

const engines = (b, glows) => {
  // The core: light held between two crowns, behind ribs of glass and steel.
  const X = 0, Z = 8.45, ringed = (rows, kind, hex, more = {}) => b.lathe(X, Z, rows, kind, hex, { sides: 40, ...more });
  ringed([[0, 0.98], [0.12, 0.98], [0.2, 0.86], [0.42, 0.86], [0.5, 0.74], [0.56, 0.74], [0.56, 0.3]], metal, DARK); ringed([[1.68, 0.3], [1.68, 0.74], [1.75, 0.74], [1.85, 0.88], [2.08, 0.88], [2.2, 0.98], [HIGH, 0.98]], metal, DARK); ringed([[0.24, 0.875], [0.3, 0.875]], lamp, BLUE); ringed([[1.95, 0.892], [2.0, 0.892]], lamp, BLUE);
  const g = builder(); g.lathe(X, Z, Array.from({ length: 15 }, (_, n) => { const t = n / 14; return [0.56 + 1.12 * t, 0.2 + 0.16 * Math.sin(t * Math.PI) ** 0.7]; }), core, "#bfe6ff", { sides: 40 }); glows.push(g.done());
  for (let n = 0; n < 10; n += 1) { const a = (n / 10) * Math.PI * 2, at = (r, y) => [X + Math.cos(a) * r, y, Z + Math.sin(a) * r]; b.bar(at(0.7, 0.54), at(0.62, 1.12), 0.026, metal, STEEL, { sides: 10 }).bar(at(0.62, 1.12), at(0.7, 1.7), 0.026, metal, STEEL, { sides: 10 }); } for (const y of [0.82, 1.12, 1.42]) for (let n = 0; n < 40; n += 1) { const a = (n / 40) * Math.PI * 2, e = ((n + 1) / 40) * Math.PI * 2, r = y === 1.12 ? 0.625 : 0.655; b.bar([X + Math.cos(a) * r, y, Z + Math.sin(a) * r], [X + Math.cos(e) * r, y, Z + Math.sin(e) * r], 0.018, metal, RUST, { sides: 8 }); }
  // What feeds it: pipes out to both sides and aft.
  for (const s of [1, -1]) { for (const [y, r, hex] of [[0.3, 0.1, STEEL], [2.0, 0.085, "#7a5a24"]]) b.bar([s * 0.8, y, Z + 0.1], [s * 1.75, y, Z + 0.1], r, metal, hex, { sides: 16 }).bar([s * 1.75, y, Z + 0.1], [s * 1.95, y, STERN], r, metal, hex, { sides: 16 }); for (const z of [7.5, 8.25, 9.0]) b.box(s * 2.02, z, 0.16, 0.32, 0.1, 1.75, paint, "#5b6063", { r: 0.04 }).box(s * 1.855, z, 0.008, 0.26, 0.9, 1.6, paint, INK).box(s * 1.85, z, 0.01, 0.2, 0.24, 0.6, metal, "#6f7578"); for (const z of [7.5, 8.25, 9.0]) for (let n = 0; n < 5; n += 1) b.box(s * 1.843, z, 0.006, 0.2, 1.0 + n * 0.11, 1.03 + n * 0.11, lamp, n < 3 + (z > 8 ? 1 : 0) ? "#2a8f5a" : "#5a2510"); }
  // The bench: a vice, a lamp on an arm, tools on the wall, whatever is being mended today.
  b.box(1.86, 6.75, 0.32, 0.85, 0.84, 0.89, wood, OAK).box(1.9, 6.75, 0.26, 0.8, 0.1, 0.84, paint, "#6b4a33", { r: 0.02 }); for (let n = 0; n < 3; n += 1) for (const z of [6.4, 7.1]) b.box(1.635, z, 0.008, 0.3, 0.16 + n * 0.23, 0.36 + n * 0.23, paint, "#7d573c").box(1.62, z, 0.012, 0.08, 0.28 + n * 0.23, 0.295 + n * 0.23, metal, STEEL);
  b.box(2.17, 6.75, 0.012, 0.8, 1.05, 1.75, paint, "#3f4548"); for (let n = 0; n < 9; n += 1) { const z = 6.05 + n * 0.17, l = 0.16 + 0.05 * (n % 4); b.bar([2.14, 1.66, z], [2.14, 1.66 - l, z], 0.011, metal, STEEL, { sides: 8 }).bar([2.14, 1.66 - l, z], [2.14, 1.56 - l, z], 0.018, paint, n % 3 ? RUST : INK, { sides: 10 }); }
  b.lathe(1.78, 6.72, [[0.89, 0.12], [0.97, 0.13], [0.97, 0.09], [1.02, 0.09], [1.06, 0.05], [1.06, 0.001]], metal, STEEL, { sides: 18 }).box(1.72, 6.32, 0.06, 0.09, 0.89, 0.99, metal, "#4b5f6e", { r: 0.02 }).box(1.68, 7.15, 0.09, 0.13, 0.89, 0.905, paint, "#cfc6b3", { turn: 0.3 }).bar([2.1, 0.89, 7.35], [2.05, 1.3, 7.3], 0.012, metal, INK).bar([2.05, 1.3, 7.3], [1.82, 1.42, 7.05], 0.012, metal, INK).lathe(1.8, 7.03, [[1.44, 0.03], [1.38, 0.075], [1.37, 0.06], [1.372, 0.001]], lamp, WARM, { sides: 14 });
  // Its own desk, to the left.
  b.box(-1.95, 6.55, 0.22, 0.6, 0, 0.84, paint, "#4a4f53", { r: 0.05, top: keys, lid: "#25292c" }); display(b, -2.04, 1.3, 6.55, 0.44, 0.26, -Math.PI / 2, 0.1, 0.3, AMBER);
};

/** `inside`: one of plan.js INSIDES. */
export const buildAboard = (inside = INSIDES.bastion) => {
  const lights = [], panes = [], glows = [], shapes = [], by = Object.fromEntries(inside.rooms.map(({ key, from }) => [key, from - INSIDES.bastion.rooms.find((one) => one.key === key).from])), make = (work, z = 0) => { const b = builder(); work(b); const made = b.done(); if (z) made.translate(0, 0, z); shapes.push(made); };
  make((b) => shell(b, panes, inside)); make((b) => ceiling(b, lights, inside, by)); make(bridge); make(bed, inside.bed);
  if ("mess" in by) { make(chart); make(mess); } if ("quarters" in by) make(quarters); make((b) => engines(b, glows), by.engines); if (by.engines) for (const one of glows) one.translate(0, 0, by.engines);
  return { shapes, panes, glows, lights, posts: [{ x: 0, z: inside.core, r: 0.95 }] };
};
