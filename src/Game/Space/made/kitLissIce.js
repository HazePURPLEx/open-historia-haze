/*! Open Historia — made worlds: what only a town of the Liss on the ice has © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Figures carved from the clear ice that lies outside, with light in their grooves, and the horns through which the warm air of a dome leaves. They stand in the cold, where they keep. Metres, a figure about four high.
import { clamp, mix, step } from "./noise.js";
import { blend, createNet, OF } from "./net.js";
import { round } from "./solids.js";

const TURN = Math.PI * 2, less = (many, fine, least = 3) => Math.max(least, Math.round(many * fine)), GOLD = "#b98a3e", GLOW = "#38e6e0", WARM = "#ffcf8e";
const CLEAR = blend([[0, "#4f9fb2"], [0.4, "#8fcbd6"], [0.8, "#cdeaf0"], [1, "#f4fbfd"]]), ICE = { skin: (_, v) => [0.35 + 0.4 * v, 0] };
/** The block it was cut out of, left rough below, with snow on it. */
const foot = (n, fine, r, long = 1) => {
  n.sheet((u, v) => { const a = -u * TURN, k = 1 + 0.05 * Math.sin(a * 5 + 1) + 0.03 * Math.sin(a * 11), q = r * k * (v < 0.8 ? 1.06 - 0.06 * v : mix(1.01, 0, (v - 0.8) / 0.2)); return [Math.cos(a) * q * long, v < 0.8 ? mix(-0.6, 0.55, v / 0.8) : 0.55 + 0.03 * (1 - (v - 0.8) / 0.2), Math.sin(a) * q]; }, less(30, fine, 10), 6, (_, v) => CLEAR(v < 0.8 ? 0.15 + 0.4 * v : 0.95), OF.ice, ICE);
  if (fine > 0.1) n.sheet((u, v) => { const a = -u * TURN, k = 1.07 + 0.05 * Math.sin(a * 5 + 1) + 0.03 * Math.sin(a * 11); return [Math.cos(a) * r * k * long, 0.10 + v * 0.05, Math.sin(a) * r * k]; }, less(30, fine, 10), 1, GLOW, OF.light);
};
/** A line of light in a groove, along `on(t)`. */
const groove = (n, fine, on, thick, hue) => { if (fine < 0.1) return; const m = less(40, Math.sqrt(fine), 10); n.rope(Array.from({ length: m + 1 }, (_, k) => on(k / m)), thick, 4, hue, OF.light); };

