/*! Open Historia — what is written down of a town's streets for those who dress them © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Beside the picture (make.js): the walls that look out on something, for fronts.js; where lamps and boxes stand, for furniture.js; the roads cars drive on, for traffic.js. Rows of numbers, in the piece's metres.
import { hash } from "../ground/land.js";
import { onDeck } from "./bridges.js";
import { customsAt } from "./customs.js";
import { frontsIn, MADE } from "./houses.js";
import { crossings, filled, isDriven, ROADS } from "./pieces.js";

/** Numbers to a wall: its two ends, the foot of its house, how high it goes, the house's own number, the front's, its colour, 1 if there is a door in it, how far along its front it begins, and how long that is. */
export const ROW = 14;
export const frontsOf = (piece, wide) => {
  const n = 1024, k = n / wide, built = filled(piece.houses.filter(({ low, high }) => low < 3 && high > 4).map(({ rings }) => [rings[0]]), n, wide), out = [], shut = (x, z) => { const i = Math.floor(x * k), j = Math.floor(z * k); return i < 0 || j < 0 || i >= n || j >= n || built[j * n + i] > 0; };
  return {
    take(one, its, foot) {
      const eaves = its.eaves ?? one.high; if (its.kind !== MADE.wall || its.modern || its.slim || one.low > 0 || eaves < 5.2) return; const first = out.length; let best = -1, most = 5;
      frontsIn(one.rings[0], (a, b, long, dx, dz, number, begin, whole, front) => { if (whole < 2.6) return; let free = 0; for (const t of [0.2, 0.5, 0.8]) if (!shut(a[0] + dx * long * t + dz * 2.2, a[1] + dz * long * t - dx * 2.2)) free += 1; if (free < 2) return; if (long > most && whole === long) { most = long; best = out.length; } out.push(...a, ...b, foot, eaves, its.id, front, ...its.colour, 0, begin, whole); });
      if (best >= first) out[best + 11] = 1;
    }, done: () => Float32Array.from(out),
  };
};

export const THINGS = Object.freeze(["lamp", "post", "beacon", "phone", "box"]), STANDS = 5;
/** What stands along the streets of a piece: [which, x, z, how high the ground is, how it is turned] one after the other. `kerb(x, z)`: how far the nearest road is. */
/** From one lamp to the next, on the other side; along a small street twice as far. (The ground knows them by that: ground.js lights a pool under each.) */
export const LAMPS = 12;
export const standingOf = (piece, { i, j, wide, ground, kerb }) => {
  const { british } = customsAt(i, j), n = 1024, k = n / wide, built = filled(piece.houses.filter(({ low }) => low < 4).map(({ rings }) => rings), n, wide), out = [], taken = new Set();
  const put = (what, x, z, turn, room = 5, clear = 0.45) => { if (x < 1 || z < 1 || x >= wide - 1 || z >= wide - 1 || kerb(x, z) < clear) return false; for (const [a, b] of [[0, 0], [0.9, 0], [-0.9, 0], [0, 0.9], [0, -0.9]]) if (built[Math.min(n - 1, Math.floor((z + b) * k)) * n + Math.min(n - 1, Math.floor((x + a) * k))]) return false; const a = Math.round(x / room), b = Math.round(z / room); for (let q = -1; q <= 1; q += 1) for (let r = -1; r <= 1; r += 1) if (taken.has((a + q) * 65536 + b + r)) return false; taken.add(a * 65536 + b); out.push(THINGS.indexOf(what), x, z, ground(x, z), turn); return true; };
  if (british) { const big = piece.roads.filter(({ kind, one, bridge }) => isDriven(kind) && !bridge && ROADS[kind][one ? "one" : "wide"] / 2 > 4.9); for (const [x, z, r] of crossings(piece.roads)) for (const { kind, one, line } of big) { const half = ROADS[kind][one ? "one" : "wide"] / 2; for (let m = 0; m < line.length; m += 2) { if (Math.hypot(line[m] - x, line[m + 1] - z) > 0.6) continue; for (const to of [m - 2, m + 2]) { if (to < 0 || to >= line.length) continue; const dx = line[to] - x, dz = line[to + 1] - z, l = Math.hypot(dx, dz); if (l < r + 7) continue; for (const [side, along] of [[1, r + 0.9], [-1, r + 4.6]]) put("beacon", x + (dx * along - side * dz * (half + 0.7)) / l, z + (dz * along + side * dx * (half + 0.7)) / l, 0, 1.6, 0.3); } } } }
  for (const { kind, one, line, bridge } of piece.roads) {
    if (!isDriven(kind) || bridge || kind === "motorway") continue; const half = ROADS[kind][one ? "one" : "wide"] / 2, big = kind !== "minor"; const gap = big ? LAMPS : LAMPS * 2; let gone = gap, side = 1, number = 0;
    for (let m = 2; m < line.length; m += 2) { const x0 = line[m - 2], z0 = line[m - 1], dx = line[m] - x0, dz = line[m + 1] - z0, long = Math.hypot(dx, dz); if (long < 0.01) continue; const turn = Math.atan2(dz, dx), at = (t, s, off) => [x0 + (dx * t - s * dz * off) / long, z0 + (dz * t + s * dx * off) / long];
      while (gone < long) { const [x, z] = at(gone, side, half + 0.75), luck = hash(Math.round(x), Math.round(z), 71); put(big ? "lamp" : "post", x, z, turn); number += 1; if (british && big && luck < 0.16) { const [px, pz] = at(gone + 9, side, half + 0.85), [qx, qz] = at(gone + 10.4, side, half + 0.85); put("phone", px, pz, turn, 1.2, 0.7); put("phone", qx, qz, turn, 1.2, 0.7); } else if (british && luck > 0.86) { const [px, pz] = at(gone + 7, side, half + 0.9); put("box", px, pz, turn, 3, 0.6); } side = -side; gone += gap; } gone -= long; }
  } return Float32Array.from(out);
};

