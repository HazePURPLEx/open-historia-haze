/*! Open Historia — the canyon city of the Hurn: where the rock stands and what is built on it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One walks here from the world's card or one's ship: ../../cities/. Pure, metres, x east and z south, the canyon's floor at 0 and the tableland TOP above it. The canyon runs from the landing in the south to
// the Great Hold, which closes it from wall to wall in the north. Each wall has three ledges, and on them stand the holds of the five houses. The Hurn are 2.5 m tall: a storey is 4.6 m.
import { hash, mix, step } from "../../ground/land.js";

export const TOP = 236, STOREY = 4.6, STREET = 7.5, HOLD = -150, RING = Object.freeze({ z: 150, r: 21 }), LANDING = Object.freeze({ z: 318, r: 30 });
/** The part of the canyon that is built on, and how far it is drawn. */
export const CITY = Object.freeze([-262, 246]), FAR = Object.freeze([-1500, 1100]);
const bump = (z, at, wide) => Math.exp(-(((z - at) / wide) ** 2));
/** Where the middle of the canyon lies, and which way the street goes there (as a turn round from the north). */
export const axis = (z) => 20 * Math.sin((z + 165) / 230) * step(-420, -165, z) + 60 * Math.sin((z + 420) / 210) * step(-420, -700, z) + 70 * step(420, 900, z);
export const along = (z) => Math.atan2(axis(z - 1) - axis(z + 1), 2);
/** Half the width of the floor. */
export const half = (z) => 35 + 23 * bump(z, RING.z, 42) + 40 * step(200, 300, z) + 16 * step(-110, -165, z);
/** The three ledges: how high each lies, and how far back it goes where houses stand on it. */
export const LEDGES = Object.freeze([[31, 17], [75, 18], [121, 15]].map((one) => Object.freeze(one)));
/** The five houses' holds, by who it is, on which side (-1 west, 1 east), from where to where, on which ledges, and the colour of the fire in their cracks (which their roofs have too). */
export const HOLDS = Object.freeze([
  { id: "dhorn", side: -1, z: [-128, 14], on: [0, 1, 2], glow: "#ff9147" }, { id: "ovrane", side: -1, z: [46, 196], on: [0, 1], glow: "#ffd096" },
  { id: "varr", side: 1, z: [-128, -22], on: [0, 1], glow: "#ffbc4e" }, { id: "keld", side: 1, z: [8, 118], on: [0, 1, 2], glow: "#7db9f5" }, { id: "durrow", side: 1, z: [142, 214], on: [0, 1], glow: "#7fd97c" },
].map((one) => Object.freeze(one)));
/** How far a ledge is built on at z, 0 to 1. */
export const built = (z, side, level) => HOLDS.reduce((most, one) => (one.side === side && one.on.includes(level) ? Math.max(most, step(one.z[0] - 9, one.z[0] + 3, z) * step(one.z[1] + 9, one.z[1] - 3, z)) : most), 0);

