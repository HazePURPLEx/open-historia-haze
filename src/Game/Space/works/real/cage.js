/*! Open Historia — the Cage of Light, as it would look © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Row upon row of six-sided plates round a whole star, bright on the side they drink with and dark on the other; light comes out where they leave a gap.
import * as THREE from "three";
import { sameDice } from "../../../../runtime/space/age/galaxyShape.js";
import { BEAM, HEART, hull, leant, lights, many, shared, workOf } from "./kit.js";

const OUT = 2, ROWS = 41, OPEN = 0.93;

// Where it is still open: a few wide holes, as in anything this large that is never quite finished.
const HOLES = [[1.1, 0.5, 0.3], [2.5, -0.35, 0.22], [4.4, 0.15, 0.34], [5.6, -0.6, 0.26]], gone = (a, up) => HOLES.some(([b, w, r]) => Math.hypot(Math.atan2(Math.sin(a - b), Math.cos(a - b)) * Math.cos(up), up - w) < r);

export const createCage = () => {
  const all = shared(), dice = sameDice(214), rows = [[], []], ties = [[], []], step = (Math.PI * OPEN) / ROWS, plate = OUT * step * 0.6;
  for (let r = 0; r < ROWS; r += 1) {
    const up = -Math.PI * OPEN * 0.5 + step * (r + 0.5) - 0.06, wide = Math.cos(up), count = Math.max(5, Math.round((Math.PI * 2 * OUT * wide) / (plate * 1.8))), part = r % 2;
    for (let k = 0; k < count; k += 1) {
      const a = (k / count) * Math.PI * 2 + part * 0.5, way = [Math.cos(a) * wide, Math.sin(up), Math.sin(a) * wide], b = a + (Math.PI * 2) / count, on = OUT * 1.012;
      ties[part].push({ at: way.map((v) => v * on), to: [Math.cos(b) * wide * on, way[1] * on, Math.sin(b) * wide * on], thick: 0.003 });
      if (dice() > 0.07 && !gone(a, up)) rows[part].push({ at: way.map((v) => v * OUT), way, spin: Math.PI / 6 + (dice() - 0.5) * 0.05, size: [plate * 0.93, 0.012, plate * 0.93] });
    }
  }
  const inside = "if (dot(m, o) < 0.) { c = vec3(.95, .5, .17) * (.75 + .5 * tone) * (1. - .4 * shut); rough = .3; own = tint * vec3(1.2, .5, .12) * .34 * max(dot(f, toSun), 0.); } else own += vec3(1., .55, .2) * .05 * pow(1. - nv0, 2.);";
  const leaf = hull(all, { paint: [0.16, 0.17, 0.19], rough: 0.5, metal: 0.4, plates: 16, lamps: 5, round: true, bare: true, grow: "o.y * .25 + .5", more: `float nv0 = max(dot(f, v), 0.); ${inside}` }), tie = hull(all, { paint: [0.4, 0.36, 0.3], plates: 20, round: true, grow: "o.y * .25 + .5" });
  const shells = rows.map((list, n) => { const g = new THREE.Group(); g.add(many(new THREE.CylinderGeometry(1, 1, 1, 6), leaf, list), many(BEAM(), tie, ties[n])); return g; });
  return workOf(all, [HEART(), leant(shells, 0.75, 0, -0.32), lights(all, [{ at: [0, 0, 0], size: 4.2, tint: [0.3, 0.18, 0.08], when: 1 }], { heart: 3, wide: 0.9, over: true })], { moves: (seconds) => shells.forEach((g, n) => { g.rotation.y = ((n ? -1 : 1) * seconds) / 190; }) });
};
