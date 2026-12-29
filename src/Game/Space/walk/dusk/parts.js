/*! Open Historia — the lantern houses, the First Lamp and the ways of the Velune © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// After jj's model Elysia, a walled round town that floats, in the Velune's own way of building: a house is a lantern of paper on ribs of pale wood, its roof folded wings, with a ruff
// of down where they meet and two feelers on top. `s`, `c`: a thing is set down round the north, its front looking there.
import { hash } from "../../ground/land.js";
import { grow, through } from "../deep/grown.js";
import { tube } from "../deep/parts.js";
import { builder, circle, KIND } from "../shapes.js";
import { DUSK, HUES } from "./look.js";
import { at, EDGE_WALK, FLOOR, HOUSES, LAMPS, LANDING, POLES, RIM, STREET, TURN, WAY } from "./plan.js";

const { silk, wing, wood, down, floor, rock, moss, gauze } = DUSK, { cream: CREAM, lavender: LAV, violet: VIO, amber: AMBER, wood: PALE, rock: ROCK, moss: MOSS } = HUES;
export const diceOf = (seed, more = 0) => { let n = 0; return () => hash(n += 1, Math.round(seed), 170 + more); };
const swing = (r, a, y, thick) => { const [x, z] = at(r, a); return thick === undefined ? [x, y, z] : [x, y, z, thick]; };
const ease = (t) => t * t * (3 - 2 * t);
/** A drop of light in a small cage. */
export const lantern = (b, x, y, z, r, low = false) => { const rows = low ? [[-1, 0.1], [-0.55, 0.62], [0.1, 0.82], [0.65, 0.55], [1, 0.1]] : [[-1, 0.12], [-0.8, 0.46], [-0.4, 0.74], [0, 0.82], [0.4, 0.72], [0.8, 0.42], [1, 0.12]]; b.lathe(x, z, rows.map(([h, w]) => [y + h * r, w * r]), KIND.sign, AMBER, { sides: low ? 6 : 14 }); if (!low) b.lathe(x, z, [[y + r * 0.9, r * 0.5], [y + r * 1.12, r * 0.34], [y + r * 1.3, 0.01]], wood, PALE, { sides: 10 }).lathe(x, z, [[y - r * 1.35, 0.005], [y - r * 1.0, r * 0.26], [y - r * 0.86, r * 0.42]], wood, PALE, { sides: 10 }); return b; };
/** One wing of a roof or a sail: from `r0` at y0 out to `r1` at y1 round `a`, `wide` radians to each side; `lift`: how far its edge turns up. */
export const wingOf = (b, a, r0, y0, r1, y1, wide, { lift = 0.8, luck = 0, low = false, thick = 0.05, x = 0, z = 0, belly = 0.3 } = {}) => {
  // (Its outline: longest towards one corner, with a soft notch, as a fore wing's is.)
  const reach = (u) => 0.80 + 0.20 * Math.max(0, Math.sin((u * 0.5 + 0.5) * Math.PI)) ** 0.7 + 0.055 * Math.sin(u * 4.2 + luck * 5); return b.sheet((p, q) => { const u = 1 - p * 2, v = q, l = v * reach(u), r = r0 + (r1 - r0) * l, h = y0 + (y1 - y0) * (l + belly * Math.sin(Math.PI * Math.min(1, l)) * 0.6) + lift * l ** 5 + 0 + 0.5 * lift * u * u * l ** 3, [dx, dz] = at(r, a + u * wide * (0.80 + 0.20 * v)); return [x + dx, h, z + dz]; }, low ? 6 : 20, low ? 4 : 11, wing, CREAM, { luck, thick, inner: [wing, CREAM], skin: (p, q) => [1 - p * 2, q] });
};
/** Two feelers like feathers. */
const feelers = (b, y, tall, turn, low) => { for (const s of [-1, 1]) { const line = [0, 0.3, 0.6, 0.85, 1].map((t) => { const [x, z] = at(s * tall * (0.10 + 0.55 * t ** 1.6), turn + Math.PI / 2), [fx, fz] = at(tall * 0.28 * t * t, turn); return [x + fx, y + tall * (t - 0.18 * t ** 4), z + fz, 0.085 * (1 - 0.8 * t)]; }); tube(b, line, wood, PALE, { sides: low ? 3 : 7, many: low ? 1 : 3 }); if (low) continue; const fine = through(line, 5); for (let n = 4; n < fine.length - 1; n += 1) { const [x, h, z] = fine[n], t = n / fine.length, l = tall * 0.20 * Math.sin(Math.PI * (0.12 + 0.86 * t)); for (const e of [-1, 1]) { const [dx, dz] = at(e * l * 0.75, turn + Math.PI / 2); b.bar([x, h, z], [x + dx, h + l * 0.55, z + dz], 0.022, down, CREAM, { sides: 4, r2: 0.006 }); } } } return b; };
/** One storey of paper: `rows` [height 0 to 1, radius], bulging between its ribs of wood. */
const storey = (b, y, tall, rows, panels, luck, low) => {
  const line = through(rows, low ? 1 : 3), n = line.length - 1, R = Math.max(...rows.map(([, r]) => r)), sides = low ? panels : panels * 3, put = (u, v, out = 0) => { const k = Math.min(n - 1, Math.floor(v * n)), f = v * n - k, h = line[k][0] + (line[k + 1][0] - line[k][0]) * f, r = line[k][1] + (line[k + 1][1] - line[k][1]) * f, a = -u * TURN, s = Math.abs(Math.sin(u * panels * Math.PI)); return swing(r + (low ? 0 : 0.045 * R * s * Math.sin(Math.PI * Math.min(1, v * 0.98 + 0.01))) + out, a, y + h * tall); };
  b.sheet((u, v) => put(u, v), sides, n, silk, CREAM, { luck, skin: (u, v) => [u * panels + 0.0, line[Math.min(n, Math.round(v * n))][0]] });
  for (let k = 0; k < panels; k += 1) tube(b, Array.from({ length: low ? 3 : 7 }, (_, m) => [...put(k / panels, m / (low ? 2 : 6), 0.02), 0.075]), wood, PALE, { sides: low ? 3 : 6, many: 1 }); return b;
};
const hoop = (b, y, r, thick, kind, hex, low, more = 1) => b.lathe(0, 0, Array.from({ length: low ? 4 : 7 }, (_, n) => { const e = -Math.PI / 2 + (n / (low ? 3 : 6)) * Math.PI; return [y + Math.sin(e) * thick, r + Math.cos(e) * thick * more]; }), kind, hex, { sides: low ? 14 : 44 });

