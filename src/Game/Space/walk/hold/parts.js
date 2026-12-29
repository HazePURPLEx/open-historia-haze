/*! Open Historia — the houses, the Great Hold and the street of the Hurn © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Their houses are like they are: black lava with fire in its cracks (organ.js), iron cast like the plates on their shoulders over it, a beast's head for a door and horns on top (casts.js). A house is set down round
// the north, its front looking there (x to its right hand is west). `low`: for whoever sees it from far.
import { BufferAttribute, Color } from "three";
import { hash, mix } from "../../ground/land.js";
import { builder, circle } from "../shapes.js";
import { CASTS, castOf } from "./casts.js";
import { HOLD_KIND, HUES } from "./look.js";
import { mass, organ } from "./organ.js";
import { axis, BRIDGES, along, GATE, half, HOLD, LANDING, ledgeAt, LEDGES, RING, STREET } from "./plan.js";
import { gong, hearth, oaths, rack, sawn, streetLife, table } from "./things.js";
import { band, banner, basket, eight, joined, loft, takeFlames, thorn, tube, unit } from "./tools.js";

const { stone, iron, plate, horn, fire, paving } = HOLD_KIND, { stone: STONE, dark: DARK, iron: IRON, bronze: BRONZE, horn: HORN, fire: FIRE } = HUES, TURN = Math.PI * 2;
const door = (low, x, z, s = 1, y = 0) => castOf("beast", low, { x, y, z, s });
/** A helmet of iron on top of a mass of columns, with a pair of horns `long` metres high. */
const helmet = (b, low, name, { x = 0, y, z = 0, long = 0, out = 1 }) => {
  const { rx, ry } = CASTS[name];
  if (long) for (const s of [-1, 1]) tube(b, [[x + s * rx * 0.62, y + ry * 0.35, z, long * 0.105], [x + s * rx * (1.0 + 0.12 * out), y + ry * 0.55 + long * 0.12, z - 0.02 * long, long * 0.100], [x + s * (rx + long * 0.30 * out), y + ry * 0.55 + long * 0.42, z - 0.06 * long, long * 0.078], [x + s * (rx + long * 0.25 * out), y + ry * 0.55 + long * 0.76, z - 0.12 * long, long * 0.045], [x + s * (rx + long * 0.02 * out), y + ry * 0.55 + long, z - 0.16 * long, long * 0.004]], horn, HORN, { sides: low ? 5 : 13, many: low ? 2 : 6, rings: 0.75, ridge: low ? 0 : 0.05, luck: 0.3 });
  return castOf(name, low, { x, y, z });
};
/** Iron hoops round a mass of columns, as round a barrel. */
const hoops = (b, low, x, z, w, d, ys) => { for (const y of ys) band(b, x, z, w, d, y, 0.9, low, 0.6, 0.34); };
const round = (w, d, tall, slope = 0.12) => (x, z) => { const e = Math.hypot(x / w, z / d); return e < 1 ? tall * (1 - slope * e) : 0; };
const made = (work) => { const b = builder(), smokes = [], lights = [], sparks = []; takeFlames(); const nets = work(b, smokes, lights, sparks) || []; return { shapes: [joined([b.done(), ...nets])], smokes, lights, sparks, flames: takeFlames() }; };

