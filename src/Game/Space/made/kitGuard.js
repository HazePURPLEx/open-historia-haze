/*! Open Historia — made worlds: the Liss' cannon of light that rises from the sea © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The same bud as in the houses of light of their ring of docks (planet/ring/kit.js petal, lens), here so large that a boat is small beside it. At rest only its shut petals look out of the water, like a shell that sleeps;
// in trouble it stands high over the sea, the petals lean out and the crystal looks up. Metres; y = 0 is the water. Only looks: nothing in the game opens one yet (docs/integration/worlds/liss-ring.md).
import { mix, rgb } from "./noise.js";
import { createNet, OF } from "./net.js";

const TURN = Math.PI * 2, PEARL = rgb("#ece2cf"), GOLD = "#c4923e", SEAGLASS = "#7feee6", less = (many, fine, least = 2) => Math.max(least, Math.round(many * Math.sqrt(fine))), by = (c, k) => c.map((v) => v * k);
const hoop = (n, y, r, w, sides, hue, kind) => n.sheet((u, v) => { const a = u * TURN, b = v * TURN, q = r + Math.cos(b) * w; return [Math.cos(a) * q, y + Math.sin(b) * w, -Math.sin(a) * q]; }, sides, 6, hue, kind);
/** `up`: how far it has risen and opened, 0 to 1; `fires`: its beam stands in the sky. */
const battery = (up, fires = false) => (fine) => {
  const n = createNet(), high = mix(-2.2, 21, up), lean = 1.30 * up, TALL = up < 0.5 ? 6.4 : 15, WIDE = 7.6, round = less(56, fine, 14);
  // Seven petals, each about its own foot: ribbed pearl outside, thin and lit from behind inside, gold along its edges and its back.
  for (let k = 0; k < 7; k += 1) {
    const mid = (k / 7) * TURN, C = Math.cos(lean), S = Math.sin(lean), at = (u, v, out = 0) => { const a = (u - 0.5) * (TURN / 7) * 1.14 * (1 - 0.08 * v), r = (up < 0.5 ? /* (Asleep: a low round shell.) */ WIDE * 1.22 * Math.max(0, 1 - v ** 2.1) ** 0.62 + 0.05 : WIDE * (1 - v) ** 0.62 * (0.80 + 0.62 * Math.sin(Math.min(1, v * 1.15 + 0.12) * Math.PI) ** 0.8) + 0.08) * (1 + 0.035 * Math.cos((u - 0.5) * Math.PI)) + out, x = Math.sin(a) * r, z = Math.cos(a) * r - WIDE * 0.9, y = TALL * v, z2 = z * C + y * S + WIDE * 0.9, y2 = y * C - z * S; return [Math.sin(mid) * z2 + Math.cos(mid) * x, high + y2, Math.cos(mid) * z2 - Math.sin(mid) * x]; };
    const across = less(18, fine, 5), along = less(26, fine, 7); n.sheet((u, v) => at(u, v, (up < 0.5 ? 0.30 : 0.10) * Math.abs(Math.sin(u * Math.PI * 5)) * (1 - v)), across, along, (u, v) => by(PEARL, (0.74 + 0.24 * Math.abs(Math.sin(u * Math.PI * 5)) ** 0.6) * (up < 0.5 ? 1.18 : 1)), OF.shell); n.sheet((u, v) => at(u, v, -0.34), across, along, up > 0.5 ? "#bff4ea" : "#e9dcc2", OF.litshell, { flip: true, skin: (u, v) => [0.55 + 0.35 * v, u * 5] });
    for (const u of [0.02, 0.98, 0.5]) n.sheet((p, q) => { const m = at(u, 0.01 + q * 0.97), o = at(u, 0.01 + q * 0.97, 1), w = (u === 0.5 ? 0.24 : 0.17) * (1 - 0.5 * q), a = p * TURN; return [0, 1, 2].map((i) => m[i] + (o[i] - m[i]) * (0.06 + Math.sin(a) * w) + (i === 1 ? 0 : (i ? -Math.sin(mid) : Math.cos(mid)) * Math.cos(a) * w)); }, less(8, fine, 4), along, GOLD, OF.metal);
    if (up > 0.5) for (const u of [0.26, 0.74]) n.sheet((p, q) => at(u + (p - 0.5) * 0.02, 0.10 + q * 0.72, -0.42), 1, less(12, fine, 4), "#8ffaf0", OF.light, { flip: true });
  }
  // What bears it: a fluted trunk out of the sea with bands of gold and light, and the cup the petals stand in.
  const flute = (a) => 1 + 0.045 * Math.abs(Math.cos(a * 7)); n.lathe([[-16, 7.2], [Math.min(-0.4, high), 6.4], [mix(-8, 4, up), 5.4], [mix(-7.9, 13, up), 4.7], [high - 2.6, 5.0], [high - 0.6, 7.3], [high + 0.2, 7.5], [high + 0.4, 6.6], [high + 0.5, 1]], less(84, fine, 20), (u, v) => by(PEARL, (0.80 + 0.2 * Math.abs(Math.cos(u * TURN * 7))) * (v < 0.4 ? 0.82 : 1)), OF.shell, { ruffle: flute });
  if (up > 0.5) { for (const [y, r, w] of [[3.4, 5.75, 0.26], [12.6, 4.95, 0.22], [high - 2.7, 5.2, 0.30], [high - 0.2, 7.6, 0.24]]) hoop(n, y, r, w, round, GOLD, OF.metal); for (const [y, r] of [[4.1, 5.66], [high - 2.1, 5.75]]) n.lathe([[y, r + 0.06], [y + 0.18, r + 0.06]], round, "#8ffaf0", OF.light); }
  else n.lathe([[0.30, 9.42], [0.46, 9.40]], round, "#8ffaf0", OF.light);
  if (up < 0.5) return n.done();
  // The crystal: six flat sides, in three hoops of gold that are lenses, each held by three arms.
  const foot = high + 2.6, side = (k, y0, r0, y1, r1) => { const a = (k / 6) * TURN, b = ((k + 1) / 6) * TURN; n.sheet((u, v) => { const r = mix(r0, r1, v), p = mix(Math.cos(a), Math.cos(b), u), q = mix(Math.sin(a), Math.sin(b), u); return [p * r, foot + mix(y0, y1, v), -q * r]; }, 1, 2, (u, v) => by(rgb(SEAGLASS), 0.55 + 0.45 * ((k * 5) % 6) / 6 + 0.3 * v), OF.litshell, { skin: (u, v) => [0.75 + 0.25 * v, 0.5] }); };
  for (let k = 0; k < 6; k += 1) { side(k, 0, 1.2, 3, 2.7); side(k, 3, 2.7, 12, 2.0); side(k, 12, 2.0, 17, 0.05); } 
  for (const [y, r, w] of [[5.2, 5.0, 0.30], [10.6, 3.9, 0.26], [15.4, 2.8, 0.22]]) { hoop(n, foot + y, r, w, round, GOLD, OF.metal); n.lathe([[foot + y - 0.09, r - w * 1.1], [foot + y + 0.09, r - w * 1.1]], round, "#8ffaf0", OF.light, { flip: true }); for (let k = 0; k < 3; k += 1) { const a = ((k + y / 9) / 3) * TURN; n.rope([[Math.cos(a) * 2.6, foot + 0.2, -Math.sin(a) * 2.6], [Math.cos(a) * r * 1.12, foot + y * 0.55, -Math.sin(a) * r * 1.12], [Math.cos(a) * r, foot + y, -Math.sin(a) * r]], 0.15, less(8, fine, 4), GOLD, OF.metal); } }
  // (Its beam: nearly white; the picture's own glow lays the turquoise round it.)
  if (fires) n.bar([0, foot + 16.8, 0], [2600 * 0.34, foot + 2600 * 0.86, -2600 * 0.38], 0.5, 0.5, 8, "#d4fff9", OF.light);
  return n.done();
};
const FAR = [160, 600, 4200];
/** By name, as kit.js wants them: [how it is made in each fineness, how far each reaches, whether it throws a shadow, what one can't walk through]. */
export const guardShapes = () => ({ battery: [battery(0), FAR, true, 9], batteryopen: [battery(1), FAR, true, 8], batteryfires: [battery(1, true), FAR, true, 8] });