/** A lantern house: storeys one above the other, each under a ring of wings, a dark loft on top. `tiers`: [radius, height, how lit]. */
const house = ({ tiers, wings, seed }, low) => {
  const b = builder(), dice = diceOf(seed), lights = []; let y = 0.55; const [R0] = tiers[0], panels = Math.round(R0 * 3.2);
  b.lathe(0, 0, [[-0.1, R0 * 1.12], [0.22, R0 * 1.10], [0.3, R0 * 1.04], [0.32, R0 * 0.5]], floor, CREAM, { sides: low ? 18 : 48, luck: 0.6 }); hoop(b, y - 0.08, R0 * 0.93, 0.20, wood, PALE, low);
  tiers.forEach(([R, tall, luck], n) => {
    const top = n === tiers.length - 1, next = top ? 0 : tiers[n + 1][0], count = wings - n * 1, k = 0.5 * n; storey(b, y, tall, [[0, R * 0.86], [0.16, R * 0.95], [0.48, R], [0.82, R * 0.94], [1, R * 0.84]], n ? Math.round(R * 3.2) : panels, luck, low);
    // (The wings lie over each other like petals, every second one a little lower.)
    const eave = y + tall * 0.93, rise = top ? R * 1.35 : 0.7 + R * 0.44, out = R * (top ? 1.72 : 1.62); for (const layer of [0, 1]) for (let m = layer; m < count; m += 2) wingOf(b, ((m + k) / count) * TURN, top ? 0.05 : next * 0.80, eave + rise + 0.10 * layer, out, eave - R * 0.46 + 0.12 * layer, (TURN / count) * 0.70, { lift: R * 0.24, luck: (0.07 + 0.31 * m + 0.17 * n) % 0.98, low, belly: top ? 0.08 : 0.25 });
    if (!top) { hoop(b, eave + rise + 0.12, next * 0.90, 0.24, down, CREAM, low); for (let m = 0; m < count; m += 1) { const [x, z] = at(out * 0.93, ((m + k + 0.5) / count) * TURN); if (dice() > 0.35 && !low) { b.bar([x, eave - R * 0.30, z], [x, eave - R * 0.40 - 0.45, z], 0.012, wood, PALE, { sides: 4 }); lantern(b, x, eave - R * 0.40 - 0.75, z, 0.22); } } }
    else { hoop(b, eave + rise + 0.05, 0.34, 0.24, down, CREAM, low); feelers(b, eave + rise + 0.1, 1.2 + R * 0.75, 0, low); }
    if (luck < 0.85) lights.push({ x: 0, y: y + tall * 0.5, z: 0, big: R * 3.1, much: 0.30 }); y = eave + rise + 0.02;
  });
  // The door: a bow of wood that opens like two wings, curtains in it, and steps.
  const D = -R0; for (const s of [-1, 1]) { tube(b, [[s * 1.22, 0.2, D - 0.42, 0.13], [s * 1.34, 1.3, D - 0.50, 0.12], [s * 1.05, 2.45, D - 0.48, 0.11], [0, 3.05, D - 0.34, 0.12]], wood, PALE, { sides: low ? 3 : 9, many: low ? 1 : 5 }); b.sheet((u, v) => { const w = Math.sin(v * Math.PI * 0.52 + 0.35), x = s * (1.18 * Math.sqrt(Math.max(0.03, 1 - (v * 0.97) ** 3)) - u * (0.72 - 0.42 * v * v * 0 - 0.25 * w * (1 - v))); return s > 0 ? [x, 0.34 + v * 2.55, D - 0.36 - 0.07 * Math.sin(u * 9)] : [-(1.18 * Math.sqrt(Math.max(0.03, 1 - (v * 0.97) ** 3)) - (1 - u) * (0.72 - 0.25 * w * (1 - v))), 0.34 + v * 2.55, D - 0.36 - 0.07 * Math.sin(u * 9)]; }, low ? 2 : 14, low ? 2 : 8, gauze, CREAM, { both: true, luck: 0.4, skin: (u, v) => [u * 1.4, v * 2.6] }); }
  b.sheet((u, v) => { const x = (0.5 - u) * 2.3 * Math.sqrt(Math.max(0.03, 1 - (v * 0.96) ** 3)); return [x, 0.34 + v * 2.62, D - 0.16]; }, 6, 5, silk, CREAM, { luck: 0.02, skin: (u, v) => [0.5 + (u - 0.5) * 0.5, 0.25 + v * 0.5] }); wingOf(b, 0, R0 * 0.92, 4.15, R0 + 2.5, 3.35, 0.30, { lift: 0.35, luck: 0.21, low, belly: 0.4 });
  b.box(0, D - 0.75, 1.5, 0.55, 0, 0.16, floor, CREAM, { luck: 0.7 }).box(0, D - 0.35, 1.3, 0.4, 0.1, 0.32, floor, CREAM, { luck: 0.7 }); lights.push({ x: 0, y: 1.7, z: D - 0.7, big: 3.4, much: 0.30 });
  return { shapes: [b.done()], lights };
};
/** A slim tower, on top of it a round lantern under wings, where one of them keeps watch for whoever flies in. */
const tower = (low) => {
  const b = builder(), lights = [], H = 21; for (let n = 0; n < 5; n += 1) { const a = (n / 5) * TURN; tube(b, [0, 0.25, 0.5, 0.75, 1].map((t) => { const [x, z] = at(2.3 * (1 - t) ** 1.7 + 0.72 + 0.6 * t ** 6, a + t * 2.1); return [x, -0.2 + t * H, z, 0.30 - 0.12 * t]; }), wood, PALE, { sides: low ? 4 : 9, many: low ? 2 : 6 }); }
  for (const [y, r] of [[5.4, 1.75], [10.4, 1.15], [15.4, 0.95]]) { hoop(b, y, r, 0.15, wood, PALE, low); lantern(b, 0, y + 0.1, 0, 0.55, low); lights.push({ x: 0, y, z: 0, big: 3.2, much: 0.30 }); }
  b.lathe(0, 0, [[H - 0.5, 0.9], [H + 0.1, 2.9], [H + 0.35, 3.1], [H + 0.5, 2.9]], wood, PALE, { sides: low ? 12 : 36 }); storey(b, H + 0.45, 3.4, [[0, 2.2], [0.3, 2.6], [0.6, 2.55], [1, 1.9]], 9, 0.1, low); for (const layer of [0, 1]) for (let m = layer; m < 6; m += 2) wingOf(b, (m / 6) * TURN, 0.05, H + 5.9 + 0.1 * layer, 4.6, H + 3.2 + 0.1 * layer, 0.72, { lift: 0.8, luck: (0.13 + 0.29 * m) % 0.98, low, belly: 0.5 }); hoop(b, H + 5.95, 0.3, 0.22, down, CREAM, low); feelers(b, H + 6, 2.6, 0, low); lights.push({ x: 0, y: H + 2, z: 0, big: 10, much: 0.42 });
  return { shapes: [b.done()], lights };
};
/** The four kinds that stand in the rings. */
export const houses = (low) => [house({ tiers: [[4.9, 5.2, 0.12], [3.7, 4.4, 0.33], [2.5, 3.7, 0.93]], wings: 6, seed: 1 }, low), house({ tiers: [[4.6, 5.0, 0.47], [3.2, 4.2, 0.90]], wings: 6, seed: 2 }, low), house({ tiers: [[4.3, 4.9, 0.62], [3.4, 4.3, 0.24], [2.5, 3.7, 0.71], [1.75, 3.0, 0.95]], wings: 6, seed: 3 }, low), tower(low)];
/** A lamp beside the way: a stem that curls over like a feeler. Its front looks to the north. */
export const wayLamp = (low) => { const b = builder(); tube(b, [[0, -0.1, 0, 0.13], [0, 1.4, 0.06, 0.085], [0, 2.9, 0.02, 0.065], [0, 3.75, -0.38, 0.052], [0, 3.72, -0.92, 0.042], [0, 3.34, -0.98, 0.030], [0, 3.22, -0.80, 0.022]], wood, PALE, { sides: low ? 3 : 9, many: low ? 1 : 5 }); if (!low) { b.lathe(0, 0, [[0, 0.30], [0.10, 0.27], [0.2, 0.13]], wood, PALE, { sides: 14 }); b.bar([0, 3.50, -0.97], [0, 3.02, -0.97], 0.010, wood, PALE, { sides: 4 }); wingOf(b, 0, 0.02, 3.18, 0.52, 2.98, 1.3, { lift: 0.10, luck: 0.99, thick: 0.02, z: -0.97, low: true }); wingOf(b, Math.PI, 0.02, 3.18, 0.52, 2.98, 1.3, { lift: 0.10, luck: 0.99, thick: 0.02, z: -0.97, low: true }); } lantern(b, 0, 2.72, -0.97, 0.26, low); return { shapes: [b.done()], lights: [{ x: 0, y: 2.72, z: -0.97, big: 2.7, much: 0.5 }] }; };

