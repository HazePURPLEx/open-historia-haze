/*! Open Historia — what a place makes of his space port: its walls, its roofs and their shapes © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// In a desert thick walls rammed out of the ground, with buttresses and the ends of beams, and a roof of vaults; by a mild sea white arcades with green on them under a wing of red tiles; in the cold steep dark boathouses in a row, and
// one long ridge that lets the snow slide off. Everything goes into walk/shapes.js builders. Metres, as plan.js has them.
import { hash } from "../ground/land.js";
import { MADE } from "../streets/houses.js";
import { KIND, rounded } from "../walk/shapes.js";
import { BLOWN } from "./plan.js";
import { PORT } from "./stuff.js";

const { metal, wood, grass, tinted } = KIND, WARM = "#ffcf90";
/** What the port is of in each kind of place. `wall`, `roof`, `base`, `under`: [material, colour]; `field`: its concrete; `soil`: its earth where it was heaped up, `worn`: where wheels have worn it bare; `trim`: beams and frames; `steel`: what the gantry is painted; `lies`: what the wind leaves there; `wet`: how much water stands on its field; `haze`: how many times thicker the air is than over other land. */
export const BUILT = Object.freeze({
  dry: { wall: [PORT.earth, "#9c7552"], base: [MADE.stone, "#a98f6c"], roof: [PORT.earth, "#ab8d6a"], under: [wood, "#8d6238"], field: "#877a66", soil: "#8a7258", worn: "#8a7258", pit: "#77695a", steel: "#c9bda4", trim: "#5b4632", lies: { much: 0.5, tint: BLOWN }, drift: "#c08a58", wet: 0.35, haze: 4 },
  mild: { wall: [MADE.plain, "#e4ddce"], base: [MADE.stone, "#b6ab97"], roof: [PORT.tiles, "#8a4f34"], under: [wood, "#a37a4c"], field: "#7a7872", soil: "#5d5f3c", worn: "#7d6d50", pit: "#6e6d68", steel: "#d8d8d0", trim: "#3f4a4e", lies: { much: 0, tint: [1, 1, 1] }, drift: null, trees: true, wet: 1, haze: 3.4 },
  cold: { wall: [PORT.boards, "#5a3a28"], base: [MADE.stone, "#5c6064"], roof: [PORT.roof, "#3b4146"], under: [wood, "#9a6b3c"], field: "#6e7173", soil: "#6b6762", worn: "#a9adb2", pit: "#5d6165", steel: "#8c3a27", trim: "#2b2e31", lies: { much: 1, tint: [0.80, 0.85, 0.92] }, drift: "#e6ebf1", wet: 0.6, haze: 3.2 },
});
/** How high the roof of the hall is: u from -1 to 1 along it, v from 0 at its back to 1 at its front. */
export const roofOf = Object.freeze({
  dry: (u, v) => { const k = ((u + 1) * 5.5) % 1; return 9 + (3 + 5.5 * Math.sin(Math.PI * Math.min(1, 0.14 + 0.72 * v))) * Math.sqrt(Math.max(0, 1 - (2 * k - 1) ** 2)); },
  mild: (u, v) => 9.2 + (3.4 + 13.5 * (1 - u * u) ** 1.25) * Math.sin(Math.PI * (0.10 + 0.70 * v)) + 5.5 * v ** 3 * (1 - u * u),
  cold: (u, v) => 7.5 + (15 + 6 * (1 - u * u)) * (1 - Math.abs(v - 0.44) / 0.56),
});
const face = (b, x0, x1, z, y0, y1, [kind, hex], lean = 0) => b.quad([[x0, y0, z], [x1, y0, z], [x1, y1, z - lean], [x0, y1, z - lean]], kind, hex, { luck: 0.4 });
/** A wall of rammed earth that leans back, with towers in it and the ends of its beams showing. `z`: its foot to the front. */
const ramparts = (b, x, z, long, its) => {
  const H = 14, L = 1.8, many = Math.round(long / 24), step = long / many, [, hex] = its.wall, W = [PORT.earth, hex];
  for (let n = 0; n < many; n += 1) {
    const a = x - long / 2 + n * step, c = a + step, gate = n % 3 === 1; if (gate) { const g0 = (a + c) / 2 - 4.6, g1 = (a + c) / 2 + 4.6; face(b, a, g0, z, 0, H, W, L); face(b, g1, c, z, 0, H, W, L); face(b, g0, g1, z - L * 0.62, 8.6, H, W, L * 0.38); b.box((g0 + g1) / 2, z - 3.4, 4.6, 0.2, 0, 8.7, PORT.boards, "#6b4a2f").box((g0 + g1) / 2, z - 0.9, 5.4, 0.8, 8.3, 9.1, wood, its.under[1]); for (const g of [g0, g1]) b.quad(g === g0 ? [[g, 0, z], [g, 0, z - 4], [g, 8.6, z - 4], [g, 8.6, z - L * 0.62]] : [[g, 0, z - 4], [g, 0, z], [g, 8.6, z - L * 0.62], [g, 8.6, z - 4]], ...W, { both: true }); b.box((g0 + g1) / 2, z - 2.9, 0.5, 0.2, 6.9, 7.3, MADE.lit, WARM); } else face(b, a, c, z, 0, H, W, L);
    b.quad([[a, H, z - L], [c, H, z - L], [c, H, z - 7], [a, H, z - 7]], ...W); b.quad([[c, 0, z - 9], [a, 0, z - 9], [a, H, z - 7], [c, H, z - 7]], ...W); b.box((a + c) / 2, z - L - 0.55, step / 2, 0.75, H, H + 1.15, ...W).box((a + c) / 2, z - L - 0.55, step / 2, 0.95, H + 1.15, H + 1.4, ...its.base);
    for (const y of [4.6, 7.8, 11]) for (let k = 0; k < 7; k += 1) { const m = a + 3.4 + k * ((step - 6.8) / 6), at = z - (L * y) / H; if (gate && y < 9.4 && Math.abs(m - (a + c) / 2) < 5.6) continue; b.bar([m, y, at - 0.2], [m, y, at + 1.0], 0.15, wood, "#5d4128", { sides: 7 }); }
    // (A tower that grows narrower between two lengths of it.)
    const tall = 19 + 4 * hash(n, 1, 131), ring = (w, d) => rounded(a, z - 3, w, d, 0.7, 0, 3); for (let k = 0; k < 6; k += 1) { const t = k / 6, q = (k + 1) / 6, [w0, w1] = [4.2 - 1.5 * t, 4.2 - 1.5 * q], [d0, d1] = [4.6 - 1.4 * t, 4.6 - 1.4 * q]; b.walls(ring((w0 + w1) / 2, (d0 + d1) / 2), tall * t, tall * q, ...W, { luck: 0.4 }).band(ring((w0 + w1) / 2, (d0 + d1) / 2), ring(w1 - 0.1, d1 - 0.1), tall * q, ...W); if (k > 0) for (const m of [-1.6, 0, 1.6]) b.bar([a + m, tall * q - 1, z - 3 + d1 - 0.3], [a + m, tall * q - 1, z - 3 + d1 + 1.0], 0.15, wood, "#5d4128", { sides: 7 }); } b.flat(ring(2.6, 3.1), tall, ...W); for (const [mx, mz] of [[-2.1, 2.4], [2.1, 2.4], [-2.1, -2.4], [2.1, -2.4]]) for (let k = 0; k < 3; k += 1) b.box(a + mx * (1 + 0.04 * k), z - 3 + mz * (1 + 0.04 * k), 0.85 - k * 0.24, 0.85 - k * 0.24, tall + k * 0.75, tall + 0.75 + k * 0.75, ...W);
  }
};
/** An arcade of white arches with rooms behind it, and a garden on its roof. */
const arcade = (b, x, z, long, its) => {
  const many = Math.round(long / 9), step = long / many, H = 11.6, R = 3.3, S = 5.2, D = 4.4, W = its.wall, T = its.roof;
  for (let n = 0; n < many; n += 1) {
    const a = x - long / 2 + n * step, m = a + step / 2, open = [m - R, m + R]; face(b, a, open[0], z, 0, H, W); face(b, open[1], a + step, z, 0, H, W); b.sheet((u, v) => { const t = Math.PI * (1 - u), px = m + Math.cos(t) * R, y = S + Math.sin(t) * R; return [px, y + (H - y) * v, z]; }, 18, 1, ...W, { skin: (u, v) => [m + (2 * u - 1) * R, S + 3 + 3 * v] });
    b.sheet((u, v) => { const t = Math.PI * (1 - u); return [m + Math.cos(t) * R, S + Math.sin(t) * R, z - D + D * v]; }, 16, 1, ...W); for (const s of [-1, 1]) b.quad(s < 0 ? [[m - R, 0, z], [m - R, 0, z - D], [m - R, S, z - D], [m - R, S, z]] : [[m + R, 0, z - D], [m + R, 0, z], [m + R, S, z], [m + R, S, z - D]], ...W); for (const s of [-1, 1]) b.box(m + s * (R + 0.35), z + 0.06, 0.62, 0.16, S - 0.45, S, ...its.base);
    b.box(m, z - D - 0.2, R + 0.2, 0.2, 0, S + R, ...W); const lit = hash(n, 3, 132); b.box(m, z - D + 0.06, 1.7, 0.08, 0, 3.4, wood, its.under[1]).box(m, z - D + 0.1, 1.5, 0.08, lit > 0.4 ? 0.9 : 0.1, 3.2, lit > 0.55 ? MADE.lit : tinted, lit > 0.55 ? "#c98d4c" : "#33424a"); b.box(m, z - D / 2, 0.22, 0.22, S + R - 1.7, S + R - 1.1, MADE.lit, WARM).bar([m, S + R - 1.1, z - D / 2], [m, S + R, z - D / 2], 0.03, metal, "#2b2e31");
    for (let k = 0; k < 2; k += 1) if (hash(n, k, 133) > 0.35) { const g = 1.0 + 1.3 * hash(n, k, 134); b.box(a + step * (0.25 + 0.5 * k), z - 2.4, step * 0.22, 0.9, H + 0.5, H + 0.5 + g, grass, "#4d5a34", { r: 0.5 }); }
  }
  b.box(x, z - 5.6, long / 2 + 0.5, 6, H, H + 0.55, ...its.base).box(x, z + 0.4, long / 2 + 0.6, 0.5, H - 0.2, H + 0.75, ...T); b.box(x, z - 11.2, long / 2, 0.4, 0, H, ...W); railing_(b, x, z - 0.6, long, H + 0.55, its);
};
const railing_ = (b, x, z, long, y, its) => { for (const h of [0.5, 1.0]) b.bar([x - long / 2, y + h, z], [x + long / 2, y + h, z], 0.04, metal, its.trim, { sides: 5 }); for (let u = -long / 2; u <= long / 2; u += 3) b.bar([x + u, y, z], [x + u, y + 1, z], 0.04, metal, its.trim, { sides: 4 }); };
/** Steep houses of dark boards side by side, as boats are kept in: each a colour of its own. */
const boathouses = (b, x, z, long, its) => {
  const many = Math.round(long / 15), step = long / many, half = step / 2 - 0.5, D = 20; for (let n = 0; n < many; n += 1) {
    const m = x - long / 2 + (n + 0.5) * step, E = 7.4 + 1.6 * hash(n, 1, 135), R = E + half * 1.12, hex = ["#5b2a1e", "#33302d", "#6b4428", "#4a2720", "#3f4442"][Math.floor(hash(n, 2, 136) * 5)], W = [PORT.boards, hex], out = z - 1.5 * hash(n, 3, 137);
    face(b, m - half, m + half, out, 0, E, W); for (const s of [-1, 1]) b.quad(s > 0 ? [[m + half, 0, out], [m + half, 0, out - D], [m + half, E, out - D], [m + half, E, out]] : [[m - half, 0, out - D], [m - half, 0, out], [m - half, E, out], [m - half, E, out - D]], ...W); b.sheet((u, v) => { const px = m - half + 2 * half * u; return [px, E + (R - E) * (1 - Math.abs(2 * u - 1)) * v, out]; }, 14, 1, ...W, { skin: (u, v) => [2 * half * u, E + 5 * v] });
    for (const s of [-1, 1]) b.sheet((u, v) => { const t = s > 0 ? 1 - u : u; return [m + s * (half + 1.2) * (1 - t), E - 1.3 + (R + 0.35 - E + 1.3) * t, out + 1.6 - (D + 2.4) * v]; }, 6, 10, ...its.roof, { thick: 0.35, inner: [wood, its.under[1]], skin: (u, v) => [v * D, u * 12] });
    for (const s of [-1, 1]) b.bar([m + s * (half + 1.2), E - 1.25, out + 1.65], [m, R + 0.42, out + 1.65], 0.24, wood, "#c9b79a", { sides: 6 }); b.box(m, out - 0.02, half * 0.62, 0.16, 0, E * 0.78, wood, "#8a5a34"); for (let k = -2; k <= 2; k += 1) b.box(m + k * half * 0.24, out + 0.16, 0.12, 0.08, 0, E * 0.78, metal, its.trim); const lit = hash(n, 5, 138) > 0.35; for (const k of [-1, 1]) for (const h of [0]) b.box(m + k * 1.0, out + 0.05, 0.8, 0.12, E + 1.2 + h, E + 3.2, lit ? MADE.lit : tinted, lit ? "#e0a35a" : "#33424a"); b.box(m, out + 0.12, 2.1, 0.1, E + 2.1, E + 2.25, wood, "#c9b79a").box(m, out + 0.8, 0.4, 0.4, E * 0.78 + 0.5, E * 0.78 + 0.9, MADE.lit, WARM);
  }
};
/** What stands behind the pits and takes the wind of the engines, in the way of the place. `x`: its middle, `z`: its front, `long`. */
export const behind = Object.freeze({ dry: ramparts, mild: arcade, cold: boathouses });
