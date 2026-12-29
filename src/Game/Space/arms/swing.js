/*! Open Historia — how a blade is swung in the hand: from right to left, and back again © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Pure sums. A stroke is a curve through three spots, for his fist and for the way the blade points; the edge always leads. Metres, as he sees it: x to the right, y up, -z ahead.
import { Matrix4, Quaternion, Vector3 } from "three";
import { FIST, LEAN } from "./blades.js";

// Three spots of a stroke from right to left: { the fist, the way the blade points }.
const RIGHT = [[0.3, -0.13, -0.46], [0.42, 0.84, -0.28]], AHEAD = [[0.1, -0.15, -0.58], [0.16, 0.34, -0.92]], LEFT = [[-0.2, -0.26, -0.46], [-0.9, 0.06, -0.42]];
// How he holds it when he does nothing: beside him, the point up and a little ahead and inwards.
const REST = [[0.23, -0.235, -0.43], [-0.2, 0.86, -0.46], [-0.12, -0.44, -0.88]];
export const CUTS = Object.freeze({ from: 0.14, to: 0.54, rest: 0.7 });
const smooth = (t) => { const k = Math.max(0, Math.min(1, t)); return k * k * (3 - 2 * k); };
const curve = (k, u) => [0, 1, 2].map((c) => { const a = RIGHT[k][c], b = LEFT[k][c], m = 2 * AHEAD[k][c] - (a + b) / 2; return a * (1 - u) ** 2 + 2 * u * (1 - u) * m + b * u * u; });
const x = new Vector3(), b = new Vector3(), e = new Vector3(), next = new Vector3(), m = new Matrix4(), own = new Matrix4().makeBasis(new Vector3(1, 0, 0), new Vector3(0, Math.cos(LEAN), -Math.sin(LEAN)), new Vector3(0, -Math.sin(LEAN), -Math.cos(LEAN))).transpose();
/** The turn that points a blade (blades.js) along `way` with its edge towards `edge`. */
const turned = (way, edge, out) => { b.set(...way).normalize(); e.set(...edge); e.addScaledVector(b, -e.dot(b)).normalize(); x.crossVectors(e, b); return out.setFromRotationMatrix(m.makeBasis(x, b, e).multiply(own)); };
const still = turned(REST[1], REST[2], new Quaternion()), q = new Quaternion();
/** Where fist and blade are at a moment of a stroke (shooter.js: `stroke` 0 to 1, `side`): writes `fist` and `turn`. */
export const swungAt = (stroke, side, fist, turn) => {
  const { from, to, rest } = CUTS, u_ = smooth((stroke - from) / (to - from)), u = side > 0 ? u_ : 1 - u_, w = stroke >= 1 ? 0 : smooth(stroke / from) * (1 - smooth((stroke - rest) / (1 - rest))), at = curve(0, u), way = curve(1, u), d = 0.02 * side; next.set(...curve(1, u + d)).normalize(); b.set(...way).normalize(); const edge = next.sub(b).toArray();
  turned(way, edge, q); turn.copy(still).slerp(q, w); fist.set(...at.map((v, k) => REST[0][k] + (v - REST[0][k]) * w)); return w;
};
/** Where the middle of his fist is on the weapon, in metres. */
export const FIST_AT = Object.freeze([0, FIST[1] / 1000, -FIST[0] / 1000]);
