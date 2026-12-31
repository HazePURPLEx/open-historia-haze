/*! Open Historia — made worlds: the jetty of Auralis: scales of honey-coloured shell, scallops standing along both sides with light in them, and at its end a nautilus © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// In place of the plank jetty of kitIsles.js, with the same names, places and measures, so that boats and ways need no change. Metres; the floor is y = 0.
import { ball, by, TURN } from "./kitIsles.js";
import { through } from "./kitCargo.js";
import { ship } from "./kitShips.js";
import { hash, mix, rgb, soft } from "./noise.js";
import { blend, OF } from "./net.js";
import { along, bent } from "./solids.js";

const HONEY = blend([[0, "#b98a48"], [0.45, "#e6c88c"], [1, "#fbf0d8"]]), SEA = blend([[0, "#2f7f78"], [0.5, "#8cc8b4"], [1, "#f0f0d8"]]), CREAM = rgb("#efe2c8"), GOLD = "#c4923e", GLOW = "#ffcf8a", LAMP = "#ffe2ae";
/** A scallop that stands on its hinge and leans outwards: `at` its hinge, `way` where its back looks (turns from +z), `r` how high, light in its hollow side. */
const scallop = (n, near, [x, y, z], way, r, hue, lean = 0.34) => {
  const c = Math.sin(way), s = Math.cos(way), ribs = 11, at = (o) => (u, v) => { const w = (u - 0.5) * 2, a = w * 1.18, f = Math.abs(Math.sin(u * Math.PI * ribs)), q = r * (0.07 + 0.93 * v) * (1 + 0.045 * f * v), up = Math.cos(a) * q, side = Math.sin(a) * q, out = lean * up + 0.30 * r * Math.sin(v * 2.2) * (1 - 0.55 * w * w) + 0.022 * f * v - 0.22 * r * v ** 3 + o; return [x + c * out + s * side, y + up * 0.96, z + s * out - c * side]; };
  n.skin(at(0), near ? ribs * 4 : 9, near ? 9 : 3, (u, v) => by(hue(0.15 + 0.8 * v), 0.74 + 0.30 * Math.abs(Math.sin(u * Math.PI * ribs))), OF.shell, { from: () => [x - c * 2, y + 0.4, z - s * 2] });
  n.skin(at(-0.028), near ? ribs * 4 : 9, near ? 9 : 3, (u, v) => by(rgb("#ffdca6"), (0.62 + 0.36 * Math.abs(Math.sin(u * Math.PI * ribs))) * (1.08 - 0.3 * v)), OF.litshell, { from: () => [x + c * 4, y + 0.4, z + s * 4], skin: (u) => [0.24, u * ribs] });
  n.edge((v) => at(-0.014)(v, 1), 0.022, near ? ribs * 4 : 9, GOLD, OF.metal, near ? 5 : 3); if (near) ball(n, [x - c * 0.10, y + 0.13, z - s * 0.10], 0.085, 9, LAMP, OF.lamp);
};
const SHELLS = [-2.67, 0, 2.67];
/** A length of it, 8 along z. */
const length = (seed) => (fine) => {
  const n = ship(fine), near = fine > 0.3, rows = near ? 10 : 4;
  // (Its floor: scales, each row lying a little over the next and set off against it by half a scale.)
  for (let k = 0; k < rows; k += 1) { const step = 8 / rows, z0 = -4 + k * step, odd = k % 2, many = near ? 4 : 1; for (let q = -odd; q < many; q += 1) { const wide = 3.24 / many, a = Math.max(-1.62, -1.62 + (q + odd * 0.5) * wide), b = Math.min(1.62, -1.62 + (q + 1 + odd * 0.5) * wide), tone = 0.86 + 0.20 * hash(k, q + 3, seed), whole = b - a > wide * 0.7, hue = hash(k, q + 7, seed) > 0.86 ? SEA : HONEY; if (b - a < 0.05) continue;
    n.sheet((u, v) => { const x = mix(a + 0.008, b - 0.008, u), round = near ? 0.30 * step * (whole ? 1 - (u * 2 - 1) ** 2 : a < -1.6 ? 1 - u ** 2 : 1 - (1 - u) ** 2) : 0; return [x, 0.002 - 0.016 * v, Math.min(4 + 0.30 * step, z0 + v * step * 1.02 + round * v + round * (v < 0.01 ? 1 : 0))]; }, near ? 6 : 1, near ? 3 : 1, (u, v) => by(hue(0.45 + 0.5 * v), tone * (0.88 + 0.12 * Math.cos((u - 0.5) * 40) * (1 - v) + 0.05 * soft(u * 20, v * 9, seed + k))), OF.shell, { flip: true, face: () => [0, 1, 0] }); } }
  n.sheet((u, v) => [mix(-1.62, 1.62, u), -0.022, mix(-4, 4, v)], 1, 1, by(HONEY(0.35), 0.62), OF.shell, { face: () => [0, 1, 0] });
  n.skin((u, v) => { const a = Math.PI * (1 + u), g = 1 + 0.05 * Math.cos(v * TURN * 6); return [Math.cos(a) * 1.60, -0.03 + Math.sin(a) * 0.52 * g, mix(-4, 4, v)]; }, 12, near ? 48 : 2, (u, v) => by(CREAM, 0.72 + 0.16 * Math.cos(v * TURN * 6)), OF.shell, { from: () => [0, 0, 0] });
  // (What carries it: a stem that opens under the floor like the bell of a horn.)
  n.lathe([[-6.4, 0.62], [-3.4, 0.40], [-1.8, 0.42], [-1.0, 0.62], [-0.55, 1.05], [-0.36, 1.42]], near ? 26 : 8, (_, v) => by(CREAM, 0.58 + 0.30 * v), OF.shell, { ruffle: (b, v) => 1 + 0.05 * Math.cos(b * 9) * (0.3 + v) });
  for (const s of [-1, 1]) {
    n.edge((v) => [s * 1.64, -0.02, mix(-4, 4, v)], 0.045, 2, GOLD, OF.metal, near ? 6 : 4); n.edge((v) => [s * 1.70, -0.12, mix(-4, 4, v)], 0.026, 2, GLOW, OF.light, 4);
    SHELLS.forEach((z, k) => scallop(n, near, [s * 1.72, -0.04, z], s * Math.PI / 2, k === 1 ? 1.22 : 0.98, k === 1 && seed % 2 ? SEA : HONEY));
  } return n.done();
};
/** Its end, 14 across: a nautilus cut open and laid flat, its chambers in shell of several colours, gold between them. */
const end = (fine) => {
  const n = ship(fine), near = fine > 0.3, R = 7.0, ROOMS = 14, turn = TURN / ROOMS, spiral = (a) => R * Math.exp(0.15 * a), bow = (v) => 0.30 * Math.sin(v * Math.PI) - 0.10 * v, up = () => [0, 1, 0];
  // (Room by room along the spiral, from its mouth at the rim to its heart; the first turn is cut off by the rim.)
  const put = (a, v, y = 0) => { const r1 = Math.min(R, spiral(a)), r = mix(Math.min(R, spiral(a - TURN)), r1, v), b = a + bow(v); return [Math.sin(b) * r, y, Math.cos(b) * r]; };
  for (let k = -ROOMS; k < (near ? ROOMS * 2.2 : 0); k += 1) { const a = -k * turn, odd = hash(k + 40, 3, 5), hue = odd > 0.74 ? SEA : HONEY, tone = 0.84 + 0.20 * hash(k + 40, 5, 5), from = odd > 0.74 ? 0.42 : 0.30 + 0.35 * hash(k + 40, 7, 5); n.sheet((u, v) => put(a - u * turn, v), near ? 6 : 2, near ? 9 : 2, (u, v) => by(hue(Math.min(1, from + 0.40 * v + 0.16 * u)), tone * (0.93 + 0.08 * Math.cos(v * 34) + 0.06 * soft(u * 9, v * 14, k + 60))), OF.shell, { face: up }); if (near) n.edge((v) => put(a, v, 0.003), 0.022, 10, GOLD, OF.metal, 4); }
  n.sheet((u, v) => { const a = u * TURN, r = near ? v * R * 0.18 : v * R; return [Math.sin(a) * r, near ? 0.001 : -0.01, Math.cos(a) * r]; }, near ? 24 : 20, 1, (_, v) => by(HONEY(0.6 + 0.4 * v), 0.95), OF.shell, { face: up });
  if (near) n.sheet((u, v) => { const a = u * TURN; return [Math.sin(a) * v * R, -0.012, Math.cos(a) * v * R]; }, 96, 1, by(HONEY(0.7), 0.92), OF.shell, { face: up });
  if (near) n.edge((v) => { const a = -v * TURN * 2.2; return [Math.sin(a + bow(1)) * spiral(a) * 0.997, 0.005, Math.cos(a + bow(1)) * spiral(a) * 0.997]; }, 0.04, 170, GOLD, OF.metal, 5);
  n.skin((u, v) => { const a = u * TURN, r = mix(R, 1.7, v ** 1.4) * (1 + 0.015 * Math.cos(a * 18)); return [Math.sin(a) * r, -0.03 - 1.5 * Math.sin(v * Math.PI / 2), Math.cos(a) * r]; }, near ? 108 : 20, near ? 8 : 3, (u, v) => by(CREAM, (0.80 - 0.25 * v) * (0.86 + 0.16 * Math.cos(u * TURN * 18))), OF.shell, { from: () => [0, 1, 0] }); n.lathe([[-6.4, 1.9], [-4, 1.2], [-2.2, 1.2], [-1.4, 1.8]], near ? 28 : 10, by(CREAM, 0.7), OF.shell);
  n.edge((v) => { const a = v * TURN; return [Math.sin(a) * (R + 0.02), -0.02, Math.cos(a) * (R + 0.02)]; }, 0.055, near ? 96 : 26, GOLD, OF.metal, 6); n.edge((v) => { const a = v * TURN; return [Math.sin(a) * (R + 0.05), -0.13, Math.cos(a) * (R + 0.05)]; }, 0.03, near ? 96 : 26, GLOW, OF.light, 4);
  // (Upright and not too large: the boats lie close beside it.)
  for (const s of [-1, 1]) for (let k = 0; k < 7; k += 1) { const a = mix(0.52, Math.PI - 0.52, k / 6), big = Math.sin((k / 6) * Math.PI); scallop(n, near, [s * Math.sin(a) * 7.0, -0.04, Math.cos(a) * 7.0], s * a, 1.05 + 0.50 * big, k % 3 === 1 ? SEA : HONEY, 0.10); }
  // (A band of gold holds them together, from one to the next.)
  if (near) for (const s of [-1, 1]) { const rail = through(Array.from({ length: 13 }, (_, k) => { const a = mix(0.52, Math.PI - 0.52, k / 12), big = Math.sin((k / 12) * Math.PI), r = 7.12 + 0.12 * big; return [s * Math.sin(a) * r, 0.48 + 0.18 * big - (k % 2 ? 0.10 : 0), Math.cos(a) * r]; })); n.edge(rail, 0.026, 72, GOLD, OF.metal, 5); }
  return n.done();
};
const far = (...rows) => rows, SIDES = [along([-1.75, -4], [-1.75, 4], 0.25, { high: 1.1 }), along([1.75, -4], [1.75, 4], 0.25, { high: 1.1 })], ROUND = [1, -1].flatMap((s) => bent((t) => { const a = mix(0.42, Math.PI - 0.42, t); return [s * Math.sin(a) * 7.0, Math.cos(a) * 7.0]; }, 9, 0.3)).map((one) => ({ ...one, high: 1.2 }));
export const sunShapes = () => ({ jetty0: [length(3), far(70, 240, 2400), true, SIDES], jetty1: [length(8), far(70, 240, 2400), true, SIDES], jettyend: [end, far(90, 320, 3000), true, ROUND] });
