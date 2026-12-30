/*! Open Historia — made worlds: the Liss' shops, from inside © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Pearl, gold and light set into it, soft curves, as their city is outside (kitLiss.js). Metres; x to the right as he comes in, z from the front to the back.
import { mix } from "../noise.js";
import { createNet } from "../net.js";
import { MADE } from "./roomLook.js";

const TURN = Math.PI * 2, PEARL = "#e9ecea", WARM = "#f0e6d6", GOLD = "#c9973f", DEEP = "#16343d", SEA = "#8fe9ff", AMBER = "#ffc684", MILK = "#fff3da", STONE = "#b9c2c2";
const { stone, pearl, gold, cloth, light, pulse, glass, floor, dance, dark } = MADE; void stone; void pulse; void dance; void dark; void cloth;
const box = (n, [x, y, z], [w, h, d], dye, kind) => { const f = (o, a, b) => n.sheet((u, v) => o.map((c, k) => c + a[k] * u + b[k] * v), 1, 1, dye, kind), x0 = x - w / 2, y0 = y, z0 = z - d / 2; f([x0, y0, z0], [w, 0, 0], [0, h, 0]); f([x0, y0, z0 + d], [w, 0, 0], [0, h, 0]); f([x0, y0, z0], [0, 0, d], [0, h, 0]); f([x0 + w, y0, z0], [0, 0, d], [0, h, 0]); f([x0, y0 + h, z0], [w, 0, 0], [0, 0, d]); if (y0 > 0.02) f([x0, y0, z0], [w, 0, 0], [0, 0, d]); };
const disc = (n, x, y, z, r, dye, kind, many = 40) => n.sheet((u, v) => [x + Math.cos(u * TURN) * r * v, y, z + Math.sin(u * TURN) * r * v], many, 1, dye, kind, { face: () => [0, 1, 0] });
const ring = (n, x, y, z, r0, r1, dye, kind, many = 56) => n.sheet((u, v) => { const r = mix(r0, r1, v); return [x + Math.cos(u * TURN) * r, y, z + Math.sin(u * TURN) * r]; }, many, 1, dye, kind, { face: () => [0, 1, 0] });
/** Walls that bend over into the ceiling, in ribs like a shell's, with a line of light in every second hollow. `half`, `high`, `deep`: the room; `open`: how much of the front is left open. */
const vault = (n, { half, high, deep, ribs, lines = MILK, hue = PEARL, kind = pearl, from = 0.3 }) => {
  const arch = (t, z, out = 0) => { const a = t * Math.PI, c = Math.cos(a), s = Math.sin(a), k = 0.42; return [-Math.sign(c) * Math.abs(c) ** k * (half - out), Math.abs(s) ** 0.62 * (high - out), z]; }, step = (deep - from) / ribs;
  for (let r = 0; r < ribs; r += 1) { const z0 = from + r * step; n.sheet((u, v) => { const b = Math.sin(v * Math.PI); return arch(u, z0 + v * step, 0.34 * (1 - b ** 0.6)); }, 44, 7, hue, kind); n.sheet((u, v) => { const c = v * TURN; const p = arch(u, z0 + Math.cos(c) * 0.05, 0.36 + Math.sin(c) * 0.05); return p; }, 44, 5, GOLD, gold); if (lines && r % 2 === 0) n.sheet((u, v) => arch(0.16 + 0.68 * u, z0 + step * (0.48 + 0.04 * v), 0.02), 36, 1, lines, light); }
};
/** A wall across the back, round at the top like the vault. */
const back = (n, { half, high, z, dye = PEARL, kind = pearl }) => n.sheet((u, v) => { const a = u * Math.PI, c = Math.cos(a), s = Math.sin(a); return [-Math.sign(c) * Math.abs(c) ** 0.42 * half, Math.abs(s) ** 0.62 * high * v, z]; }, 44, 1, dye, kind);
/** A counter bent towards whoever comes. */
const counter = (n, { x = 0, z, r = 6.5, wide = 0.95, high = 1.02, deep = 0.8, lip = SEA }) => {
  const at = (u, o, y) => { const a = (u - 0.5) * wide; return [x + Math.sin(a) * (r + o), y, z + r - Math.cos(a) * (r + o)]; };
  n.sheet((u, v) => at(u, -0.20 * v ** 2 + 0.2, v * high), 36, 6, PEARL, pearl); n.sheet((u, v) => at(u, 0.2 - 0.2 - deep, v * high), 36, 2, PEARL, pearl); n.sheet((u, v) => at(u, 0.10 - v * (deep + 0.10), high), 36, 1, WARM, pearl); for (const [y, h, o, dye, kind] of [[high - 0.03, 0.06, 0.12, GOLD, gold], [0.06, 0.05, 0.22, lip, light], [0.52, 0.025, 0.17, GOLD, gold]]) n.sheet((u, v) => at(u, o, y + v * h), 36, 1, dye, kind); for (const u of [0, 1]) n.sheet((p, v) => at(u, 0.2 - 0.2 * v ** 2 * p - p * (deep), v * high), 1, 4, PEARL, pearl);
};
/** A place in the wall where one thing is shown, lit from behind. It looks to +x with `side` -1 (on the left wall) and to -x with 1. */
const niche = (n, { x, y, z, side, wide = 2.4, high = 1.15 }) => {
  const at = (u, v, o) => { const a = u * TURN, c = Math.cos(a), s = Math.sin(a); return [x - side * o, y + Math.sign(s) * Math.abs(s) ** 0.55 * high * 0.5 * v, z + Math.sign(c) * Math.abs(c) ** 0.55 * wide * 0.5 * v]; };
  n.sheet((u, v) => at(u, v, 0.02), 40, 3, (u, v) => { const k = 0.34 - 0.20 * v; return [k * 0.72, k * 0.95, k]; }, light); n.sheet((u, v) => at(u, 1 + v * 0.10, 0.02 + 0.30 * Math.sin(v * Math.PI * 0.5)), 40, 4, PEARL, pearl); n.sheet((u, v) => at(u, 1.10 + 0.03 * Math.cos(v * TURN), 0.32 + 0.03 * Math.sin(v * TURN)), 40, 6, GOLD, gold); n.sheet((u, v) => at(u, 1.13 + v * 0.16, 0.32 - 0.34 * v), 40, 2, PEARL, pearl);
  for (const d of [-0.34, 0.34]) n.bar([x - side * 0.02, y - 0.09, z + d], [x - side * 0.27, y - 0.06, z + d], 0.02, 0.016, 7, GOLD, gold);
};
/** A stand with a hood of glass. */
const plinth = (n, clear, x, z, { r = 0.62, high = 0.95, hood = 1.0 } = {}) => {
  n.lathe([[0, r * 0.86], [0.08, r * 0.84], [0.16, r * 0.62], [high * 0.55, r * 0.5], [high * 0.86, r * 0.72], [high - 0.04, r], [high, r * 0.98]], 36, PEARL, pearl, { x, z }); n.lathe([[high - 0.05, r * 1.01], [high - 0.01, r * 1.015]], 36, GOLD, gold, { x, z }); n.lathe([[0.03, r * 0.87], [0.06, r * 0.87]], 36, SEA, light, { x, z }); disc(n, x, high + 0.002, z, r * 0.98, DEEP, dark, 36); ring(n, x, high + 0.006, z, r * 0.72, r * 0.76, MILK, light, 36);
  clear.sheet((u, v) => { const e = v * Math.PI * 0.5, k = Math.min(1, v * 1.9), top = Math.max(0, (v - 0.5) * 2) * Math.PI * 0.5; void e; return [x + Math.cos(u * TURN) * r * 0.93 * Math.cos(top), high + hood * (k * 0.6 + Math.sin(top) * 0.4), z + Math.sin(u * TURN) * r * 0.93 * Math.cos(top)]; }, 32, 16, "#cfeef2", glass);
};
/** Where the weapons of the shop lie: on pins in the walls and under glass. [{ look, at: [x, y, z], turn, stands }] */
export const ARMS_SHOWN = Object.freeze([
  ...[[-1, 5.0, "reef"], [-1, 8.6, "current"], [-1, 12.2, "tide"], [1, 5.0, "current"], [1, 8.6, "reef"], [1, 12.2, "winged"]].map(([side, z, look]) => ({ look, at: [side * 7.92, 1.62, z], turn: side > 0 ? 0 : Math.PI, wall: side })),
  { look: "tide", at: [-3.1, 1.42, 8.0], turn: 0.7, stands: true }, { look: "winged", at: [3.1, 1.42, 8.0], turn: 0, stands: true },
]);
export const armsRoom = () => {
  const n = createNet(), clear = createNet(), ground = createNet(), half = 9, high = 6.4, deep = 19;
  vault(n, { half, high, deep, ribs: 8 }); back(n, { half: half - 0.02, high, z: deep });
  // (Walls to hang things on, a little before the vault, up to the height of a man.)
  for (const s of [-1, 1]) { n.sheet((u, v) => [s * (8.2 + 0.32 * v ** 3), v * 2.75, 2.4 + u * 12.6], 24, 6, PEARL, pearl); n.sheet((u, v) => [s * (8.52 - 0.05 * Math.sin(v * Math.PI)), 2.74 + 0.08 * v, 2.4 + u * 12.6], 12, 2, GOLD, gold); n.sheet((u, v) => [s * (8.5 + 0.02 * v), 2.84 + 0.05 * v, 2.6 + u * 12.2], 12, 1, MILK, light); n.sheet((u, v) => [s * 8.18, 0.05 + v * 0.05, 2.4 + u * 12.6], 12, 1, SEA, light); }
  for (const { at: [, y, z], wall } of ARMS_SHOWN.filter((one) => one.wall)) niche(n, { x: wall * 8.24, y, z, side: wall });
  for (const { at: [x, , z] } of ARMS_SHOWN.filter((one) => one.stands)) plinth(n, clear, x, z);
  counter(n, { z: 13.6, r: 6.2 }); // The great shell behind the counter, out of which the light comes.
  for (let k = 0; k < 13; k += 1) { const a0 = Math.PI * (k / 13), a1 = Math.PI * ((k + 1) / 13); n.sheet((u, v) => { const a = mix(a0, a1, u), r = 0.5 + v * 3.1, bow = Math.sin(u * Math.PI) * 0.22 * v; return [-Math.cos(a) * r, 1.05 + Math.sin(a) * r * 1.05, deep - 0.25 - bow - 0.5 * v * v]; }, 6, 10, k % 2 ? PEARL : WARM, pearl); n.sheet((u, v) => { const r = 0.5 + u * 3.12; return [-Math.cos(a0) * r + (v - 0.5) * 0.05, 1.05 + Math.sin(a0) * r * 1.05, deep - 0.27 - 0.5 * u * u]; }, 10, 1, GOLD, gold); }
  n.sheet((u, v) => { const a = u * Math.PI, r = 3.66 + v * 0.09; return [-Math.cos(a) * r, 1.05 + Math.sin(a) * r * 1.05, deep - 0.75]; }, 40, 1, AMBER, light); n.sheet((u, v) => { const a = u * TURN; return [Math.cos(a) * 0.46 * v, 1.12 + Math.sin(a) * 0.46 * v, deep - 0.34]; }, 24, 2, MILK, light);
  // The floor: broad rings of pale stone, gold between them, light let into it.
  ground.sheet((u, v) => [(u - 0.5) * 2 * half, 0, v * deep], 1, 1, STONE, floor, { face: () => [0, 1, 0] }); for (const [r, w, dye, kind] of [[2.6, 0.05, GOLD, gold], [4.6, 0.05, GOLD, gold], [6.6, 0.05, GOLD, gold], [4.45, 0.03, SEA, light]]) ring(n, 0, 0.006, 8.0, r, r + w, dye, kind, 72);
  return { size: [half, high, deep], calm: "#7d8c91", dim: 0.85, solid: n.done(), clear: clear.done(), floor: ground.done(), lamps: [{ at: [0, 5.2, 4.5], colour: MILK, strong: 5.4, reach: 14 }, { at: [0, 5.2, 11.5], colour: MILK, strong: 5.4, reach: 14 }, { at: [0, 2.6, 17.4], colour: AMBER, strong: 3.6, reach: 8 }, { at: [-7.2, 2.5, 6.8], colour: "#bff2ff", strong: 1.6, reach: 5 }, { at: [7.2, 2.5, 6.8], colour: "#bff2ff", strong: 1.6, reach: 5 }, { at: [-7.2, 2.5, 11.4], colour: "#bff2ff", strong: 1.6, reach: 5 }, { at: [7.2, 2.5, 11.4], colour: "#bff2ff", strong: 1.6, reach: 5 }, { at: [0, 0.4, 14.2], colour: SEA, strong: 0.9, reach: 4 }] };
};