/** The First Lamp: seven stems of pale wood that rise from the floor, open like a flower and hold it; wings spread under it, a ring of light over it. */
const firstLamp = (lights, lamps) => {
  const b = builder(), Y = 31, flesh = grow({ min: [-15, -1.2, -15], max: [15, 47, 15], cell: 0.36, soft: 0.6 }), S = 7; for (let n = 0; n < S; n += 1) { const a = ((n + 0.5) / S) * TURN;
    flesh.limb(through([swing(12.6, a - 0.14, -0.9, 0.36), swing(10.2, a - 0.08, 0.5, 0.52), swing(7.2, a, 3.4, 0.62), swing(4.2, a + 0.25, 8.2, 0.60), swing(2.5, a + 0.65, 14.5, 0.56), swing(2.9, a + 1.05, 19.5, 0.52), swing(6.2, a + 1.32, 23.6, 0.50), swing(9.6, a + 1.45, 29.5, 0.42), swing(9.8, a + 1.52, 35.5, 0.34), swing(7.2, a + 1.60, 41.0, 0.26), swing(5.6, a + 1.62, 43.6, 0.12)], 6)); flesh.limb(through([swing(2.6, a + 0.65, 13.4, 0.42), swing(2.5, a + 0.2, 17.0, 0.36), swing(4.4, a - 0.15, 21.6, 0.32), swing(7.4, a - 0.05, 25.2, 0.24), swing(8.8, a + 0.30, 28.2, 0.15)], 5)); }
  for (const [y, r, t] of [[8.0, 4.4, 0.34], [14.4, 2.7, 0.42], [22.2, 5.2, 0.30]]) flesh.limb(Array.from({ length: 25 }, (_, n) => swing(r, (n / 24) * TURN, y, t)));
  storey(b, Y - 7.0, 15.5, [[0, 1.3], [0.10, 4.6], [0.28, 7.2], [0.50, 7.9], [0.72, 7.1], [0.90, 4.6], [1, 1.8]], 24, 0.02, false); b.lathe(0, 0, [[Y - 7.6, 0.4], [Y - 6.9, 1.9], [Y - 6.5, 2.4]], wood, PALE, { sides: 30 }); hoop(b, Y + 8.4, 1.9, 0.5, down, CREAM, false); feelers(b, Y + 8.6, 8.4, Math.PI, false);
  // (The ring over it, and its bearers.)
  b.lathe(0, 0, Array.from({ length: 11 }, (_, n) => { const e = -Math.PI / 2 + (n / 10) * TURN; return [Y + 12.6 + Math.sin(e) * 0.17, 5.4 + Math.cos(e) * 0.17]; }), KIND.sign, AMBER, { sides: 72 }); for (let n = 0; n < 4; n += 1) tube(b, [swing(1.4, (n / 4) * TURN, Y + 8.6, 0.09), swing(3.6, (n / 4) * TURN + 0.3, Y + 10.4, 0.07), swing(5.4, (n / 4) * TURN + 0.5, Y + 12.55, 0.05)], wood, PALE, { sides: 7, many: 5 });
  for (const [count, y0, y1, r1, wide, off] of [[7, 21.6, 18.6, 17.5, 0.42, 0], [7, 23.0, 21.8, 13.4, 0.36, 0.5]]) for (let n = 0; n < count; n += 1) wingOf(b, ((n + off) / count) * TURN, 2.2, y0, r1, y1, wide, { lift: 2.1, luck: (0.11 + 0.37 * n + off * 0.3) % 0.98, belly: -0.3, thick: 0.07 });
  // The strings of lamps.
  for (const { x, z, a } of POLES) { const [ex, ez] = at(1, a), from = [ex * 9.7, 33, ez * 9.7], to = [x, 7.2, z], n = 20, put = (t) => [from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t - 6.4 * 4 * t * (1 - t) * 0.5, from[2] + (to[2] - from[2]) * t]; for (let k = 0; k < n; k += 1) { b.bar(put(k / n), put((k + 1) / n), 0.018, wood, PALE, { sides: 3 }); if (k > 1) { const [lx, ly, lz] = put((k + 0.5) / n); lantern(b, lx, ly - 0.24, lz, 0.19, true); } }
    tube(b, [[x, -0.1, z, 0.17], [x + ex * 0.25, 2.6, z + ez * 0.25, 0.12], [x + ex * 0.2, 5.4, z + ez * 0.2, 0.09], [x - ex * 0.05, 7.3, z - ez * 0.05, 0.05]], wood, PALE, { sides: 9, many: 4 }); lantern(b, x - ex * 0.05, 6.7, z - ez * 0.05, 0.36); lights.push({ x: x - ex * 0.05, y: 6.7, z: z - ez * 0.05, big: 3.2, much: 0.42 }); lamps.push({ x: x - ex * 0.6, y: 5.6, z: z - ez * 0.6, tint: "#ffa04a", power: 30, reach: 17, pool: 7, bright: 0.05 }); }
  lights.push({ x: 0, y: Y, z: 0, big: 44, much: 0.50 }, { x: 0, y: Y + 12.6, z: 0, big: 14, much: 0.35 }); lamps.push({ x: 0, y: 13, z: 0, tint: "#ffa04a", power: 260, reach: 42, pool: 30, bright: 0.05 });
  // (Low seats of wood and down round the foot, where the old ones sit.)
  for (let n = 0; n < 7; n += 1) { const a = (n / 7) * TURN; b.sheet((u, v) => { const e = -v * TURN, [x, z] = at(8.6 + Math.cos(e) * 0.42, a + (0.5 - u) * 0.36); return [x, 0.42 + Math.sin(e) * 0.17, z]; }, 12, 10, down, n % 2 ? LAV : CREAM, { luck: 0.3 }); for (const s of [-1, 1]) { const [x, z] = at(8.6, a + s * 0.13); b.bar([x, 0, z], [x, 0.36, z], 0.10, wood, PALE, { sides: 9 }); } }
  return [flesh.done(wood, PALE), b.done()];
};
/** Ways, the walk round the edge with its rail, the landing, and the island under it all. */
const ground = (b) => {
  const ring = (r, many = 128) => circle(0, 0, r, many); b.flat(ring(FLOOR), 0, floor, CREAM, { luck: 0.1 }).band(ring(STREET[1], 144), ring(STREET[0], 144), 0, floor, CREAM, { luck: 0.3 }).band(ring(RIM, 160), ring(EDGE_WALK[0], 160), 0, floor, CREAM, { luck: 0.5 }).band(ring(EDGE_WALK[0] + 0.1, 160), ring(FLOOR - 0.1, 160), -0.03, moss, MOSS);
  for (let q = 0; q < 4; q += 1) { const a = (q / 4) * TURN, [dx, dz] = at(1, a), [sx, sz] = at(1, a + Math.PI / 2), put = (r, s) => [dx * r + sx * s, dz * r + sz * s]; for (let r = FLOOR - 0.6; r < EDGE_WALK[0]; r += 4) { const e = Math.min(EDGE_WALK[0] + 0.1, r + 4); b.flat([put(r, -WAY), put(e, -WAY), put(e, WAY), put(r, WAY)], 0.006, floor, CREAM, { luck: 0.7 }); } }
  // (A short path to every door.)
  for (const { x, z, turn, kind, s } of HOUSES) if (kind !== 3) { const r = Math.hypot(x, z), end = r - (r < STREET[0] ? FLOOR : STREET[1]) + 0.3, [dx, dz] = at(1, turn), put = (l, w) => [x + dx * l - dz * w, z + dz * l + dx * w]; b.flat([put(4.4 * s, -1.25), put(end, -1.25), put(end, 1.25), put(4.4 * s, 1.25)], 0.004, floor, CREAM, { luck: 0.7 }); }
  // The landing: a bridge of boards on two bows, and a round floor.
  const { z, r } = LANDING; for (let k = RIM - 1; k < z - r + 0.6; k += 0.42) b.box(0, k + 0.2, WAY, 0.195, -0.12, 0.012, wood, PALE, { luck: hash(Math.round(k * 9), 1, 93) }); b.flat(circle(0, z, r, 56), 0.01, floor, CREAM, { luck: 0.4 }).lathe(0, z, [[-9, 0.05], [-6.2, 1.6], [-2.4, r * 0.62], [-0.7, r], [-0.3, r + 0.25], [0.01, r + 0.2]], wood, PALE, { sides: 56 }); for (const s of [-1, 1]) tube(b, [[s * WAY, -0.25, RIM - 3, 0.34], [s * WAY, -0.3, RIM + 4, 0.30], [s * WAY, -0.3, z - r + 1, 0.30]], wood, PALE, { sides: 9, many: 4 });
  // (Rails: a bow of wood, a small wing of silk under it, and again.)
  const rail = (line) => { const top = (p, y) => [p[0], y, p[1]]; tube(b, line.map((p, n) => [...top(p, 1.02 + (n % 2 ? 0.07 : 0)), 0.07]), wood, PALE, { sides: 7, many: 2 }); for (let n = 0; n < line.length; n += 1) { const p = line[n]; b.bar(top(p, -0.1), top(p, 1.04), 0.065, wood, PALE, { sides: 7, r2: 0.05 }); const q = line[n + 1]; if (!q) continue; b.sheet((u, v) => { const s = n % 2 ? u : 1 - u, w = 0.16 + 0.70 * v * (0.45 + 0.55 * Math.sin(Math.PI * u)); return [p[0] + (q[0] - p[0]) * s, w, p[1] + (q[1] - p[1]) * s]; }, 8, 3, wing, CREAM, { both: true, luck: 0.99, skin: (u, v) => [(u - 0.5) * 1.1, 0.42 + v * 0.55] }); } };
  const gap = (WAY + 0.1) / (RIM - 0.4), all = TURN - 2 * gap, many = 260; rail(Array.from({ length: many + 1 }, (_, n) => at(RIM - 0.4, Math.PI + gap + (n / many) * all))); for (const s of [-1, 1]) rail(Array.from({ length: 7 }, (_, n) => [s * (WAY - 0.05), RIM - 0.4 + ((z - r + 0.9 - RIM) * n) / 6])); const open = 0.44; rail(Array.from({ length: 23 }, (_, n) => { const [x, y] = at(r - 0.25, open + (n / 22) * (TURN - 2 * open)); return [x, z + y]; }));
  return b;
};
/** An island seen from outside: its rim of rock and what hangs below it. */
export const keel = (b, R, deep, seed, low) => {
  // (It goes down in ledges, as worn rock does, and roots hang out of them.)
  const put = (a, t, out = 0) => { const w = Math.sin(a * 5 + seed) * 0.5 + Math.sin(a * 11 + seed * 3) * 0.3 + Math.sin(a * 23 + seed) * 0.2, steps = 7, f = t * steps + 0.35 * w, k = Math.min(1, Math.max(0, (Math.floor(f) + ease(Math.min(1, (f - Math.floor(f)) * 1.6)) - 0.35 * w) / steps)), r = R * (1 - (k * 0.75 + t * 0.25) ** 1.35) * (1 + 0.16 * w * Math.sin(Math.PI * Math.min(1, t * 1.3))); return swing(Math.max(0.05, r + out), a, -0.05 - deep * t * (1 + 0.15 * w * t)); };
  b.sheet((u, v) => put(-u * TURN, 1 - v), low ? 40 : 150, low ? 22 : 64, rock, ROCK, { luck: 0.3 });
  for (let n = 0; n < (low ? 14 : 70); n += 1) { const a = hash(n, seed, 201) * TURN, t = 0.03 + 0.55 * hash(n, seed, 202) ** 1.4, long = deep * (0.10 + 0.22 * hash(n, seed, 203)), [x, y, z] = put(a, t, -0.4), [ex, ez] = at(1, a), thick = (low ? 0.24 : 0.42) * (0.6 + 0.8 * hash(n, seed, 204)), sway = 2.4 * (hash(n, seed, 205) - 0.5); tube(b, [0, 0.12, 0.4, 0.7, 1].map((k) => [x + ex * 1.5 * Math.sin(k * 2.2) - ez * sway * k, y - long * k + 0.3 * Math.sin(k * 3), z + ez * 1.5 * Math.sin(k * 2.2) + ex * sway * k, thick * (1 - 0.85 * k)]), wood, PALE, { sides: low ? 4 : 7, many: low ? 1 : 3 }); }
  return b;
};
/** The whole town but its houses and lamps: { shapes, lamps, lights }. */
export const townParts = () => {
  const b = builder(), lamps = [], lights = []; ground(b); keel(b, RIM + 0.4, 74, 1, false); const shapes = [b.done(), ...firstLamp(lights, lamps)]; for (const { x, z, turn } of LAMPS) lamps.push({ x: x + Math.sin(turn) * 0.97, y: 2.15, z: z - Math.cos(turn) * 0.97, tint: "#ffa04a", power: 15, reach: 12, pool: 6, bright: 0.05 }); return { shapes, lamps, lights };
};
/** Another island of the town: ground, three lantern houses and a tower, in one. */
export const island = () => {
  const b = builder(), lights = []; keel(b, 24, 30, 4, true); b.flat(circle(0, 0, 24.2, 26), 0, moss, MOSS); const made = [b.done()], kinds = houses(true), put = [[0, -11, 5, 0.6], [1, 11, 3, 2.4], [2, 1, -12, 4.4], [3, 2, 9, 1]]; for (const [kind, x, z, turn] of put) { const c = Math.cos(-turn), s = Math.sin(-turn); for (const shape of kinds[kind].shapes) made.push(shape.clone().rotateY(-turn).translate(x, 0, z)); for (const one of kinds[kind].lights) lights.push({ ...one, x: x + one.x * c + one.z * s, z: z - one.x * s + one.z * c }); } return { shapes: made, lights };
};
export { LAV, VIO };
