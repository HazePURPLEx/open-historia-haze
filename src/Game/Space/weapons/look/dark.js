/*! Open Historia — the Listening Dark, as it would look © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A shallow dish of black plates, open towards z, one across from its middle to its rim, with the ear it gathers for on three long legs before it.
import * as THREE from "three";
import { BEAM, BOX, hull, lights, many, plain, shared, workOf } from "../../works/real/kit.js";
import { sameDice } from "../../../../runtime/space/age/galaxyShape.js";

const ROWS = 15, deep = (r) => 0.26 * r * r - 0.18;
export const createDark = () => {
  const all = shared(), dice = sameDice(71), parts = [], leaves = [], beams = [], ribs = [], blocks = [], lamps = [], reds = [], step = 1 / (ROWS + 0.5);
  const black = hull(all, { paint: [0.075, 0.085, 0.105], rough: 0.36, metal: 0.5, plates: 30, seams: 0.8, both: true, grow: "length(o.xy) * .95", more: "{ float r_ = length(o.xy); c *= .55 + .9 * r_ * r_; own += vec3(.1, .2, .34) * exp(-r_ * r_ * 7.) * .3; }" }), steel = hull(all, { paint: [0.2, 0.21, 0.24], plates: 34, seams: 0.6, lamps: 2, grow: "length(o.xy) * .95" }), pale = hull(all, { paint: [0.44, 0.45, 0.47], plates: 40, seams: 0.5, grow: "length(o.xy) * .95" });
  // Six-sided plates, each square to the ear; a few are missing.
  for (let q = -ROWS; q <= ROWS; q += 1) for (let r = -ROWS; r <= ROWS; r += 1) { if (Math.abs(q + r) > ROWS) continue; const x = step * q * 0.985, y = step * 1.137 * (r + q / 2), d = Math.hypot(x, y); if (d > 0.985 || d < 0.05 || dice() < 0.012) continue; leaves.push({ at: [x, y, deep(d)], way: [-0.52 * x + (dice() - 0.5) * 0.09, -0.52 * y + (dice() - 0.5) * 0.09, 1], spin: Math.PI / 6, size: [step * 0.63, 0.006, step * 0.63] }); if (dice() < 0.045) lamps.push({ at: [x, y, deep(d) + 0.008], size: 0.012, tint: [0.55, 0.75, 1] }); }
  parts.push(many(new THREE.CylinderGeometry(1, 1, 1, 6), black, leaves));
  // Its back: ribs, rings and a hub; its rim.
  for (let n = 0; n < 24; n += 1) { const a = (n / 24) * Math.PI * 2, b = ((n + 1) / 24) * Math.PI * 2, at = (r, c = a, low = 0.03) => [Math.cos(c) * r, Math.sin(c) * r, deep(r) - low]; for (let k = 0; k < 8; k += 1) { const r = 0.06 + k * 0.1175, s = r + 0.1175; ribs.push({ at: at(r, a, 0.02), to: at(s, a, 0.02), thick: 0.004 }, { at: at(r, a, 0.02 + 0.09 * (1 - r)), to: at(s, a, 0.02 + 0.09 * (1 - s)), thick: 0.004 }, { at: at(r, a, 0.02), to: at(s, a, 0.02 + 0.09 * (1 - s)), thick: 0.0025 }); if (k % 2) ribs.push({ at: at(s), to: at(s, b), thick: 0.0032 }); } beams.push({ at: at(1, a, 0.012), to: at(1, b, 0.012), thick: 0.0125 }, { at: at(1.022, a, -0.012), to: at(1.022, b, -0.012), thick: 0.005 }); blocks.push({ at: at(1.012, a, 0), turn: [0, 0, a], size: [0.03, 0.07, 0.045] }); if (n % 4 === 0) reds.push({ at: at(1.03, a, -0.02), size: 0.05, tint: [1, 0.24, 0.16] }); }
  const hub = new THREE.CylinderGeometry(0.09, 0.16, 0.1, 12); hub.rotateX(-Math.PI / 2); hub.translate(0, 0, -0.25); parts.push(plain(hub, steel));
  for (let n = 0; n < 110; n += 1) { const a = dice() * 6.283, r = 0.16 * Math.sqrt(dice()); blocks.push({ at: [Math.cos(a) * r, Math.sin(a) * r, -0.29 - 0.03 * dice()], turn: [0, 0, a], size: [0.015 + 0.03 * dice(), 0.015 + 0.03 * dice(), 0.02 + 0.05 * dice()] }); }
  // The ear, and its legs: each two spars laced together.
  const high = 0.78; for (let n = 0; n < 3; n += 1) { const a = (n / 3) * Math.PI * 2 + Math.PI / 6, foot = new THREE.Vector3(Math.cos(a) * 0.9, Math.sin(a) * 0.9, deep(0.9)), top = new THREE.Vector3(Math.cos(a) * 0.05, Math.sin(a) * 0.05, high), side = new THREE.Vector3(-Math.sin(a), Math.cos(a), 0), at = (t, k) => foot.clone().lerp(top, t).addScaledVector(side, k * 0.022 * (1.15 - t)).toArray(); for (let k = 0; k < 22; k += 1) { const t = k / 22, s = (k + 1) / 22; for (const e of [-1, 1]) beams.push({ at: at(t, e), to: at(s, e), thick: 0.0036 }); beams.push({ at: at(t, k % 2 ? 1 : -1), to: at(s, k % 2 ? -1 : 1), thick: 0.0022 }); } blocks.push({ at: foot.toArray(), turn: [0, 0, a], size: [0.05, 0.07, 0.04] }); }
  for (const [r, low, z, h] of [[0.055, 0.075, high, 0.1], [0.09, 0.09, high + 0.03, 0.018], [0.036, 0.05, high + 0.09, 0.08]]) { const g = new THREE.CylinderGeometry(r, low, h, 18); g.rotateX(Math.PI / 2); g.translate(0, 0, z); parts.push(plain(g, pale)); }
  lamps.push({ at: [0, 0, high - 0.06], size: 0.12, tint: [0.45, 0.72, 1] }); reds.push({ at: [0, 0, high + 0.14], size: 0.05, tint: [1, 0.24, 0.16] });
  parts.push(many(BEAM(), pale, beams), many(BEAM(), steel, ribs), many(BOX(), steel, blocks), lights(all, lamps), lights(all, reds, { beats: 0.35 })); return workOf(all, parts);
};
