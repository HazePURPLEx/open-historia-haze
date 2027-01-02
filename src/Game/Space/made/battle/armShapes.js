/*! Open Historia — the Fate Engine's battles: mines, torpedoes, darts and drones © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import * as THREE from "three";
import { box, hullOf, tube } from "../../fly/shapes.js";

const HOT = [1, 0.62, 0.28], BLUE = [0.45, 0.74, 1];
// --- The shapes, made as the ships are (battle/models.js `bake`), so that the same light, shade and dirt lie on them.
const MINE = (the) => {
  const ball = new THREE.IcosahedronGeometry(0.62, 2); the.add(ball, "slate"); the.studs(ball, 90, 0.07, () => true, "ribs");
  for (const turn of [[0, 0, 0], [Math.PI / 2, 0, 0], [0, 0, Math.PI / 2]]) { const ring = new THREE.TorusGeometry(0.66, 0.055, 8, 26); ring.rotateX(turn[0]); ring.rotateY(turn[2]); the.add(ring, "burnt"); }
  const rows = []; for (const [x, y, z] of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1], ...[1, -1].flatMap((a) => [1, -1].flatMap((b) => [1, -1].map((c) => [a * 0.577, b * 0.577, c * 0.577])))]) rows.push({ at: [x * 0.55, y * 0.55, z * 0.55], to: [x * 1.12, y * 1.12, z * 1.12], thick: 0.085 }, { at: [x * 1.06, y * 1.06, z * 1.06], to: [x * 1.2, y * 1.2, z * 1.2], thick: 0.15 }); the.beams(rows, "steel");
};
const TORPEDO = (the) => {
  the.add(tube(0, 0, -1.7, 1.5, 0.36, 0.36, 22), "deck"); the.add(hullOf([{ z: -2.35, w: 0.06, top: 0.06, flat: 0.6, side: 0.03 }, { z: -2.15, w: 0.24, top: 0.24, flat: 0.55, side: 0.1 }, { z: -1.7, w: 0.37, top: 0.37, flat: 0.45, side: 0.16 }]), "orange");
  for (const z of [-1.62, -0.55, 0.75, 1.42]) the.add(tube(0, 0, z - 0.05, z + 0.05, 0.4, 0.4, 22), "ribs"); the.add(tube(0, 0, -1.35, -1.15, 0.372, 0.372, 22), "side"); the.add(box(0, 0.37, 0.1, 0.18, 0.1, 0.9), "dark"); the.add(box(0, -0.37, 0.1, 0.18, 0.1, 0.9), "dark");
  for (let n = 0; n < 4; n += 1) { const t = (n * Math.PI) / 2 + Math.PI / 4, fin = box(0, 0.6, 1.25, 0.05, 0.5, 0.62); fin.rotateZ(t); the.add(fin, "night"); } the.engine(0, 0, 1.5, 0.3, 1.1, HOT);
};
const DART = (the) => { the.add(tube(0, 0, -0.5, 0.45, 0.085, 0.085, 10), "missile"); the.add(tube(0, 0, -0.78, -0.5, 0.085, 0.012, 10), "orange"); for (let n = 0; n < 4; n += 1) { const fin = box(0, 0.15, 0.34, 0.02, 0.16, 0.2); fin.rotateZ((n * Math.PI) / 2); the.add(fin, "dark"); } };
// A drone: a flat wedge with two small engines and a gun under its nose.
const DRONE = (the) => {
  the.add(hullOf([{ z: -1.5, w: 0.1, top: 0.08, flat: 0.6, side: 0.04 }, { z: -0.4, w: 0.42, top: 0.2, flat: 0.55, side: 0.1 }, { z: 0.9, w: 0.5, top: 0.26, flat: 0.55, side: 0.14 }, { z: 1.2, w: 0.34, top: 0.18, flat: 0.55, side: 0.1 }]), "dark2");
  for (const s of [1, -1]) { const wing = box(s * 0.95, 0, 0.55, 1, 0.07, 0.72); the.add(wing, "side"); the.add(tube(s * 1.42, 0, -0.25, 1.05, 0.13, 0.13, 10), "steel"); the.engine(s * 0.24, 0, 1.2, 0.15, 0.9, BLUE); } the.add(tube(0, -0.2, -1.7, -0.2, 0.06, 0.06, 8), "steel"); the.lamp(0, 0.3, 0.3, 0.3, BLUE);
};
/** For createHulls (hulls.js): what each is made from. */
export const ARM_SHAPES = Object.freeze({ mine: { make: MINE }, torpedo: { make: TORPEDO }, dart: { make: DART }, drone: { make: DRONE } });
