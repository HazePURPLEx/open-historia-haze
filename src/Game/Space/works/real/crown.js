/*! Open Historia — the Crown, as it would look © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A band round a star with spires standing on it, each as long as a world is wide and lit at its point; the band's inner side is a line of light.
import * as THREE from "three";
import { BEAM, HEART, hull, leant, lights, many, plain, shared, workOf } from "./kit.js";

const OUT = 1.75, SPIRES = 12;
const around = (many_, take) => Array.from({ length: many_ }, (_, n) => take((n / many_) * Math.PI * 2, n));

export const createCrown = () => {
  const all = shared(), grow = "atan(o.z, o.x) / 6.2832 + .5", gold = hull(all, { paint: [0.62, 0.47, 0.27], rough: 0.36, metal: 0.75, plates: 24, lamps: 14, round: true, grow }), pale = hull(all, { paint: [0.6, 0.57, 0.52], rough: 0.36, metal: 0.5, plates: 30, lamps: 10, round: true, grow }), line = hull(all, { paint: [0.3, 0.3, 0.3], glows: [1.6, 1.35, 0.95], seams: 0.2, round: true, grow });
  const band = [[0.965, -0.05], [1.0, -0.075], [1.03, -0.05], [1.035, 0.03], [1.015, 0.06], [0.975, 0.06], [0.965, -0.05]].map(([r, y]) => new THREE.Vector2(r * OUT, y * 1.3)), parts = [plain(new THREE.LatheGeometry(band, 256), gold)];
  for (const [r, y, thick] of [[0.962, 0.02, 0.009], [1.036, -0.02, 0.005]]) { const g = new THREE.TorusGeometry(r * OUT, thick, 8, 256); g.rotateX(Math.PI / 2); g.translate(0, y, 0); parts.push(plain(g, line)); }
  const high = (n) => (n % 3 === 0 ? 1.15 : n % 3 === 1 ? 0.66 : 0.74), spire = new THREE.LatheGeometry([[0.055, 0], [0.06, 0.03], [0.04, 0.06], [0.046, 0.16], [0.05, 0.3], [0.034, 0.42], [0.04, 0.44], [0.026, 0.47], [0.019, 0.66], [0.009, 0.86], [0.002, 1]].map(([r, y]) => new THREE.Vector2(r, y)), 24);
  parts.push(many(spire, pale, around(SPIRES, (a, n) => ({ at: [Math.cos(a) * OUT, 0.06, Math.sin(a) * OUT], size: [0.55 + 0.75 * high(n), high(n), 0.55 + 0.75 * high(n)] }))));
  // Stays from each spire down to the band.
  parts.push(many(BEAM(), gold, around(SPIRES, (a, n) => [-1, 1].map((way) => ({ at: [Math.cos(a) * OUT, high(n) * 0.44, Math.sin(a) * OUT], to: [Math.cos(a + way * 0.2) * OUT, 0.07, Math.sin(a + way * 0.2) * OUT], thick: 0.0045 }))).flat()));
  parts.push(lights(all, around(SPIRES, (a, n) => ({ at: [Math.cos(a) * OUT, high(n) + 0.06, Math.sin(a) * OUT], size: n % 3 ? 0.13 : 0.24, tint: [1.15, 1, 0.75], when: 1 })), { beats: 0.12 }));
  const it = new THREE.Group(); it.add(...parts); return workOf(all, [HEART(), leant([it], 0.36, 0, -0.1)], { moves: (seconds) => { it.rotation.y = 0.2 + seconds / 220; } });
};