/** The roads of a piece that cars drive on, cut at its edges: { points: [x, z, y, …] all in one, starts, kinds: [half of its width, one way, big] }. `ground(x, z)`: how high it is. */
export const waysOf = (piece, wide, ground, decks = new Map()) => {
  const points = [], starts = [0], kinds = [], inside = (x, z) => x >= 0 && z >= 0 && x <= wide && z <= wide, cut = (x0, z0, x1, z1) => { let a = 0, b = 1; for (const [p, d] of [[x0, x1 - x0], [z0, z1 - z0]]) { if (Math.abs(d) < 1e-9) continue; const s = -p / d, t = (wide - p) / d; a = Math.max(a, Math.min(s, t)); b = Math.min(b, Math.max(s, t)); } return [a, b]; };
  for (const road of piece.roads) {
    const { kind, one, bridge, line } = road, deck = decks.get(road), high = deck ? (x, z) => Math.max(ground(x, z), onDeck(deck.rows, x, z)) : ground; const walk = kind === "path" && !bridge && !road.steps; if (!walk && (!isDriven(kind) || (bridge && kind === "service"))) continue; const end = () => { if (points.length / 3 - starts[starts.length - 1] > 1) { starts.push(points.length / 3); if (walk) kinds.push(-1.3, 0, 2); else kinds.push(ROADS[kind][one ? "one" : "wide"] / 2, one ? 1 : 0, kind === "minor" ? 0 : 1); } else points.length = starts[starts.length - 1] * 3; }, put = (x, z) => points.push(x, z, high(x, z)); if (inside(line[0], line[1])) put(line[0], line[1]);
    for (let n = 2; n < line.length; n += 2) { const [x0, z0, x1, z1] = [line[n - 2], line[n - 1], line[n], line[n + 1]], [a, b] = cut(x0, z0, x1, z1); if (a >= b) { end(); continue; } if (a > 0) { end(); put(x0 + (x1 - x0) * a, z0 + (z1 - z0) * a); } const parts = Math.ceil((Math.hypot(x1 - x0, z1 - z0) * (b - a)) / 14); for (let m = 1; m <= parts; m += 1) { const t = a + ((b - a) * m) / parts; put(x0 + (x1 - x0) * t, z0 + (z1 - z0) * t); } if (b < 1) end(); } end();
  } return { points: Float32Array.from(points), starts: Uint32Array.from(starts), kinds: Float32Array.from(kinds) };
};