const soft = (x, y, seed) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, a = f * f * (3 - 2 * f), b = g * g * (3 - 2 * g); return mix(mix(hash(i, j, seed), hash(i + 1, j, seed), a), mix(hash(i, j + 1, seed), hash(i + 1, j + 1, seed), a), b); };
export const cloud = (x, y, seed, turns = 4) => { let sum = 0, size = 0.5, all = 0; for (let n = 0; n < turns; n += 1) { sum += size * soft(x, y, seed + n); all += size; size *= 0.5; x = x * 2.03 + 11.3; y = y * 2.03 + 5.7; } return sum / all; };
/** The beds of the rock, the same on both sides: [from, to, how far it stands out, whether it is hard]. */
export const BEDS = Object.freeze((() => { const all = []; let y = -4, n = 0; while (y < TOP + 6) { const hard = n % 2 === 0, thick = hard ? 5 + 13 * hash(n, 1, 301) : 1.6 + 4.6 * hash(n, 2, 301); all.push(Object.freeze([y, y + thick, hard ? 0.4 + 2.2 * hash(n, 3, 301) : -2.6 - 1.8 * hash(n, 4, 301), hard])); y += thick; n += 1; } return all; })());
const bedAt = (y) => { let n = 0; while (n < BEDS.length - 1 && BEDS[n][1] <= y) n += 1; return n; };
/** How far the great buttresses of a wall stand into the canyon at z (houses go along with them). */
export const bulge = (z, side) => 13 * (cloud(z / 74, side * 3.7, 311, 3) - 0.5) * (1 - 0.65 * step(CITY[0] - 10, -130, z) * step(-60, -130, z));
/** How far up or down the beds lie at z. */
export const dip = (z, side) => 2.6 * (cloud(z / 58, 2.2 * side, 321, 2) - 0.5);
/** The rock's own roughness at z and height w as the beds count it, in metres out: beds that stand out or lie back, broken off in blocks along the joints. */
export const rough = (z, w, side, dressed = 0) => {
  const n = bedAt(w), [y0, y1, out, hard] = BEDS[n], t = (w - y0) / (y1 - y0), bed = hard ? out - 0.9 * t : out * (0.75 + 0.25 * Math.sin(Math.PI * t));
  // (Blocks: each bed is cut across by joints of its own, and here and there a block is gone.)
  const wide = hard ? 5.5 + 9 * hash(n, side + 2, 302) : 14, u = z / wide + 1.4 * cloud(z / 23, w / 31, 322, 2) + n * 0.37, cell = Math.floor(u), f = u - cell, edge = Math.min(f, 1 - f) * wide, block = hard ? 4.6 * (hash(cell, n, 303 + side) - 0.42) - (hash(cell, n, 313 + side) < 0.14 ? 3.6 : 0) - 1.1 * step(1.2, 0.2, edge) : 0;
  return (bed + block + 3.0 * (cloud(z / 27, w / 60, 323 + side, 2) - 0.5) + 1.1 * (cloud(z / 4.4, w / 5.2, 327 + side, 2) - 0.5)) * (1 - dressed) + dressed * 0.8;
};
/** The outline of a wall from the floor to the tableland and away from it: [how far back from the foot, how high, which ledge's face it is under (0 to 2; 3 above them all), whether it lies flat]. */
export const profile = (z, side) => {
  const rows = [[0, 0, 0, 0]], gap = [0, 1, 2].map((n) => built(z, side, n)); let out = 0, y = 0;
  LEDGES.forEach(([high, deep], n) => { const lean = 0.10 + 0.13 * (1 - gap[n]), rise = high - y; out += rise * lean; y = high; rows.push([out, y, n, 0]); out += mix(3.2 + 3.5 * cloud(z / 37, n * 4.1 + side, 331, 2), deep, gap[n]); rows.push([out, y, n, 1]); });
  rows.push([out + (TOP - y) * 0.21, TOP, 3, 0]); return rows;
};
/** The inner end of a ledge at z: [x, y] where the wall behind the houses begins, and how deep the ledge is. */
export const ledgeAt = (z, side, level) => { const row = profile(z, side), [front, y] = row[level * 2 + 1], [back] = row[level * 2 + 2], foot = half(z) - bulge(z, side); return { y, front: axis(z) + side * (foot + front), back: axis(z) + side * (foot + back), deep: back - front }; };