/** A breaking wave. */
const wave = (fine) => {
  const n = createNet(), at = (u, v, o = 0) => {
    // (Along x it rises and falls away; `v` goes from its back over the crest into the curl.)
    const x = mix(-3.1, 3.1, u), k = Math.sin(clamp(u, 0.001, 0.999) * Math.PI) ** 0.7 * (0.86 + 0.14 * Math.sin(u * 9)), high = 0.5 + 3.3 * k, t = v * 1.55, a = Math.max(0, t - 0.75) / 0.8, curl = a * Math.PI * 1.25, r = 0.95 * k * (1 - 0.35 * a);
    const y = t < 0.75 ? 0.5 + (high - 0.5 - 0.95 * k) * step(0, 1, t / 0.75) : high - 0.95 * k + r * Math.sin(curl), z = t < 0.75 ? mix(-1.35, 0.1, (t / 0.75) ** 0.8) * (0.4 + 0.6 * k) : 0.1 * (0.4 + 0.6 * k) + 0.95 * k - r * Math.cos(curl); return [x + 0.12 * Math.sin(v * 5 + u * 3), y, z + 0.05 * Math.sin(u * 46) * k + o];
  };
  foot(n, fine, 1.75, 1.95); const nu = less(64, Math.sqrt(fine), 16), nv = less(30, Math.sqrt(fine), 9); n.sheet((u, v) => at(u, v), nu, nv, (u, v) => CLEAR(clamp(0.15 + 0.85 * v + 0.14 * Math.sin(u * 46))), OF.ice, ICE); n.sheet((u, v) => at(u, Math.min(v, 0.97), 0.16 * (1 - v)), nu, nv, (u, v) => CLEAR(clamp(0.05 + 0.75 * v)), OF.ice, { ...ICE, flip: true });
  for (const v of [0.34, 0.56, 0.97]) groove(n, fine, (t) => { const [x, y, z] = at(0.05 + 0.9 * t, v); return [x, y, z - (v < 0.9 ? 0.03 : 0)]; }, 0.022, v < 0.9 ? GLOW : WARM); return n.done();
};
/** A sea snail's shell, standing on its edge. */
const shell = (fine) => {
  const n = createNet(), TURNS = 2.6, mid = [0, 2.35], at = (u, v, big = 1) => { const a = u * TURNS * TURN, r = 1.62 * Math.exp(-0.30 * (TURNS * TURN - a) * 0.52), w = r * 0.60 * big, b = v * TURN, ribs = 1 + 0.055 * Math.sin(u * 110), q = r + Math.cos(b) * w * 0.62 * ribs; return [mid[0] + Math.cos(a + 2.4) * q, mid[1] + Math.sin(a + 2.4) * q, Math.sin(b) * w * 0.66 * ribs]; };
  foot(n, fine, 1.25, 1.2); n.sheet(at, less(150, Math.sqrt(fine), 34), less(16, Math.sqrt(fine), 6), (u, v) => CLEAR(clamp(0.25 + 0.4 * u + 0.25 * Math.cos(v * TURN) + 0.16 * Math.sin(u * 110))), OF.ice, { skin: (u) => [0.7 - 0.4 * u, 0] });
  for (const s of [0.27, 0.73]) groove(n, fine, (t) => at(0.12 + 0.88 * t, s, 1.03), 0.024, s < 0.5 ? GLOW : WARM); n.sheet((u, v) => { const p = at(1, u), c = at(1, 0.5).map((x, i) => (x + at(1, 0)[i]) / 2); return p.map((x, i) => mix(x, c[i], v)); }, less(16, fine, 6), 3, (_, v) => CLEAR(0.9 - 0.7 * v), OF.ice, ICE); return n.done();
};
/** The great portal, as they carve it here: a ring in seven open shells. */
const ring = (fine) => {
  const n = createNet(), Y = 2.75, LEAVES = 7; foot(n, fine, 1.05, 1.5); n.sheet((u, v) => { const a = u * TURN, b = v * TURN, r = 1.20 + 0.17 * Math.cos(b); return [Math.cos(a) * r, Y + Math.sin(a) * r, 0.20 * Math.sin(b)]; }, less(56, fine, 16), less(10, fine, 4), (_, v) => CLEAR(0.6 + 0.35 * Math.sin(v * TURN)), OF.ice, ICE);
  for (let k = 0; k < LEAVES; k += 1) { const a0 = (k / LEAVES) * TURN - Math.PI / 2; for (const s of [1, -1]) n.sheet((u, v) => { const q = (u - 0.5) * 0.86 * (0.62 + 0.5 * v), r = 1.30 + v * 0.98 * Math.cos((u - 0.5) * 2.1) ** 0.6, fold = Math.abs(Math.sin(u * 7 * Math.PI)); return [Math.cos(a0 + q) * r, Y + Math.sin(a0 + q) * r, 0.42 * v * v + 0.05 * fold * v + s * 0.045]; }, less(42, Math.sqrt(fine), 10), less(8, fine, 3), (u, v) => CLEAR(clamp(0.35 + 0.4 * v + 0.25 * Math.abs(Math.sin(u * 7 * Math.PI)))), OF.ice, { ...ICE, flip: s < 0 }); }
  for (const s of [-1, 1]) groove(n, fine, (t) => [Math.cos(t * TURN) * 1.04, Y + Math.sin(t * TURN) * 1.04, s * 0.10], 0.026, GLOW); if (fine > 0.1) n.lathe([[0.5, 0.46], [0.9, 0.26], [1.35, 0.22]], less(12, fine, 5), (_, v) => CLEAR(0.3 + 0.4 * v), OF.ice); return n.done();
};
/** A horn over the ice, close by the glass: the warm air goes out here. */
const horn = (fine) => {
  const n = createNet(), sides = less(40, fine, 10), folds = (a, v) => 1 + 0.07 * v * Math.cos(a * 10); n.lathe([[-0.8, 1.25], [0.2, 1.05], [1.2, 0.62], [2.4, 0.50], [3.3, 0.66], [3.9, 1.05], [4.05, 1.22]], sides, (_, v) => { const k = 0.80 + 0.2 * v; return [0.86 * k, 0.81 * k, 0.72 * k]; }, OF.shell, { ruffle: folds }); n.lathe([[4.05, 1.22], [4.0, 1.12], [3.3, 0.56], [2.6, 0.42]], sides, "#4a4238", OF.shell, { ruffle: folds });
  n.lathe([[4.03, 1.20], [4.10, 1.24], [4.07, 1.28], [3.98, 1.25]], sides, GOLD, OF.metal, { ruffle: folds }); if (fine > 0.1) { n.lathe([[0.42, 1.0], [0.48, 0.985]], sides, WARM, OF.light); n.lathe([[2.38, 0.53], [2.50, 0.53]], sides, GOLD, OF.metal); n.lathe([[3.05, 0.55], [3.11, 0.565]], sides, "#ffb060", OF.light); } return n.done();
};
const FAR = [60, 180, 700, 5000], about = (a, b) => round((t) => [Math.cos(t) * a, Math.sin(t) * b], 8, 0.4);
/** As kit.js has them: how it is made, how far off each of its nets is drawn, whether it throws a shadow, what of it stops somebody. */
export const iceShapes = () => ({ icefig0: [wave, FAR, true, about(3.3, 1.7)], icefig1: [shell, FAR, true, about(1.4, 1.2)], icefig2: [ring, FAR, true, about(1.5, 1.0)], horn: [horn, FAR, true, 1.15] });