/** What stands on the ledges, six kinds: { shapes, smokes, flames }. How wide: plan.js WIDTHS. */
export const holdHouses = (low) => {
  const r = 0.95, col = (b, more) => organ(b, { r, low, slits: 0.5, ...more });
  return [
    // One who stands guard: a round mass of columns with a helmet on it.
    made((b) => { col(b, { height: round(5.4, 5.2, 21), reach: [6, 6], seed: 11 }); hoops(b, low, 0, 0, 5.3, 5.1, [7.4, 15.2]); return [...helmet(b, low, "guard", { y: 19.2, long: 9 }), ...door(low, 0, -5.6, 0.82)]; }),
    // A long house, highest in its middle, with a plated shoulder on each side.
    made((b, smokes) => { col(b, { height: mass(5.4, 5.2, 24, 12, 1.4), reach: [6, 6], z: 0.8, seed: 21 }); for (const s of [-1, 1]) col(b, { x: s * 6, z: 0.6, height: round(2.9, 4.6, 11), reach: [3, 5], seed: 22 + s }); smokes.push([1, 25, 2, 0.9]); return [...[-1, 1].flatMap((s) => helmet(b, low, "long", { x: s * 6, z: 0.4, y: 10.0 })), ...door(low, 0, -5.4, 0.9)]; }),
    // A watch tower, bound with iron, a fire on its head.
    made((b) => { col(b, { height: round(3.9, 3.9, 36, 0.05), reach: [5, 5], seed: 31, slits: 0.35 }); hoops(b, low, 0, 0, 3.8, 3.8, [9, 18.5, 28]); for (let n = 0; n < 6; n += 1) { const a = ((n + 0.5) / 6) * TURN; thorn(b, [Math.sin(a) * 3.6, 33.4, -Math.cos(a) * 3.6], a, 7.4, 0.42, low, { out: 0.30, curl: 0.44 }); } basket(b, 0, 37.6, 0, 1.3, low); }),
    // Two who have grown together, the one behind higher.
    made((b) => { col(b, { x: -1.6, z: -1.2, height: round(4.5, 4.2, 15.5), reach: [5, 5], seed: 41 }); col(b, { x: 2.6, z: 2, height: round(3.7, 3.7, 27.5), reach: [5, 5], seed: 42 }); hoops(b, low, 2.6, 2, 3.6, 3.6, [19.5]); return [...helmet(b, low, "front", { x: -1.6, z: -1.2, y: 14.0 }), ...helmet(b, low, "back", { x: 2.6, z: 2, y: 25.8, long: 7.5 }), ...door(low, -1.6, -5.2, 0.8)]; }),
    // The great house of a hold: it goes up like an organ, and its horns stand over all the others.
    made((b) => { col(b, { height: mass(10.2, 6.6, 36, 13, 1.3), reach: [11, 7], seed: 51, r: 1.1 }); for (const s of [-1, 1]) { tube(b, [[s * 5.4, 17, -0.6, 1.5], [s * 9.4, 21, -0.8, 1.55], [s * 12, 28.5, -1.2, 1.25], [s * 11, 37, -1.8, 0.78], [s * 7.6, 43.5, -2.4, 0.08]], horn, HORN, { sides: low ? 5 : 16, many: low ? 2 : 7, rings: 0.6, ridge: low ? 0 : 0.05, luck: 0.3 }); if (!low) banner(b, s * 5.6, 14, -7.2, Math.PI, 2.6, 8.5, 0.2 + s * 0.1); } return [...[-1, 1].flatMap((s) => helmet(b, low, "great", { x: s * 8, z: -2.2, y: 9.6 })), ...door(low, 0, -7.1, 1.25)]; }),
    // A small one, squeezed in between.
    made((b) => { col(b, { height: round(3.4, 4.2, 12.5), reach: [4, 5], z: 0.8, seed: 61 }); return [...helmet(b, low, "small", { z: 0.8, y: 11.2 }), ...door(low, 0, -3.8, 0.7)]; }),
  ];
};
/** The houses of the street, four kinds, with doors for people who are 2.5 metres tall and have horns: { shapes, smokes, lights, flames }. */
export const streetHouses = (low) => {
  const r = 0.68, col = (b, more) => organ(b, { r, low, slits: 0.45, ...more }), hood = (x, y, z) => ({ x, y, z });
  return [
    // A forge: open to the street under one great plated shoulder, its chimney a stack of hollow columns.
    made((b, smokes, lights, sparks) => {
      sparks.push([-3.4, 1.35, -3.4, 1], [0.2, 1.35, 0.2, 1], [0, 1.2, 4, 0]); for (const s of [-1, 1]) col(b, { x: s * 6.1, z: 0.4, height: (x, z) => (Math.abs(x) < 1.35 && Math.abs(z) < 7 ? 6.2 + 0.9 * (1 - Math.abs(z) / 7) : 0), reach: [2, 8], seed: 71 + s, slits: 0 }); col(b, { z: 6.4, height: (x, z) => (Math.abs(x) < 6.6 && Math.abs(z) < 1.2 ? 9 - 0.25 * Math.abs(x) : 0), reach: [7, 2], seed: 74, slits: 0.2 }); col(b, { x: 3.6, z: 4.9, height: round(1.75, 1.75, 19, 0.06), reach: [3, 3], seed: 75, slits: 0 }); hoops(b, low, 3.6, 4.9, 1.7, 1.7, [12, 16.4]); b.flat(circle(3.6, 4.9, 0.8, 8), 19.3, fire, FIRE, { luck: 0.9 }); smokes.push([3.6, 19.4, 4.9, 1.5]);
      b.flat([[5.4, 6.2], [-5.4, 6.2], [-5.4, -7.2], [5.4, -7.2]], 0.03, paving, STONE, { luck: 0.6 }); hearth(b, low); lights.push({ ...hood(0, 2.6, 1.8), tint: "#ff7a2c", power: 320, reach: 22, pool: 9, bright: 0.2 }); for (const s of [-1, 1]) tube(b, [[s * 5.0, 5.6, -6.6, 0.42], [s * 6.6, 7.6, -7.6, 0.40], [s * 7.4, 10.4, -8, 0.30], [s * 6.6, 13, -8, 0.16], [s * 5.6, 14.2, -7.8, 0.02]], horn, HORN, { sides: low ? 5 : 12, many: low ? 1 : 6, rings: 0.9, ridge: 0.05, luck: 0.35 });
      return castOf("forge", low, { y: 6.3 });
    }),
    // A house of many families, piled up like an organ, two plated shoulders below.
    made((b, smokes) => { col(b, { height: mass(7.6, 6.4, 23, 9.5, 1.35), reach: [8, 7], z: 0.8, seed: 81 }); smokes.push([-2.5, 19, 3, 1.0]); if (!low) { for (const s of [-1, 1]) banner(b, s * 3.6, 12.4, -6.0, Math.PI, 1.7, 6.2, 0.4 + s * 0.2); oaths(b, 5.6, 2.3, -7.35, 1.7, 3.0, 0.33); } return [...[-1, 1].flatMap((s) => helmet(b, low, "family", { x: s * 6.1, z: -2.6, y: 6.8 })), ...door(low, 0, -6.6, 1.0)]; }),
    // A tall one, bound with iron hoops, a gallery over its door, the oaths of its house hung there on chains.
    made((b) => {
      col(b, { height: mass(5.7, 6.2, 30, 15, 1.7), reach: [6, 7], z: 0.6, seed: 91 }); const y = 8.3; b.box(0, -6.4, 4.4, 1.3, y, y + 0.22, iron, IRON, { luck: 0.6 }); for (const s of [-1, 1]) { tube(b, [[s * 3.6, y - 3.2, -5.6, 0.30], [s * 3.8, y - 1.5, -6.0, 0.28], [s * 3.8, y - 0.1, -7.4, 0.16]], horn, HORN, { sides: 8, many: 4, rings: 0.8, luck: 0.3 }); oaths(b, s * 3.75, 3.3, -7.55, 1.15, 2.7, 0.29 + s * 0.02); if (!low) for (const e of [-1, 1]) b.bar([s * 3.75 + e * 0.9, 5.9, -7.55], [s * 3.75 + e * 0.9, y, -7.55], 0.035, iron, IRON, { sides: 5 }); }
      if (!low) { for (let n = 0; n <= 14; n += 1) thorn(b, [-4.3 + (8.6 * n) / 14, y + 0.2, -7.6], 0, 1.4, 0.05, false, { out: 0.12, curl: 0.2, kind: iron, hex: IRON }); b.bar([-4.4, y + 1.0, -7.68], [4.4, y + 1.0, -7.68], 0.07, iron, BRONZE); } return door(low, 0, -6.3, 0.95);
    }),
    // A hall where they eat and quarrel: low and broad under one ridged back, its mouth wide open, fire on both sides of it.
    made((b, smokes, lights) => {
      col(b, { height: (x, z) => { const a = Math.abs(x) / 9.2, e = Math.abs(z) / 7; return a < 1 && e < 1 && a + e < 1.75 && (a > 0.62 || z > 4.2) ? 7 + 1.4 * (1 - a) : 0; }, reach: [10, 8], z: 0.6, seed: 101, slits: 0.2 }); b.flat([[6, 6], [-6, 6], [-6, -7], [6, -7]], 0.04, paving, STONE, { luck: 0.6 }); table(b, 0, 0.6, low); smokes.push([0, 15.5, 2, 1.1]);
      for (const s of [-1, 1]) { tube(b, [[s * 5.2, 11, 0.4, 0.95], [s * 8.2, 13.6, 0, 1.0], [s * 10.2, 18.6, -0.6, 0.82], [s * 9.4, 24.4, -1.2, 0.5], [s * 6.8, 28.6, -1.8, 0.05]], horn, HORN, { sides: low ? 5 : 15, many: low ? 2 : 7, rings: 0.65, ridge: 0.05, luck: 0.4 }); basket(b, s * 5.8, 2.3, -8.3, 0.66, low); b.bar([s * 5.8, 0, -8.3], [s * 5.8, 1.7, -8.3], 0.13, iron, IRON, { sides: 7 }); lights.push({ x: s * 5.8, y: 3.1, z: -8.5, tint: "#ff8436", power: 90, reach: 15, pool: 6, bright: 0.16 }); } lights.push({ x: 0, y: 3, z: 0, tint: "#ff7a2c", power: 160, reach: 16, pool: 6, bright: 0.1 });
      return [...castOf("hall", low, { y: 7.3 }), ...door(low, 0, -7.0, 1.5)];
    }),
  ];
};
/** A basket of fire beside the way. Its front looks north. */
export const wayFire = (low) => { const b = builder(); takeFlames(); loft(b, [[-0.1, eight(0, 0, 0.42, 0.42)], [0.35, eight(0, 0, 0.36, 0.36)], [0.6, eight(0, 0, 0.16, 0.16)]], stone, DARK, { luck: 0.4 }); tube(b, [[0, 0.4, 0, 0.11], [0, 1.6, 0.16, 0.10], [0, 2.8, 0.05, 0.085], [0, 3.5, -0.32, 0.07], [0, 3.42, -0.75, 0.03]], iron, IRON, { sides: low ? 4 : 8, many: low ? 1 : 5 }); if (!low) for (const s of [-1, 1]) tube(b, [[0, 2.7, 0.05, 0.06], [s * 0.3, 3.1, 0.05, 0.05], [s * 0.4, 3.6, 0, 0.03], [s * 0.22, 3.95, -0.05, 0.008]], horn, HORN, { sides: 6, many: 3, rings: 1.3 }); basket(b, 0, 2.75, -0.62, 0.40, low); b.bar([0, 3.42, -0.7], [0, 2.75, -0.62], 0.02, iron, IRON, { sides: 4 }); return { shapes: [b.done()], flames: takeFlames(), lights: [{ x: 0, y: 2.9, z: -0.7, tint: "#ff8436", power: 55, reach: 15, pool: 6, bright: 0.15 }] }; };