/** The windows cut into the rock under the ledges: { side, row, z, y (where its storey begins), stretch (metres along the wall to one metre of z), luck }. A window is cut whole or not at all: only where the wall is dressed over all its width and runs straight there. `PANE`: half the width of a window with its rim, and how far they stand apart. */
export const PANE = Object.freeze({ half: 2.2, apart: 5.6, high: 6.2 });
/** Their storeys, under each ledge: [where the lowest begins, how many]; each is PANE.high. */
export const STOREYS = Object.freeze([[5.4, 4], [34.5, 6], [78.5, 6]].map((one) => Object.freeze(one)));
export const PANES = Object.freeze([-1, 1].flatMap((side) => STOREYS.flatMap(([from, many], level) => Array.from({ length: many }, (_, n) => [from + n * PANE.high, STOREYS.slice(0, level).reduce((all, one) => all + one[1], n)]).flatMap(([y, row]) => {
  const face = (z) => { const line = profile(z, side), [o0, y0] = line[level * 2], [o1, y1] = line[level * 2 + 1]; return axis(z) + side * (half(z) - bulge(z, side) + mix(o0, o1, (y + 1.6 - y0) / (y1 - y0))); }, out = [];
  for (let z = CITY[0] + 6; z < CITY[1] - 6;) {
    const lean = (face(z + 1) - face(z - 1)) / 2, stretch = Math.hypot(1, lean), w = (PANE.half + 0.4) / stretch, here = face(z), straight = [-1, -0.5, 0.5, 1].every((t) => Math.abs(face(z + t * w) - here - lean * t * w) < 0.2), dressed = [-1, 0, 1].every((t) => built(z + t * w, side, level) > 0.985);
    if (straight && dressed && cloud(z / 26, row * 0.83, 361 + side, 2) > 0.43) out.push(Object.freeze({ side, row, z, y, stretch, luck: hash(Math.round(z), row, 362 + side) })); z += PANE.apart / stretch;
  }
  return out;
}))));

