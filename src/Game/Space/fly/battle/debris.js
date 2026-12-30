/*! Open Historia — what flies off a ship that is hit, and the missiles that hit it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Made by models.js as the ships are, each about one across: a torn plate with its ribs, a length of frame, a lump of what was inside. scene.js throws them about.
import * as THREE from "three";
import { sameDice } from "../../../../runtime/space/age/galaxyShape.js";
import { box, hullOf, tube } from "../shapes.js";

// A sheet with a ragged edge, bent, and thick enough to have one.
const torn = (dice, wide, high, bend, thick = 0.05) => {
  const round = 13, edge = Array.from({ length: round }, (_, n) => { const a = (n / round) * Math.PI * 2, square = 1 / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a))), r = Math.min(1.25, square) * (0.62 + 0.42 * dice()); return [Math.cos(a) * r * wide, Math.sin(a) * r * high]; }), lift = (x, y) => bend * (x * x * 0.9 + x * y * 0.5), out = [], tri = (...all) => { for (const v of all) out.push(...v); }, at = ([x, y], k) => [x, y, lift(x, y) + k * thick];
  for (let n = 0; n < round; n += 1) { const a = edge[n], b = edge[(n + 1) % round], a2 = [a[0] * 0.5, a[1] * 0.5], b2 = [b[0] * 0.5, b[1] * 0.5]; for (const k of [1, -1]) { const p = [at([0, 0], k), at(a2, k), at(b2, k), at(a, k), at(b, k)], add = (i, j, l) => (k > 0 ? tri(p[i], p[j], p[l]) : tri(p[i], p[l], p[j])); add(0, 1, 2); add(1, 3, 4); add(1, 4, 2); } tri(at(a, 1), at(a, -1), at(b, -1)); tri(at(a, 1), at(b, -1), at(b, 1)); }
  const shape = new THREE.BufferGeometry(); shape.setAttribute("position", new THREE.BufferAttribute(new Float32Array(out), 3)); shape.computeVertexNormals(); return shape;
};
export const DEBRIS = Object.freeze({
  plate: { make: (the) => { const dice = sameDice(31); the.add(torn(dice, 0.95, 0.7, 0.28), "hull"); for (const y of [-0.32, 0.02, 0.34]) the.beams([{ at: [-0.6, y, 0.02], to: [0.05, y, -0.07], thick: 0.05 }, { at: [0.05, y, -0.07], to: [0.62, y, 0.03], thick: 0.05 }], "ribs"); the.beams([{ at: [-0.05, -0.55, -0.09], to: [0.02, 0.75, -0.1], thick: 0.035 }], "steel"); } },
  frame: { make: (the) => { const dice = sameDice(8), rows = [], put = (at, to, thick) => rows.push({ at, to, thick }), k = [[-0.2, -0.16], [0.2, -0.16], [0.2, 0.16], [-0.2, 0.16]]; k.forEach(([x, y], n) => { put([x, y, -1 + 0.5 * dice()], [x + 0.08 * dice(), y, 1 - 0.7 * dice()], 0.05); for (let z = -0.6; z < 0.5; z += 0.42) { const [u, v] = k[(n + 1) % 4]; put([x, y, z], [u, v, z], 0.035); if (dice() < 0.7) put([x, y, z], [u, v, z + 0.42], 0.025); } }); the.beams(rows, "ribs"); the.add(torn(dice, 0.34, 0.5, 0.5, 0.03).translate(0.1, 0.24, -0.2), "under"); } },
  lump: { make: (the) => { const dice = sameDice(5); the.add(hullOf([{ z: -0.5, w: 0.3, top: 0.25, low: -0.2, flat: 0.6 }, { z: -0.1, w: 0.46, top: 0.36, low: -0.34, flat: 0.7 }, { z: 0.42, w: 0.34, top: 0.3, low: -0.3, flat: 0.6 }]), "burnt"); the.add(tube(0.3, 0.22, -0.75, 0.55, 0.09, 0.09, 8), "steel"); the.add(tube(-0.2, 0.36, -0.5, 0.8, 0.05, 0.05, 6), "ribs"); the.add(torn(dice, 0.55, 0.42, -0.5).translate(-0.1, -0.1, 0.34), "slate"); the.add(box(-0.34, 0, 0.1, 0.3, 0.44, 0.5), "ribs"); } },
  // A missile, two lengths long: a dark nose, a white body with a band, four fins and its nozzle.
  rocket: { make: (the) => { the.add(tube(0, 0, -0.62, 0.8, 0.095, 0.095, 12), "pale"); the.add(tube(0, 0, -1.02, -0.62, 0.02, 0.095, 12), "dark"); the.add(tube(0, 0, -0.42, -0.34, 0.099, 0.099, 12), "rust"); the.add(tube(0, 0, 0.8, 0.95, 0.07, 0.085, 12), "steel"); for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { the.add(box(x * 0.18, y * 0.18, 0.62, x ? 0.18 : 0.02, y ? 0.18 : 0.02, 0.3), "dark"); the.add(box(x * 0.14, y * 0.14, -0.1, x ? 0.1 : 0.015, y ? 0.1 : 0.015, 0.22), "pale"); } } },
});
export const SCRAPS = ["plate", "plate", "frame", "lump"];
