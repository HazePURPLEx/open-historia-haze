/*! Open Historia — a tide city of the Liss: what stands where, and how high the land lies © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A trial: nothing in the game opens this yet. Pure, metres, x east and z south. The terraces, the bridges, the paths and the square all lie at 0, the sea
// stands at SEA and the sand of the shallows some metres under it. The island in the middle rises to a hill behind the square and falls to a beach.
import { hash, mix, step } from "../../ground/land.js";

export const SEA = -3, SQUARE = 34, BRIDGE = 2.6, PATH = 2.3, EDGE = 330;
// Whose feet are lower than BELOW is down on the beach, not up on the bridges; where the sand lies lower than HEADROOM he can walk under them.
export const BELOW = -1.2, HEADROOM = -2.5;
const TURN = Math.PI * 2;
/** Smooth noise from 0 to 1. */
export const soft = (x, z, seed) => { const i = Math.floor(x), j = Math.floor(z), f = x - i, g = z - j, a = f * f * (3 - 2 * f), b = g * g * (3 - 2 * g); return mix(mix(hash(i, j, seed), hash(i + 1, j, seed), a), mix(hash(i, j + 1, seed), hash(i + 1, j + 1, seed), a), b); };
const at = (r, a) => ({ x: Math.sin(a) * r, z: -Math.cos(a) * r });

// The nearer ring of terraces, one of each kind of place, and the farther one: `turn` is measured from the north, to the right. The ship stands on "port".
const NEAR = ["tower", "homes", "garden", "homes", "market", "tower", "garden", "homes"], FAR = ["homes", "tower", "homes", "port", "tower", "homes", "homes", "tower", "homes", "tower", "homes", "homes"];
const near = NEAR.map((what, n) => ({ what, ...at(148 + 9 * (hash(n, 1, 61) - 0.5), (n / 8 + 0.03) * TURN), r: what === "homes" ? 25 : 22, luck: hash(n, 2, 61) }));
const far = FAR.map((what, n) => ({ what, ...at(246 + 26 * (hash(n, 3, 61) - 0.5), ((n + 0.15 + 0.3 * hash(n, 4, 61)) / 12) * TURN), r: what === "port" ? 25 : 18 + 5 * hash(n, 5, 61), luck: hash(n, 6, 61) }));
export const DECKS = Object.freeze([...near, ...far].map((one, id) => Object.freeze({ ...one, id, turn: Math.atan2(-one.x, one.z) })));
const away = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), nearest = (one, rows) => rows.reduce((best, other) => (away(one, other) < away(one, best) ? other : best)), MIDDLE = { x: 0, z: 0, r: SQUARE, id: -1 };
// From edge to edge; those to the island begin at the square, as a path.
const between = (a, b) => { const l = away(a, b), x = (b.x - a.x) / l, z = (b.z - a.z) / l; return { from: a.id, to: b.id, ax: a.x + x * (a.r - 1), az: a.z + z * (a.r - 1), bx: b.x - x * (b.r - 1), bz: b.z - z * (b.r - 1) }; };
const ring = DECKS.slice(0, NEAR.length), outer = DECKS.slice(NEAR.length);
const LAND = 80; // (How far from the middle the island is level.)
const whole = [...ring.filter((_, n) => n % 2 === 0).map((one) => between(MIDDLE, one)), ...ring.map((one, n) => between(one, ring[(n + 1) % ring.length])), ...outer.map((one) => between(nearest(one, ring), one))];
export const PATHS = Object.freeze(whole.filter((one) => one.from < 0).map((one) => { const l = Math.hypot(one.ax, one.az); return { ...one, bx: (one.ax / l) * LAND, bz: (one.az / l) * LAND }; }));
export const BRIDGES = Object.freeze(whole.map((one) => { if (one.from >= 0) return one; const l = Math.hypot(one.ax, one.az); return { ...one, ax: (one.ax / l) * (LAND - 1), az: (one.az / l) * (LAND - 1) }; }));
const strip = (one, half) => { const dx = one.bx - one.ax, dz = one.bz - one.az, l = Math.hypot(dx, dz), ux = dx / l, uz = dz / l; return (x, z) => { const px = x - one.ax, pz = z - one.az, t = px * ux + pz * uz, s = Math.abs(pz * ux - px * uz); return Math.max(-t, t - l, s - half); }; };
const bridges = BRIDGES.map((one) => strip(one, BRIDGE)), terraces = DECKS.map((one) => (x, z) => Math.hypot(x - one.x, z - one.z) - one.r), levels = [...bridges, ...terraces], paved = [(x, z) => Math.hypot(x, z) - SQUARE, ...PATHS.map((one) => strip(one, PATH))];
const least = (rows) => (x, z) => { let best = 1e9; for (const one of rows) { const d = one(x, z); if (d < best) best = d; } return best; };
/** How far a place lies outside what stands on stilts, and outside what is paved on the island (under 0: on it). */
export const besideDecks = least(levels), besidePaving = least(paved); const besideTerraces = least(terraces);