/** Everything that stands on the ledges, shoulder to shoulder: { kind, x, y, z, turn (which way its front looks), s, hex, luck }. Kinds: parts.js `holdHouses`. */
export const WIDTHS = Object.freeze([11, 17, 9, 13, 21, 7.5]);
export const LEDGE_HOUSES = Object.freeze(HOLDS.flatMap((hold, h) => hold.on.flatMap((level) => {
  const out = []; let z = hold.z[0] + 2, n = 0, was = -1; while (z < hold.z[1] - 6) { const seed = h * 40 + level * 13, r = hash(n, seed, 341); let kind = [0, 1, 2, 3, 4, 0, 5, 3, 2, 1][Math.floor(r * 10)]; if (kind === was) kind = (kind + 1 + (n % 3)) % 6; was = kind; const s = 0.9 + 0.22 * hash(n, seed, 342), wide = WIDTHS[kind] * s, mid = z + wide / 2; if (mid + wide / 2 > hold.z[1]) break;
    const { y, front, back, deep } = ledgeAt(mid, hold.side, level), k = deep > 11 ? 0.56 : 0.5; if (deep > 9) out.push(Object.freeze({ kind, x: mix(front, back, k), y, z: mid, turn: (hold.side < 0 ? Math.PI / 2 : -Math.PI / 2) + along(mid) + 0.10 * (hash(n, seed, 343) - 0.5), s, hex: hold.glow, luck: hash(n, seed, 344), hold: hold.id, level })); z += wide + (hash(n, seed, 345) < 0.18 ? 3.5 : 0.2); n += 1; }
  return out;
})));
/** The houses along the street: as above, their fronts on the street. Kinds: parts.js `streetHouses`; `wide` and `deep`: half of what each takes up. */
export const STREET_SIZES = Object.freeze([[7.2, 7.4], [8.6, 7.6], [6.2, 7], [9.4, 7.8]].map((one) => Object.freeze(one)));
export const STREET_HOUSES = Object.freeze([-1, 1].flatMap((side) => { const out = [], order = side < 0 ? [1, 0, 3, 2, 1, 0, 2, 3, 0, 1, 2, 0] : [0, 2, 1, 3, 0, 2, 0, 1, 3, 2, 0, 1]; let z = -112, n = 0; while (z < 104) { const kind = order[n % order.length], [w, d] = STREET_SIZES[kind], mid = z + w; const a = along(mid), dx = side * (STREET + 1.2 + d); out.push(Object.freeze({ kind, x: axis(mid) + dx * Math.cos(a), y: 0, z: mid + dx * Math.sin(a), turn: a + (side < 0 ? Math.PI / 2 : -Math.PI / 2), s: 1, hex: HOLDS.find((one) => one.side === side && mid < one.z[1] + 16)?.glow || HOLDS[0].glow, luck: hash(n, side + 5, 351), side })); z += 2 * w + (n % 3 === 2 ? 4.6 : 1.1); n += 1; } return out; }));
/** Bridges from wall to wall: { z, level }. */
export const BRIDGES = Object.freeze([[-66, 0], [-20, 1], [62, 0], [104, 1]].map(([z, level]) => Object.freeze({ z, level })));
/** Baskets of fire along both sides of the street, and round the ring and the landing: { x, z, turn }. */
export const FIRES = Object.freeze([
  ...Array.from({ length: 22 }, (_, n) => { const z = -118 + Math.floor(n / 2) * 21, s = n % 2 ? 1 : -1, a = along(z); return { x: axis(z) + s * (STREET - 0.7), z, turn: a - (s * Math.PI) / 2 }; }),
  ...Array.from({ length: 10 }, (_, n) => { const a = ((n + 0.5) / 10) * Math.PI * 2; return { x: axis(RING.z) + Math.sin(a) * (RING.r + 7), z: RING.z - Math.cos(a) * (RING.r + 7), turn: a + Math.PI }; }),
  ...Array.from({ length: 8 }, (_, n) => { const a = ((n + 0.5) / 8) * Math.PI * 2; return { x: axis(LANDING.z) + Math.sin(a) * (LANDING.r + 2), z: LANDING.z - Math.cos(a) * (LANDING.r + 2), turn: a + Math.PI }; }),
].map((one) => Object.freeze(one)));
export const EDGE = 420;
/** As far as the ground is level to the south; behind it the wild canyon begins, and for whoever walks there is no ground. */
export const SOUTH = 360;
/** The beast's mouth over a house is its door: how far to each side, how high. The helm's mouth is the gate of the Great Hold: half as wide, how high, how high its foot lies, how far it stands forward. */
export const DOOR = Object.freeze([1.3, 4.1]), GATE = Object.freeze({ w: 12.5, h: 43, foot: 5, z: 27 });
/** Two old stones where the road leaves the landing, and the one tree of the city, in the open between the road and the eastern wall: { x, z, turn, s (metres in one of the model's units), tall }. */
export const STONES = Object.freeze([-1, 1].map((side) => Object.freeze({ x: axis(279) + side * 15, z: 279, turn: side > 0 ? 0.4 : 3.3, s: 8.2, tall: 1 }))), TREE = Object.freeze({ x: axis(257) + 30, z: 257, turn: 2.2, s: 14 });
/** The poured iron down the street: from where to where, how far its kerbs stand from the middle; a grating lies over it at `first` and every so many metres on, `wide` to each side. */
export const IRON = Object.freeze({ from: -113, to: 121, half: 1.45, first: -108, every: 18, wide: 1.7 });
/** The way up into the Great Hold: from `end` on the street up to `top`, and through the hall as far as `back`, before the fire; how far out from the middle the iron runs there, how far out the steps are drawn, and how far out one can stand. */
export const STEPS = Object.freeze({ end: HOLD - 13 + 49, top: HOLD - 13 + 31, back: HOLD - 13 - 36, iron: 2.3, wide: 13.2, side: 12.8 });
/** How high he stands there. */
export const groundOf = (x, z) => {
  if (z > SOUTH) return -20;
  if (z < STEPS.end && Math.abs(x - axis(HOLD)) < STEPS.wide) return GATE.foot * Math.min(1, (STEPS.end - z) / (STEPS.end - STEPS.top)); const r = Math.hypot(x - axis(RING.z), z - RING.z); if (r < RING.r) return -2.4 * step(RING.r, RING.r - 4.2, r);
  const l = Math.hypot(x - axis(LANDING.z), z - LANDING.z); return l < LANDING.r ? 0.6 : l < LANDING.r + 3 ? 0.6 * (1 - (l - LANDING.r) / 3) : 0;
};
