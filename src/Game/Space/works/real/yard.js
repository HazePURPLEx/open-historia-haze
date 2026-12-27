/*! Open Historia — the Mother Yard, as it would look © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A frame as long as a planet is wide, open on every side, and in it the ship it is at work on: a city with an engine, plated at the bow and bare ribs at the stern.
import * as THREE from "three";
import { sameDice } from "../../../../runtime/space/age/galaxyShape.js";
import { BEAM, BOX, hull, lights, many, plain, shared, workOf } from "./kit.js";

const LONG = 1.75, WIDE = 0.52, HOOPS = 13, SIDES = 12, BEVEL = Math.PI / SIDES, OPEN = new Set([11, 0, 1]);
const on = (r, a, x) => [x, r * Math.sin(a), r * Math.cos(a)];
// (Open on the side he sees it from.)
// How thick the ship is, from its stern (-1) to its bow (1).
const thick = (t) => 0.27 * Math.min(1, (1.02 - t) * 1.5) ** 0.7 * (0.82 + 0.18 * Math.min(1, (t + 1) * 4));

export const createYard = () => {
  const all = shared(), dice = sameDice(77), grow = "o.x / 3.5 + .5", frame = hull(all, { paint: [0.3, 0.285, 0.26], rough: 0.6, metal: 0.45, plates: 34, lamps: 7, grow }), thin = hull(all, { paint: [0.32, 0.33, 0.35], rough: 0.55, metal: 0.5, plates: 30, seams: 0.2, grow }), skin = hull(all, { paint: [0.27, 0.285, 0.31], rough: 0.46, metal: 0.4, plates: 42, lamps: 20, grow }), rib = hull(all, { paint: [0.36, 0.3, 0.24], rough: 0.7, metal: 0.4, plates: 40, grow }), parts = [], beams = [], braces = [];
  for (let n = 0; n < HOOPS; n += 1) { const x = -LONG + (2 * LONG * n) / (HOOPS - 1), next = -LONG + (2 * LONG * (n + 1)) / (HOOPS - 1); for (let k = 0; k < SIDES; k += 1) { const a = k * BEVEL * 2, b = a + BEVEL * 2; if (OPEN.has(k)) continue; beams.push({ at: on(WIDE, a, x), to: on(WIDE, b, x), thick: 0.011 }, { at: on(WIDE * 1.12, a, x), to: on(WIDE * 1.12, b, x), thick: 0.006 }); braces.push({ at: on(WIDE, a, x), to: on(WIDE * 1.12, b, x), thick: 0.0045 }, { at: on(WIDE * 1.12, a, x), to: on(WIDE, b, x), thick: 0.0045 }); if (n < HOOPS - 1 && k % 2 === 0) { beams.push({ at: on(WIDE * 1.06, a, x), to: on(WIDE * 1.06, a, next), thick: 0.0075 }); braces.push({ at: on(WIDE, a, x), to: on(WIDE * 1.12, a, next), thick: 0.004 }, { at: on(WIDE * 1.12, a, x), to: on(WIDE, a, next), thick: 0.004 }); } } }
  // Arms that reach in to the ship, and the sheds on the frame.
  const arms = Array.from({ length: 30 }, () => { const x = -1.35 + 2.6 * dice(), a = 1.1 + dice() * 4.6, in_ = thick(x / 1.35) + 0.02; return { a, x, in_ }; }); for (const { a, x, in_ } of arms) braces.push({ at: on(WIDE, a, x), to: on(in_, a + 0.12, x + 0.05), thick: 0.0055 });
  const sheds = Array.from({ length: 46 }, () => { const a = (2 + Math.floor(dice() * 9)) * BEVEL * 2 + 0.26, x = -LONG + 2 * LONG * dice(); return { at: on(WIDE * 1.1, a, x), turn: [-a, 0, 0], size: [0.03 + 0.1 * dice(), 0.025 + 0.05 * dice(), 0.012 + 0.025 * dice()] }; });
  parts.push(many(BEAM(), frame, beams), many(BEAM(), thin, braces), many(BOX(), frame, sheds));
  // The ship: her plates from the bow back as far as they have come; behind that her ribs; and the city on her back.
  const from = -0.25, plated = new THREE.LatheGeometry(Array.from({ length: 40 }, (_, n) => { const t = from + ((1.02 - from) * n) / 39; return new THREE.Vector2(Math.max(0.0001, thick(t)), t * 1.35); }), 40); plated.rotateZ(-Math.PI / 2); plated.scale(1, 0.72, 1); parts.push(plain(plated, skin));
  const ribs = []; for (let t = -1; t < from; t += 0.062) for (let k = 0; k < 20; k += 1) { const a = (k / 20) * Math.PI * 2, b = ((k + 1) / 20) * Math.PI * 2, r = thick(t), f = ([x, y, z]) => [x, y * 0.72, z]; ribs.push({ at: f(on(r, a, t * 1.35)), to: f(on(r, b, t * 1.35)), thick: 0.0065 }); if (k % 4 === 0) ribs.push({ at: f(on(r, a, t * 1.35)), to: f(on(thick(t + 0.062), a, (t + 0.062) * 1.35)), thick: 0.0055 }); } parts.push(many(BEAM(), rib, ribs));
  const core = new THREE.CylinderGeometry(0.07, 0.09, 1.1, 24); core.rotateZ(-Math.PI / 2); core.translate(-0.85, 0, 0); parts.push(plain(core, skin)); parts.push(many(new THREE.CylinderGeometry(0.03, 0.055, 0.12, 20, 1), rib, [[0, 0.06], [0.06, -0.04], [-0.06, -0.04]].map(([z, y]) => ({ at: [-1.45, y, z], turn: [0, 0, -Math.PI / 2] }))));
  const towers = Array.from({ length: 1100 }, () => { const t = from + 0.04 + (0.86 - from) * dice(), z = (dice() - 0.5) * 1.5 * thick(t), r = thick(t), y = 0.72 * Math.sqrt(Math.max(0, r * r - z * z)), high = 0.008 + 0.075 * dice() ** 5 * Math.max(0.2, 1 - 1.8 * Math.abs(t - 0.25)); return { at: [t * 1.35, y + high * 0.4, z], size: [0.006 + 0.014 * dice() ** 2, high, 0.006 + 0.012 * dice() ** 2] }; }); parts.push(many(BOX(), skin, towers));
  const lamps = [...arms.map(({ a, x, in_ }) => ({ at: on(in_ + 0.02, a + 0.12, x + 0.05), size: 0.035 + 0.05 * dice(), tint: dice() > 0.72 ? [0.7, 0.88, 1.2] : [1, 0.78, 0.48] })), ...Array.from({ length: 26 }, (_, n) => ({ at: on(WIDE * 1.13, (n % SIDES) * BEVEL * 2, -LONG + 2 * LONG * (Math.floor(n / 2) / 12)), size: 0.026, tint: [1, 0.7, 0.4] }))]; parts.push(lights(all, lamps.map((one) => ({ ...one, when: Math.min(1, Math.max(0, one.at[0] / 3.5 + 0.5)) })), { beats: 0.35 }));
  return workOf(all, parts, {});
};