// Small islands further out: [x, z, how wide, how high].
export const ISLETS = Object.freeze(Array.from({ length: 15 }, (_, n) => { const p = at(390 + 1150 * hash(n, 1, 62) ** 1.2, (n + 0.7 * hash(n, 2, 62)) * 2.39996); return Object.freeze([p.x, p.z, 40 + 95 * hash(n, 3, 62), 5 + 34 * hash(n, 4, 62) ** 2]); }));
/** How high the land or the sea's floor lies there. */
export const bed = (x, z) => {
  const d = Math.hypot(x, z), slow = soft(x / 74, z / 74, 1), mid = soft(x / 23, z / 23, 2), fine = soft(x / 7, z / 7, 3), e = d + (slow - 0.5) * 30 + (mid - 0.5) * 9;
  const floor = -6.4 - 1.5 * (soft(x / 48, z / 48, 4) - 0.5) - 0.7 * (mid - 0.5) - 6.5 * step(0.56, 0.74, soft(x / 190, z / 190, 5)) * step(170, 330, d) - 5 * step(420, 1500, d) + 1.5 * step(0.62, 0.8, soft(x / 60 + 9, z / 60, 6));
  let high = floor;
  if (e < 170) {
    const shore = e < 104 ? mix(0, -2.7, step(84, 104, e)) : mix(-2.7, floor, step(104, 158, e)), rise = 21 * Math.exp(-(((x + 6) / 40) ** 2 + ((z + 61) / 19) ** 2)) * (0.62 + 0.75 * mid) + 1.7 * step(0.4, 0.8, slow) * mid + 0.22 * (fine - 0.5);
    high = Math.max(floor, shore + Math.max(0, rise) * step(98, 72, e)); const off = besidePaving(x, z); if (off < 9) high = off <= 0.4 ? -0.14 : mix(-0.03, high, step(0.4, 9, off));
  } else for (const [ix, iz, wide, up] of ISLETS) { const l = (Math.hypot(x - ix, z - iz) + (slow - 0.5) * 34 + (mid - 0.5) * 12) / wide; if (l < 1.9) high = Math.max(high, mix(SEA + 1 + up * step(0.85, 0.1, l) * (0.55 + 0.9 * mid), floor, step(0.72, 1.9, l))); }
  return high;
};
/** How high he stands there. */
export const groundOf = (x, z, y = 0) => { if (besidePaving(x, z) <= 0) return 0; if (besideDecks(x, z) > 0) return bed(x, z); if (y >= BELOW || besideTerraces(x, z) <= 0) return 0; const low = bed(x, z); return low < HEADROOM ? low : 0; };

const spread = (many, seed, reach, test) => { const out = []; for (let n = 0; n < many; n += 1) { const a = hash(n, 1, seed) * TURN, r = Math.sqrt(hash(n, 2, seed)) * reach, x = Math.cos(a) * r, z = Math.sin(a) * r, y = bed(x, z); if (test(x, z, y, n)) out.push({ x, z, y, luck: hash(n, 3, seed), id: n }); } return out; };
/** What grows: palms with long ribbons, sea fans on the beach's edge, low plants, grass, and corals under water. */
export const growing = () => {
  const taken = [], room = (x, z, r) => { for (const one of taken) if (Math.hypot(one.x - x, one.z - z) < r) return false; taken.push({ x, z }); return true; }, inland = (x, z, far_) => besidePaving(x, z) > far_ && besideDecks(x, z) > far_;
  const palms = spread(1500, 71, 108, (x, z, y) => y > SEA + 1.5 && inland(x, z, 2.2) && soft(x / 26, z / 26, 7) > 0.42 && room(x, z, 4.6)), fans = spread(700, 72, 112, (x, z, y) => y > SEA + 0.6 && y < 9 && inland(x, z, 2.4) && soft(x / 20, z / 20, 8) > 0.55 && room(x, z, 3.6));
  return {
    palms, fans, low: spread(3400, 73, 108, (x, z, y) => y > SEA + 1.1 && inland(x, z, 0.8) && soft(x / 12, z / 12, 9) > 0.5), grass: spread(26000, 74, 100, (x, z, y) => y > SEA + 1.7 && inland(x, z, 0.35) && soft(x / 15, z / 15, 10) > 0.36),
    corals: spread(5200, 75, 300, (x, z, y) => y < SEA - 1.4 && y > SEA - 6 && soft(x / 24, z / 24, 11) > 0.6),
    wild: ISLETS.flatMap(([ix, iz, wide], k) => Array.from({ length: 46 }, (_, n) => { const a = hash(n, k, 76) * TURN, r = Math.sqrt(hash(n, k, 77)) * wide * 0.8, x = ix + Math.cos(a) * r, z = iz + Math.sin(a) * r; return { x, z, y: bed(x, z), luck: hash(n, k, 78), id: 9000 + k * 50 + n }; }).filter((one) => one.y > SEA + 1.2)),
  };
};
/** The towers further out, which he sees and can't reach: { x, z, kind, turn, tall }. */
export const skyline = () => Array.from({ length: 15 }, (_, k) => { const c = at(430 + 900 * hash(k, 1, 63), (k + 0.5 * hash(k, 2, 63)) * 2.1), many = 3 + Math.floor(6 * hash(k, 3, 63)); return Array.from({ length: many }, (_n, n) => { const p = at(8 + 62 * Math.sqrt((n + 0.5) / many) * (1 + many / 14), n * 2.39996 + k); return { x: c.x + p.x, z: c.z + p.z, kind: Math.floor(hash(n, k, 64) * 3), turn: hash(n, k, 65) * TURN, tall: 0.75 + 0.75 * hash(n, k, 66) * (1 - n / many / 2) }; }); }).flat();