/** One link of a chain, a metre long, lying along z. */
export const link = () => { const b = builder(), n = 12, line = Array.from({ length: n + 1 }, (_, k) => { const a = (k / n) * TURN; return [Math.sin(a) * 0.30, 0, Math.cos(a) * 0.40 + Math.sign(Math.cos(a)) * 0.16, 0.105]; }); tube(b, line, iron, IRON, { sides: 6, many: 1, luck: 0.1 }); return b.done(); };
/** The great chains: each { from, to, sag, size }. */
export const CHAINS = [];
const chain = (from, to, sag, size) => CHAINS.push({ from, to, sag, size });

const SLATE = "#37322f";
/** The rolls the gate goes in by: the two in front are the helm's own iron; behind them they are of cut stone, for there he walks close by. */
const jambs = (net) => {
  const { position, stuff } = net.attributes, old = net.index.array, index = new Uint32Array(old.length), more = new Map(), dark = new Color(DARK); let many = position.count;
  for (let n = 0; n < old.length; n += 3) { const [x, y, z] = [0, 1, 2].map((k) => (position.getComponent(old[n], k) + position.getComponent(old[n + 1], k) + position.getComponent(old[n + 2], k)) / 3), inside = z < 20 && z > -27 && Math.abs(x) < 13.4 && y > -4 && y < GATE.foot + GATE.h; for (let k = 0; k < 3; k += 1) { const from = old[n + k]; if (!inside) { index[n + k] = from; continue; } if (!more.has(from)) more.set(from, many++); index[n + k] = more.get(from); } }
  for (const [key, one] of Object.entries(net.attributes)) { const row = new Float32Array(many * one.itemSize); row.set(one.array); for (const [from, to] of more) for (let k = 0; k < one.itemSize; k += 1) row[to * one.itemSize + k] = one.array[from * one.itemSize + k]; net.setAttribute(key, new BufferAttribute(row, one.itemSize)); }
  for (const [from, to] of more) { net.attributes.stuff.setXYZW(to, stone, 1.2, 0.8, stuff.getW(from)); net.attributes.tint.setXYZ(to, dark.r, dark.g, dark.b); } net.setIndex(new BufferAttribute(index, 1)); return net;
};
/** The Great Hold: it closes the canyon from wall to wall, and its middle is the helm of the first who sat there. Its mouth is the gate, and the iron of the whole city runs out of it. { shapes, smokes, lights, flames } */
const greatHold = () => {
  const own = builder(), smokes = [], lights = [], X = axis(HOLD), Z = HOLD - 13; takeFlames();
  // The mass behind: columns as thick as towers, highest in the middle, in steps down to both walls of the canyon, lower and lower in front.
  const crown = (x) => { const a = Math.abs(x), k = Math.floor((a + 3) / 7.5) * 7.5; return 54 + 122 * Math.exp(-((k / 38) ** 1.55)) + (a > 66 ? 14 : 0); }, tall = (x, z) => { if (Math.abs(x) > 90 || z < -36 || z > 32) return 0; const a = Math.abs(x), h = crown(x); if (z > 9) { if (a < 25) return 0; return Math.max(0, 64 - 0.62 * (a - 25) - 1.75 * (z - 9) - (z > 22 && a < 36 ? 40 : 0)) * (a > 78 ? 1.15 : 1); } return h * mix(1, 0.62, Math.min(1, Math.max(0, (z + 22) / 31)) ** 1.6); };
  organ(own, { r: 2.0, reach: [92, 38], height: (x, z) => (Math.abs(x) < 12.6 && z > -40 ? 0 : tall(x, z)), seed: 201, slits: 0.42, pieces: 4.2, rough: 0.9 }); organ(own, { r: 2.0, reach: [14, 38], y0: 56, height: (x, z) => (Math.abs(x) < 12.6 ? Math.max(0, tall(x, z) - 56) : 0), seed: 202, slits: 0.5, pieces: 4.2, rough: 0.9 });
  smokes.push([0, 178, -26, 2.6], [-22, 128, -26, 1.8], [24, 126, -26, 1.8]);
  for (const s of [-1, 1]) {
    // The horns, each in a collar of iron at its root.
    tube(own, [[s * 15, 88, -4, 9.4], [s * 25, 97, -5, 10.2], [s * 39, 110, -4, 9.9], [s * 51, 130, -1, 9.0], [s * 56.5, 154, 3, 7.8], [s * 53, 178, 7, 6.2], [s * 44, 198, 11, 4.4], [s * 34.5, 213, 14, 2.5], [s * 31.5, 226, 15, 0.12]], horn, HORN, { sides: 40, many: 48, rings: 0.36, ridge: 0.045, luck: 0.25 });
    for (const [t, r] of [[0, 11.2], [0.62, 11.4]]) tube(own, [[s * (27 + t * 9), 98.4 + t * 9.4, -5, r], [s * (28.6 + t * 9), 100 + t * 9.6, -5, r + 0.5], [s * (30.6 + t * 9), 101.8 + t * 9.8, -5, r - 0.3]], iron, t ? BRONZE : IRON, { sides: 32, many: 4, luck: 0.8 });
    for (const [x, z, y, name] of [[47, 12, 47, "arm"], [70, 8, 33, "elbow"]]) extra.push(...castOf(name, 0, { x: s * x, y, z, turn: Math.PI }));
    banner(own, s * 40, 50, 24.5, 0, 6, 27, 0.2 + s * 0.1); for (const y of [74, 104]) chain([X + s * 30, y, Z + 10], [X + s * 88, y + 14, Z + 30], 11, 2.4);
    // Beside the steps, in rows, the horns of all who ever took the throne: they were sawn off with the oath.
    for (let n = 0; n < 4; n += 1) sawn(own, s * (15.6 + n * 1.2), 36 + n * 5.6, 5.4 + 1.8 * hash(n, s + 3, 441), s, n);
    basket(own, s * 14.6, 9.6, 33.5, 1.7, false); loft(own, [[-1, eight(s * 14.6, 33.5, 1.6, 1.6, 0.4)], [8, eight(s * 14.6, 33.5, 1.0, 1.0, 0.4)]], iron, IRON, { luck: 0.7 }); lights.push({ x: X + s * 14.6, y: 12, z: Z + 35, tint: "#ff8436", power: 480, reach: 40, pool: 16, bright: 0.1 });
  }
  // Inside: a hall of pillars back to the fire they never let go out; along its floor the iron comes, and down the steps in falls.
  const foot = GATE.foot, zi = 6, L = 74, w = 10.5, h = 47; own.quad([[-w - 1, foot + 40, zi], [w + 1, foot + 40, zi], [w + 1, foot + 40, zi - L], [-w - 1, foot + 40, zi - L]], stone, DARK, { luck: 1.3, both: true, on: [[0, 0], [2 * w, 0], [2 * w, L], [0, L]] });
  // Its walls: columns again, half sunk in, dark and sharp to the touch; nothing burns in them but here and there.
  for (const s of [-1, 1]) for (let n = 0, z = zi; z > zi - L; n += 1) { const luck = hash(n, s + 2, 445), r = 0.86 + 0.22 * hash(n, s + 2, 446), out = 0.5 * hash(n, s + 2, 447), line = [[w + 1.2, 0], [w + r * 0.866 - out, 0], [w - out, 0.5 * r], [w - out, 1.5 * r], [w + r * 0.866 - out, 2 * r], [w + 1.2, 2 * r]]; for (let k = 1; k < line.length; k += 1) { const [[x0, d0], [x1, d1]] = [line[k - 1], line[k]]; own.quad([[s * x0, foot - 0.2, z - d0], [s * x1, foot - 0.2, z - d1], [s * x1, foot + 40.2, z - d1], [s * x0, foot + 40.2, z - d0]], stone, SLATE, { luck, both: true, on: [[-1, 0], [1, 0], [1, 40.4], [-1, 40.4]] }); } z -= 2 * r; } for (const s of [-1, 1]) { own.quad([[s * 2.4, foot, 30], [s * 12.4, foot, 30], [s * 12.4, foot, zi - L], [s * 2.4, foot, zi - L]], paving, STONE, { luck: 0.3, both: true, on: [[s * 6, 30], [s * 16, 30], [s * 16, zi - L], [s * 6, zi - L]] }); for (let n = 0; n < 7; n += 1) { const z = zi - 6 - n * 9.6; organ(own, { r: 0.52, x: s * 6.8, z, y0: foot - 0.1, reach: [2.2, 2.2], height: (px, pz) => { const e = Math.hypot(px, pz) / 1.75; return e < 1 ? (e < 0.72 ? 34 : 2.4 + 2.2 * hash(Math.round(px * 7), n * 3 + s, 443)) : 0; }, seed: 230 + n * 2 + s, slits: 0.25, rough: 0.6 }); for (const y of [13, 25]) band(own, s * 6.8, z, 1.12, 1.12, y, 1.1, false, 0.8, 0.4); } }
  // At its end the iron breaks out of the rock over columns that were broken off for it, falls in ragged streams into a basin of columns, and leaves it through the jaws of the beast.
  const E0 = zi - L, sill = foot + 25; own.quad([[-14, 0, E0], [14, 0, E0], [14, 56, E0], [-14, 56, E0]], stone, DARK, { luck: 0.2, both: true });
  organ(own, { r: 1.0, x: 0, z: E0 + 1.2, y0: foot - 0.1, reach: [11.5, 1.6], height: (x, z) => (Math.abs(x) < 3.4 ? 25 - 0.5 * Math.abs(x) - 1.1 * z : 50), seed: 251, slits: 0.3, pieces: 9, rough: 1.1 }); organ(own, { r: 1.0, x: 0, z: E0 + 1.2, y0: sill + 5.5, reach: [3.6, 1.6], height: () => 19, seed: 252, slits: 0.3, pieces: 9, rough: 1.1 });
  for (const [x, w, y0, z0, n] of [[-0.3, 1.9, 0.2, 0, 1], [-2.5, 0.62, -0.8, 0.1, 2], [2.35, 0.85, -0.5, 0.05, 3], [1.35, 0.4, 0, 0.45, 4], [-1.6, 0.35, 0, 0.5, 5]]) own.sheet((u, v) => { const a = (u - 0.5) * 2, drop = v * (20.2 + y0), wide = w * (1 + 0.35 * v) * (1 + 0.16 * Math.sin(drop * 0.55 + n * 2.1) + 0.09 * Math.sin(drop * 1.7 + n)); return [x * (1 + 0.12 * v) + 0.22 * Math.sin(drop * 0.23 + n * 1.7) * v - a * wide, sill + y0 - drop + (0.3 + 0.25 * Math.sin(a * 2.3 + n)) * (1 - v) ** 8, E0 + 2.1 + z0 + 2.2 * Math.min(1, v * 6) ** 0.6 + 1.6 * v ** 0.6 + 0.35 * w * Math.sqrt(Math.max(0, 1 - a * a))]; }, 8, 26, fire, FIRE, { luck: 0.1, both: true, skin: (u, v) => [(u - 0.5) * 2 * w + n * 40, v * 21 + n * 7] });
  const bowl = (x, z) => Math.hypot(x / 6.3, z / 8.4); organ(own, { r: 0.95, z: E0 + 11, y0: foot - 0.1, reach: [7, 9], height: (x, z) => { const e = bowl(x, z); return e > 1 || (Math.abs(x) < 2.9 && z > 5) ? 0 : e < 0.66 ? 3.6 : 7.4 - 3.4 * (e - 0.66) / 0.34 + 1.6 * (z < -2 ? 1 : 0) + 1.4 * hash(Math.round(x * 5), Math.round(z * 5), 444); }, seed: 253, slits: 0.35, pieces: 7, rough: 1.2 });
  own.sheet((u, v) => { const a = (u - 0.5) * 2; return [-a * 2.6, foot + 5.6 - 6 * v, E0 + 16.6 + 1.5 * v ** 0.5 + 0.5 * Math.sqrt(1 - a * a)]; }, 12, 14, fire, FIRE, { luck: 0.1, both: true, skin: (u, v) => [(u - 0.5) * 3.4 + 40, v * 6 + 7] });
  own.sheet((u, v) => [(0.5 - u) * 9.6, foot + 5.4 + 0.12 * Math.sin(u * 9 + v * 13), E0 + 3 + v * 14], 12, 16, fire, FIRE, { luck: 0.2, both: true, skin: (u, v) => [(u - 0.5) * 9.6, -v * 14] });
  extra.push(castOf("beast", 1, { y: foot, z: E0 + 20.2, s: 1.28, turn: Math.PI })[0]);
  for (const s of [-1, 1]) { tube(own, [[s * 3.3, foot + 5.6, E0 + 17.6, 1.05], [s * 4.7, foot + 8.2, E0 + 18.2, 1.12], [s * 5.6, foot + 12, E0 + 19.4, 0.98], [s * 5.2, foot + 16, E0 + 20.8, 0.70], [s * 3.9, foot + 19.4, E0 + 21.8, 0.36], [s * 3.0, foot + 21.4, E0 + 22.1, 0.03]], horn, HORN, { sides: 14, many: 7, rings: 0.4, ridge: 0.05, luck: 0.25 }); band(own, s * 4.0, E0 + 17.9, 1.15, 1.15, foot + 6.1, 1.0, false, 0.8, 0.4); }
  smokes.push(...[[-2.6, 6, 8], [2.4, 6, 9], [0, 7, 6.5], [-1.2, 22, 5], [1.4, 23, 5]].map(([x, y, z]) => [x, foot + y, E0 + z, -2.1])); lights.push({ x: X, y: foot + 9, z: Z + E0 + 12, tint: "#ff7a2c", power: 1500, reach: 46, pool: 12, bright: 0.10 });
  const S = 34, E = 52, falls = (z) => (z < S ? foot - 0.35 : foot - 0.35 - (foot + 0.2) * Math.min(1, (z - S) / (E - S)) ** 1.0), wide = (z) => mix(2.3, 1.0, Math.min(1, Math.max(0, (z - S) / (E - S)))); own.sheet((u, v) => { const z = mix(zi - L + 1, E + 1, v), t = (z - S) / (E - S), drop = z > S && z < E ? 0.35 * Math.sin(t * TURN * 5) : 0; return [(0.5 - u) * 2 * wide(z), falls(z) + drop * 0.5, z]; }, 6, 90, fire, FIRE, { luck: 0.2, both: true, skin: (u, v) => [(u - 0.5) * 4, -v * 130] });
  for (const s of [-1, 1]) { for (let n = 0; n < 20; n += 1) { const z = S + n * 0.9 - 3; own.box(s * 7.9, z + 0.45, 5.0 - 0.0 * n, 0.47, -0.5, foot - n * 0.25, paving, STONE, { luck: 0.35 }); } for (let n = 0; n < 24; n += 1) { const z = 28 + n; own.box(s * (wide(z) + 0.45), z + 0.5, 0.45, 0.5, -0.5, falls(z + 0.5) + 0.75, stone, DARK, { luck: hash(n, s, 442) }); } }
  const nets = [own.done(), ...castOf("helm", 0).map((net) => jambs(net))]; for (const net of nets) net.translate(X, 0, Z); for (const net of extra.splice(0)) nets.push(net.translate(X, 0, Z)); const flames = takeFlames(); for (const one of [...smokes, ...flames]) { one[0] += X; one[2] += Z; }
  lights.push({ x: X, y: 16, z: Z + 42, tint: "#ff7a2c", power: 5200, reach: 110, pool: 40, bright: 0.10 }); return { shapes: [joined(nets)], smokes, lights, flames };
};
const extra = [];
/** A bridge from ledge to ledge, hung from two chains. */
const bridge = (b, z, level) => {
  const l = ledgeAt(z, -1, level), r = ledgeAt(z, 1, level), y = LEDGES[level][0], x0 = l.front + 1.5, x1 = r.front - 1.5, n = Math.round((x1 - x0) / 1.7), at = (t) => y - 5.5 * 4 * t * (1 - t) * (0.5 + 0.2 * level); for (let k = 0; k < n; k += 1) { const t = (k + 0.5) / n, x = mix(x0, x1, t), h = at(t); b.box(x, z, (x1 - x0) / n / 2 - 0.06, 2.0, h - 0.18, h, iron, IRON, { luck: 0.7 }); if (k % 3 === 1) for (const s of [-1, 1]) b.bar([x, h, z + s * 2.05], [x, y + 9 - (y + 9 - at(0.5) - 2.2) * 4 * t * (1 - t), z + s * 2.05], 0.055, iron, IRON, { sides: 5 }); }
  for (const s of [-1, 1]) { chain([x0 - 1, y + 9, z + s * 2.05], [x1 + 1, y + 9, z + s * 2.05], y + 9 - at(0.5) - 2.2, 1.15); for (const [x, e] of [[x0 - 0.6, 1], [x1 + 0.6, -1]]) { loft(b, [[y - 3, eight(x, z + s * 2.7, 1.1, 0.9)], [y + 8.4, eight(x, z + s * 2.7, 0.8, 0.65)]], stone, DARK, { luck: 0.4 }); band(b, x, z + s * 2.7, 0.85, 0.7, y + 7.4, 1.2, false, 0.6); thorn(b, [x, y + 8.4, z + s * 2.7], e * Math.PI / 2, 5, 0.42, false, { out: 0.4, curl: 0.5 }); } }
  for (const t of [0.3, 0.7]) banner(b, mix(x0, x1, t), at(t) - 0.2, z + 2.1, Math.PI, 2.6, 11, t); return b;
};
/** The street with its poured iron, the ring where they fight, and the landing. */
const ways = (b, lights, floor) => {
  const line = (z, x) => { const a = along(z); return [axis(z) + x * Math.cos(a), z + x * Math.sin(a)]; }, strip = (z0, z1, x0, x1, y, kind, hex, luck, pace = 3) => { for (let z = z0; z < z1 - 0.01; z += pace) { const e = Math.min(z1, z + pace), c = [line(e, x0), line(e, x1), line(z, x1), line(z, x0)]; b.quad(c.map(([X, Z]) => [X, y, Z]), kind, hex, { luck, on: [[x0, e], [x1, e], [x1, z], [x0, z]] }); } };
  const wide = STREET + 2.2; for (const s of [-1, 1]) strip(-122, 128, s > 0 ? 1.55 : -wide, s > 0 ? wide : -1.55, 0.02, paving, STONE, 0.4); strip(128, RING.z - RING.r, -wide, wide, 0.02, paving, STONE, 0.4); strip(-122, HOLD + 42, -wide - 8, wide + 8, 0.02, paving, STONE, 0.5); strip(RING.z + RING.r - 1, LANDING.z - LANDING.r + 2, -wide + 1, wide - 1, 0.02, paving, STONE, 0.45);
  // (The channel: iron as it comes from the forge under the gate, between two kerbs, with gratings to walk over.)
  strip(-112, 120, -0.95, 0.95, -0.28, fire, FIRE, 0.2); for (const s of [-1, 1]) for (let z = -111; z < 121; z += 1.8) { const [x, zz] = line(z + 0.9, s * 1.28); b.box(x, zz, 0.33, 0.87, -0.5, 0.20 + 0.03 * hash(Math.round(z * 5), s, 371), stone, DARK, { turn: along(z), luck: hash(Math.round(z * 5), s, 372) }); }
  for (let z = -108; z < 118; z += 18) for (let k = -4; k <= 4; k += 1) { const [x, zz] = line(z + k * 0.42, 0), a = along(z); b.bar([x - 1.75 * Math.cos(a), 0.2, zz - 1.75 * Math.sin(a)], [x + 1.75 * Math.cos(a), 0.2, zz + 1.75 * Math.sin(a)], 0.085, iron, IRON, { sides: 6 }); }
  // The ring: a round pit with steps, four pairs of horns over it.
  const cx = axis(RING.z), cz = RING.z, R = RING.r; b.band(circle(cx, cz, R + 5.4, 96), circle(cx, cz, R, 96), 0.03, paving, STONE, { luck: 0.7 }); for (let n = 0; n < 6; n += 1) { const r = R - n * 0.8, y = -n * 0.4; b.walls(circle(cx, cz, r, 96), y - 0.4, y + (n ? 0 : 0.02), stone, DARK, { inside: true, luck: 0.3 }); b.band(circle(cx, cz, r, 96), circle(cx, cz, r - 0.8, 96), y - 0.4, paving, STONE, { luck: 0.8 }); } if (!floor) b.flat(circle(cx, cz, R - 4.7, 64), -2.4, HOLD_KIND.ground, HUES.sand);
  for (let n = 0; n < 8; n += 1) { const a = ((n + 0.5) / 8) * TURN, put = (r, y, t) => [cx + Math.sin(a) * r, y, cz - Math.cos(a) * r, t]; tube(b, [put(R + 1.2, -0.3, 0.95), put(R + 2.6, 4, 0.9), put(R + 2.4, 8.4, 0.7), put(R + 0.2, 12.4, 0.42), put(R - 3, 14.8, 0.05)], horn, HORN, { sides: 16, many: 8, rings: 0.62, luck: 0.35 }); band(b, cx + Math.sin(a) * (R + 1.3), cz - Math.cos(a) * (R + 1.3), 1.0, 1.0, 0.1, 1.4, false, 0.8); const c = ((n + 1.5) / 8) * TURN, q = (r, y) => [cx + Math.sin(c) * r, y, cz - Math.cos(c) * r]; if (n !== 7 && n !== 3) chain(put(R + 2.6, 4.2).slice(0, 3), q(R + 2.6, 4.2), 1.6, 0.42); }
  for (const [n, t] of [[0.5, 0], [3.5, 1], [5.5, 2]]) { const a = ((n + 0.5) / 8) * TURN; rack(b, cx + Math.sin(a) * (R + 3.4), cz - Math.cos(a) * (R + 3.4), a, 20 + t); } gong(b, cx - R - 4, cz - 6, 1.2);
  // The landing.
  const lx = axis(LANDING.z), lz = LANDING.z; b.lathe(lx, lz, [[0.02, LANDING.r + 3], [0.6, LANDING.r]], stone, DARK, { sides: 72 }).flat(circle(lx, lz, LANDING.r + 0.05, 72), 0.6, paving, STONE, { luck: 0.9 }); for (const r of [LANDING.r - 2, 12]) b.band(circle(lx, lz, r + 0.35, 72), circle(lx, lz, r - 0.35, 72), 0.63, iron, IRON, { luck: 0.3 });
  // (Beside the road from there to the ring stand columns that nobody cut, each with the oaths of those who set out from here.)
  for (let n = 0; n < 4; n += 1) for (const s of [-1, 1]) { const z = 190 + n * 27, [x, zz] = line(z, s * 15.5), tall = 9.5 + 5 * hash(n, s, 431); organ(b, { r: 0.95, x, z: zz, reach: [4, 4], height: (px, pz) => { const e = Math.hypot(px + 0.6 * s, pz) / 3.1; return e < 1 ? tall * (1 - 0.72 * e ** 1.2) : 0; }, seed: 300 + n * 2 + s, slits: 0, rough: 0.8 }); oaths(b, x, 3.4, zz + 3.0, 1.15, 1.9, 0.27 + 0.02 * n, Math.PI); }
  streetLife(b, line, along, chain);
  void lights; return b;
};
/** Walls along the edge of every ledge where a hold stands, with a tooth at every few steps, and a paved yard behind. */
const edges = (b) => {
  for (const side of [-1, 1]) LEDGES.forEach((_, level) => { let last = null; for (let z = -140; z <= 236; z += 3) { const at = ledgeAt(z, side, level), on = at.deep > 9.5; if (!on) { last = null; continue; } const x = at.front + side * 0.7, y = at.y; if (last) { const from = [last.x, last.z], to = [x, z], c = [[from[0] - side * 0.55, from[1]], [to[0] - side * 0.55, to[1]], [to[0] + side * 0.35, to[1]], [from[0] + side * 0.35, from[1]]], line = side > 0 ? [...c].reverse() : c; loft(b, [[y - 4.2, line.map(([X, Z]) => [X, Z])], [y + 1.15, line]], stone, DARK, { luck: hash(Math.round(z), level, 381) }); b.flat(line, y + 1.15, stone, DARK, { luck: 0.4 }); const m = (z + last.z) / 2, mx = (x + last.x) / 2; if (hash(Math.round(z), level, 382) > 0.12) loft(b, [[y + 1.1, eight(mx, m, 0.42, 0.95)], [y + 1.9, eight(mx, m, 0.38, 0.85)], [y + 3.0, eight(mx - side * 0.25, m, 0.06, 0.1)]], iron, IRON, { luck: 0.3 }); b.quad(side > 0 ? [[last.x, y + 0.05, last.z], [at.back, y + 0.05, last.z], [at.back, y + 0.05, z], [x, y + 0.05, z]].reverse() : [[at.back, y + 0.05, last.z], [last.x, y + 0.05, last.z], [x, y + 0.05, z], [at.back, y + 0.05, z]].reverse(), paving, STONE, { luck: 0.5, both: true, on: [[last.x + 40, last.z], [at.back + 40, last.z], [at.back + 40, z], [x + 40, z]] }); } last = { x, z }; } }); return b;
};
/** All that stands there once: { shapes, smokes, lights }. `floor`: the ring has one of its own (guests.js). */
export const cityParts = ({ floor = false } = {}) => {
  CHAINS.length = 0; takeFlames(); extra.length = 0; const hold = greatHold(), b = builder(), lights = [...hold.lights]; ways(b, lights, floor); edges(b); for (const { z, level } of BRIDGES) bridge(b, z, level); for (const [z, y, s] of [[-96, 15.5, 1], [-36, 17, -1], [28, 16, 1], [84, 16.5, -1]]) { const w = STREET + 1.4, x = axis(z); chain([x - w, y, z], [x + w, y + 0.6 * s, z + 1.5 * s], 2.4, 0.5); banner(b, x, y - 2.6, z + 0.75 * s, 0, 3.0, 8.4, 0.3 + s * 0.2); } return { shapes: [...hold.shapes, b.done()], smokes: hold.smokes, lights, flames: hold.flames, sparks: [[axis(HOLD), 5, HOLD + 24, 0], [axis(HOLD), 3, HOLD + 30, 0], [axis(HOLD), 1, HOLD + 38, 0], ...[48, -70].map((z) => [axis(z) + 0.3, 2, z, 0])] };
};
export { half };
/** Broken rock, three kinds, about a metre across. */
export const boulders = () => [0, 1, 2].map((kind) => { const b = builder(), n = 9; b.sheet((u, v) => { const a = -u * TURN, e = (v - 0.5) * Math.PI, d = [Math.cos(e) * Math.cos(a), Math.sin(e), Math.cos(e) * Math.sin(a)]; let r = 9; for (let k = 0; k < n; k += 1) { const w = unit([hash(k, kind, 401) - 0.5, (hash(k, kind, 402) - 0.5) * (k < 2 ? 3 : 1), hash(k, kind, 403) - 0.5]), c = d[0] * w[0] + d[1] * w[1] + d[2] * w[2]; if (c > 0.05) r = Math.min(r, (0.36 + 0.22 * hash(k, kind, 404)) / c); } r = Math.min(r, 0.72); return d.map((q) => q * r); }, 18, 12, HOLD_KIND.rock, HUES.rock, { luck: 0 }); return { shapes: [b.done()] }; });
