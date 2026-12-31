/*! Open Historia — how high the ground of a made-up world is © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A world round any star, worked out from its key alone: always the same one, and nothing of it is kept in a save. Its globe is painted from this
// (Game/Space/zoom/madeMaps.js), and the places where he can land are found on it (spots.js), so a shore he lands on is a shore he sees. Pure.
import { sameDice } from "./galaxyShape.js";

const hash = (x, y, z) => { let n = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2246822519)) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) & 0xffffff) / 16777216; };
export const noise = (x, y, z) => { const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), a = x - i, b = y - j, c = z - k, u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b), w = c * c * (3 - 2 * c), m = (p, q, t) => p + (q - p) * t; return m(m(m(hash(i, j, k), hash(i + 1, j, k), u), m(hash(i, j + 1, k), hash(i + 1, j + 1, k), u), v), m(m(hash(i, j, k + 1), hash(i + 1, j, k + 1), u), m(hash(i, j + 1, k + 1), hash(i + 1, j + 1, k + 1), u), v), w); };
export const cloudy = (x, y, z, turns, sharp = false) => { let sum = 0, size = 0.5, all = 0; for (let n = 0; n < turns; n += 1) { const v = noise(x, y, z); sum += size * (sharp ? 1 - Math.abs(v * 2 - 1) : v); all += size; size *= 0.52; const X = x * 1.6 + y * 1.2 + 7.1; y = -x * 1.2 + y * 1.6 + 3.3; x = X; z = z * 2.01 + 1.7; } return sum / all; };
export const seedOf = (text) => { let n = 2166136261; for (let at = 0; at < text.length; at += 1) n = Math.imul(n ^ text.charCodeAt(at), 16777619); return n >>> 0; };
const soft = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
// How high the sea stands, by the water it has (0 to 1): none until there is a little, then the lowest ground first.
export const SEA_DRY = -9900;
export const seaLevel = (water) => (water < 0.12 ? SEA_DRY : -6900 + 5000 * Math.min(1, Math.max(0, (water - 0.12) / 0.8)) ** 0.62);

// `at(x, y, z)`: a point of the ball, y to its north, as { up, metres, ring (how much of `up` a crater is), X, Y, Z, bend, n, fine }: the same object each time, for there are 300,000 of them
// in one picture. `pits`: [x, y, z, how wide]. `paint`: 0 to 1, which of its colours it has.
export const madeGround = ({ key, kind }) => {
  const dice = sameDice(seedOf(key)), paint = dice(), off = [dice() * 90, dice() * 90, dice() * 90], size = 1.3 + dice() * 1.5, hills = 0.25 + dice() * 0.45, patchy = 1.4 + dice() * 3, lower = { green: 2100, sea: 4300 }[kind] || 400;
  const pits = kind === "rock" || kind === "ice" ? Array.from({ length: 20 + Math.floor(dice() * 90) }, () => { const z = dice() * 2 - 1, t = dice() * Math.PI * 2, r = Math.sqrt(1 - z * z); return [r * Math.cos(t), z, r * Math.sin(t), 0.02 + 0.16 * dice() ** 3]; }) : [];
  const out = { up: 0, metres: 0, ring: 0, X: 0, Y: 0, Z: 0, bend: 0, n: 0, fine: 0 };
  const at = (x, y, z) => {
    const X = x * size + off[0], Y = y * size + off[1], Z = z * size + off[2], bend = noise(X * 1.7, Y * 1.7, Z * 1.7) - 0.5;
    let up = (cloudy(X + bend, Y + bend, Z, 6) - 0.5) * 2.3; const ridge = cloudy(X * 2.1 + 9, Y * 2.1, Z * 2.1 + bend, 4, true) - 0.62; up += Math.max(0, ridge) * hills * 5 * soft(-0.1, 0.35, up);
    let ring = 0; for (const [a, b, c, wide] of pits) { const d = Math.hypot(x - a, y - b, z - c) / wide; if (d < 1.35) ring += (d < 0.85 ? -0.5 * (1 - (d / 0.85) ** 3) : 0.3 * (1 - Math.abs(d - 1) / 0.35)) * Math.min(1, wide * 14); }
    out.up = up + ring; out.ring = ring; out.X = X; out.Y = Y; out.Z = Z; out.bend = bend; out.n = cloudy(X * patchy + 31, Y * patchy, Z * patchy, 4); out.fine = noise(x * 60, y * 60, z * 60); out.metres = Math.max(-7900, Math.min(12000, out.up * 5200 - lower + (out.fine - 0.5) * 160)); return out;
  };
  return { paint, pits, at };
};
// Where a world of fire is molten, 0 to 1, by its style (Game/Space/world/worldTypes.js) and the ground there: the map from space is painted from it (Game/Space/zoom/madeMaps.js), and the made worlds have their lakes there (Game/Space/made/onGlobe.js).
export const lines = (g, size, from, to, turns = 4) => soft(from, to, cloudy(g.X * size + g.bend * 2, g.Y * size, g.Z * size + 5, turns, true));
export const MOLTEN = Object.freeze({
  fire: (g) => Math.max(lines(g, 1.8, 0.84, 0.95), soft(-0.55, -0.85, g.up)) * soft(0.45, -0.15, g.up),
  crust: (g) => lines(g, 2.6, 0.9, 0.975, 3) * soft(0.36, 0.62, g.n) * 0.9,
  melted: (g, x) => { const side = soft(0, 0.6, x + g.bend * 0.8 + (g.n - 0.5) * 0.7), sheet = 0.06 + 0.8 * lines(g, 2.4, 0.66, 0.97, 3); return Math.max(side * sheet * soft(0.5, -0.1, g.up), lines(g, 1.8, 0.92, 0.98) * 0.7); },
});
