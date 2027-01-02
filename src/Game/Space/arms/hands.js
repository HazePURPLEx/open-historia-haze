/*! Open Historia — the hands that hold a weapon, in the gloves and sleeves of a suit © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Millimetres from where the web of the thumb lies on the grip (models.js): x right, y up, z back. The right hand is the same on every weapon, as they all have
// the same grip; the left one holds from below, or wraps round the right.
import { Group, Mesh } from "three";
import { growing, limb, melt } from "./grown.js";
import { builder, KIND } from "./kit.js";

const P = (x, y, f) => [x, y, -f];
// A finger along its joints; the glove is a little thicker over each joint.
const finger = (joints, r) => { const bones = joints.slice(1).map((to, n) => limb(joints[n], to, r * (1.06 - n * 0.07), r * (0.97 - n * 0.07))); return (x, y, z) => bones.reduce((least, one) => melt(least, one(x, y, z), 3), 1e3); };
const RIGHT = {
  fingers: [
    finger([P(27, -16, -40), P(27, -16, -4), P(20, -15, 22), P(5, -15, 34)], 9),
    finger([P(29, -38, -48), P(28, -39, -4), P(11, -39, 17), P(-13, -39, 14), P(-22, -40, -4)], 9.6), finger([P(29, -57, -54), P(28, -58, -11), P(11, -58, 10), P(-13, -58, 7), P(-22, -59, -11)], 9.4), finger([P(27, -76, -60), P(26, -76, -19), P(10, -76, 3), P(-12, -76, 0), P(-20, -77, -16)], 8.6),
    finger([P(8, -22, -72), P(-16, -8, -58), P(-24, -5, -26), P(-21, -4, 0)], 10.6)],
  palm: [limb(P(24, -24, -52), P(16, -30, -86), 15, 18), limb(P(26, -46, -58), P(16, -46, -92), 14, 18), limb(P(24, -68, -66), P(16, -60, -94), 13, 17), limb(P(6, -24, -72), P(12, -44, -92), 15, 18)],
  wrist: [P(16, -48, -100), P(26, -66, -142)], arm: [P(30, -74, -150), P(92, -190, -430)], back: [1, 0, 0],
};
// From below: the palm under it, the fingers up its right side and the thumb up its left. 0 is where the weapon says a hand goes, on its underside.
const UNDER = {
  fingers: [-26, -7, 12, 30].map((f, n) => finger([P(-14, -13, f - 6), P(16, -12, f), P(31, 6, f + 3), P(28, 27, f + 5 + n)], n > 2 ? 9.2 : 9.8)).concat(finger([P(-22, -14, -26), P(-33, 0, -8), P(-32, 20, 12), P(-28, 32, 26)], 10.6)),
  palm: [limb(P(-14, -17, 28), P(-30, -24, -34), 13, 16), limb(P(-10, -17, 8), P(-28, -24, -42), 14, 17), limb(P(-8, -17, -20), P(-26, -25, -48), 14, 17)],
  wrist: [P(-34, -28, -52), P(-52, -46, -92)], arm: [P(-56, -52, -100), P(-150, -190, -340)], back: [0, -1, 0],
};
const BOTH = {
  fingers: [finger([P(-34, -30, -28), P(-27, -30, 14), P(-4, -31, 35), P(24, -32, 26), P(37, -34, 6)], 9.4), finger([P(-36, -50, -30), P(-28, -50, 8), P(-5, -50, 29), P(24, -51, 21), P(38, -53, 0)], 9.6), finger([P(-36, -69, -34), P(-28, -69, 0), P(-5, -69, 21), P(23, -70, 13), P(36, -72, -8)], 9.3), finger([P(-34, -86, -38), P(-27, -86, -8), P(-4, -86, 12), P(20, -87, 5), P(32, -88, -14)], 8.4), finger([P(-30, -24, -52), P(-34, -8, -28), P(-27, 2, 6), P(-22, 4, 34)], 10.4)],
  palm: [limb(P(-34, -32, -30), P(-34, -40, -78), 13, 17), limb(P(-36, -52, -34), P(-36, -54, -84), 13, 17), limb(P(-35, -74, -40), P(-36, -68, -86), 12, 16)],
  wrist: [P(-38, -56, -92), P(-52, -72, -134)], arm: [P(-56, -78, -142), P(-150, -190, -420)], back: [-1, 0, 0],
};
// What is sewn on the back of it: a guard over the knuckles, a plate on the hand, and a pad on the first two bones of each finger.
const padsOf = ({ joints }) => [limb(P(-31, 9, 23), P(-9, 12, 33), 8, 9), limb(P(-9, 12, 33), P(28, 11, 31), 9, 8.4), limb(P(-10, 11, -24), P(9, 12, -24), 12, 13), ...joints.slice(0, 4).flatMap((row, n) => [0, 1].map((k) => { const a = row[k], c = row[k + 1], d = a.map((v, i) => c[i] - v), ref = [0, 1, -0.6], along = d.reduce((sum, v, i) => sum + v * ref[i], 0) / d.reduce((sum, v) => sum + v * v, 0), up = ref.map((v, i) => v - d[i] * along), l = Math.hypot(...up), at = (t) => a.map((v, i) => v + d[i] * t + (up[i] / l) * (n === 3 ? 3.6 : 4.4)); return limb(at(k ? 0.24 : 0.36), at(0.74), n === 3 ? 6 : 6.8, n === 3 ? 5.6 : 6.3); }))];
// An empty left hand that goes out to something: flat and open to lay on it, or closing round it. 0 is the middle of the palm, which looks down; the fingers go forwards.
const freed = (row) => { const own = { ...row, fingers: row.joints.map((one, n) => finger(one, [9.2, 9.4, 9.1, 8.2, 10.4][n])) }; own.pads = padsOf(own); return own; };
const FREE = {
  open: freed({
    joints: [[P(28, 1, 34), P(33, 4, 66), P(35, 3, 92), P(36, -1, 112)], [P(9, 3, 38), P(11, 7, 75), P(12, 6, 104), P(12, 2, 126)], [P(-10, 2, 36), P(-12, 6, 71), P(-14, 5, 98), P(-15, 1, 118)], [P(-28, -1, 30), P(-34, 2, 56), P(-38, 1, 76), P(-41, -2, 92)], [P(26, -8, -32), P(46, -12, -6), P(60, -12, 20), P(68, -11, 40)]],
    palm: [limb(P(26, 0, 32), P(14, -3, -42), 13.5, 17), limb(P(8, 1, 36), P(6, -2, -46), 14, 18), limb(P(-11, 0, 34), P(-4, -2, -46), 13.5, 18), limb(P(-27, -2, 28), P(-12, -3, -42), 12.5, 17)],
    wrist: [P(0, -4, -52), P(-2, -7, -84)], arm: [P(-3, -8, -84), P(-46, -44, -430)], back: [0, 1, 0], reach: [[-62, -72, -142], [90, 34, 40]],
  }),
  grasp: freed({
    joints: [[P(28, 1, 34), P(33, -2, 66), P(33, -24, 82), P(30, -44, 74)], [P(9, 3, 38), P(11, 1, 74), P(11, -24, 92), P(10, -47, 82)], [P(-10, 2, 36), P(-12, -1, 70), P(-12, -25, 86), P(-10, -45, 75)], [P(-28, -1, 30), P(-33, -4, 54), P(-33, -24, 66), P(-29, -40, 55)], [P(26, -8, -32), P(42, -24, -4), P(40, -42, 22), P(30, -52, 42)]],
    palm: [limb(P(26, 0, 32), P(14, -3, -42), 13.5, 17), limb(P(8, 1, 36), P(6, -2, -46), 14, 18), limb(P(-11, 0, 34), P(-4, -2, -46), 13.5, 18), limb(P(-27, -2, 28), P(-12, -3, -42), 12.5, 17)],
    wrist: [P(0, -4, -52), P(-2, -7, -84)], arm: [P(-3, -8, -84), P(-46, -44, -430)], back: [0, 1, 0], reach: [[-62, -72, -142], [90, 34, 40]],
  }),
};
const lin = (hex) => [1, 3, 5].map((k) => (parseInt(hex.slice(k, k + 2), 16) / 255) ** 2.2), GLOVE = lin("#454a50"), PALM = lin("#1b1c1e"), PAD = lin("#222427"), mixed = (a, b, t) => a.map((v, k) => v + (b[k] - v) * t);
const SLEEVE = { color: "#8f8d85", rough: 0.92, metal: 0, kind: KIND.cloth, wear: 0 }, BAND = { color: "#a4542a", rough: 0.7, metal: 0, kind: KIND.polymer, wear: 0.3 };
const gloveOf = function* ({ fingers, palm, wrist, back, pads = null, reach = null }) {
  const wrists = limb(...wrist, 25, 25), far = (x, y, z) => { let d = 1e3; for (const one of palm) d = melt(d, one(x, y, z), 14); let f = 1e3; for (const one of fingers) f = melt(f, one(x, y, z), 1.6); const own = melt(melt(d, f, 7), wrists(x, y, z), 16); return pads ? melt(own, padded(x, y, z), 1.2) : own; }, padded = (x, y, z) => { let d = 1e3; for (const one of pads) d = Math.min(d, one(x, y, z)); return d; };
  const dress = (x, y, z, n) => { if (pads && padded(x, y, z) < 0.55) return { tint: PAD, stuff: [0.58, 0, KIND.polymer, 0] }; const t = Math.max(0, Math.min(1, (n[0] * back[0] + n[1] * back[1] + n[2] * back[2] + 0.35) / 0.3)); return { tint: mixed(PALM, GLOVE, t), stuff: [0.84, 0, t > 0.5 ? KIND.cloth : KIND.polymer, 0] }; };
  const lo = [0, 1, 2].map((k) => Math.min([-50, -104, -44][k], ...wrist.map((p) => p[k] - 28))), hi = [0, 1, 2].map((k) => Math.max([50, 44, 60][k], ...wrist.map((p) => p[k] + 28))); if (reach) for (let k = 0; k < 3; k += 1) { lo[k] = Math.min(lo[k], reach[0][k]); hi[k] = Math.max(hi[k], reach[1][k]); } return yield* growing(far, lo, hi, 2.6, dress, 0.001);
};
// The sleeve of the suit, in soft folds, and the ring where the glove locks on to it.
const sleeveOf = ({ arm }) => {
  const [a, c] = arm, d = a.map((v, k) => c[k] - v), long = Math.hypot(...d), w = d.map((v) => v / long), u = [w[2], 0, -w[0]], l = Math.hypot(...u), U = u.map((v) => v / l), V = [w[1] * U[2] - w[2] * U[1], w[2] * U[0] - w[0] * U[2], w[0] * U[1] - w[1] * U[0]], b = builder(), put = ([x, y, z]) => [0, 1, 2].map((k) => a[k] + U[k] * x + V[k] * y + w[k] * z);
  b.moved(put, (one) => { one.of("dark").turn([[-15, 26], [-14, 31], [-10, 33], [-3.5, 33]], { many: 40 }).turn([[3.5, 33], [10, 33], [12, 30], [12, 24]], { many: 40 }).of(BAND).turn([[-3.5, 32.6], [-3.5, 34], [3.5, 34], [3.5, 32.6]], { many: 40 }); });
  const AROUND = 44, ALONG = 64, at = (i, k) => { const t = 11 + (i / ALONG) * (long - 11), q = (k / AROUND) * Math.PI * 2, tight = Math.min(1, (t - 11) / 26), r = 30.5 + tight * 6 + t * 0.06 + tight * (1.3 * Math.sin(t * 0.085 + Math.sin(q + 1) * 1.9) + 0.9 * Math.sin(t * 0.17 - Math.sin(q * 2) * 2.2 + 1) + 1.6 * Math.sin(q * 2 + t * 0.012)); return put([Math.cos(q) * r, Math.sin(q) * r, t]); };
  const normal = (i, k) => { const p = at(i + 0.5, k), q = at(i - 0.5, k), r = at(i, k + 0.5), s = at(i, k - 0.5), e = p.map((v, m) => v - q[m]), f = r.map((v, m) => v - s[m]), n = [f[1] * e[2] - f[2] * e[1], f[2] * e[0] - f[0] * e[2], f[0] * e[1] - f[1] * e[0]], size = Math.hypot(...n); return n.map((v) => v / size); };
  const shape = b.net(SLEEVE, ALONG, AROUND, at, normal).done(); return shape;
};
/** { right, left: { under, both } }: each a group to hang on the weapon. */
// (To shape them takes a while, so it is done once: they are the same hands wherever he goes.)
const shaped = new Map(), shaping = function* (row) { if (shaped.has(row)) return; const glove = yield* gloveOf(row); yield; shaped.set(row, [glove, sleeveOf(row)]); }, shapesOf = (row) => { for (const work = shaping(row); !work.next().done;); return shaped.get(row); };
/** Shapes them ahead of time, one after the other, for whoever has a moment for it before he is on foot. */
export const readyHands = function* () { for (const row of [RIGHT, UNDER, BOTH, FREE.open, FREE.grasp]) { yield* shaping(row); yield; } };
/** Where the right sleeve begins, and the way it runs from there, in metres: for whoever bends the wrist. */
export const WRIST = Object.freeze({ at: RIGHT.arm[0].map((v) => v / 1000), way: RIGHT.arm[1].map((v, k) => v - RIGHT.arm[0][k]) });
export const createHands = (stuff) => {
  const own = [], hang = (row) => { const group = new Group(); for (const shape of shapesOf(row)) { const mesh = new Mesh(shape, stuff); own.push(shape); mesh.frustumCulled = false; mesh.receiveShadow = true; group.add(mesh); } return group; };
  return { right: hang(RIGHT), left: { under: hang(UNDER), both: hang(BOTH), /** (What is held in one hand.) */ none: new Group() }, dispose() { for (const one of own) one.dispose(); } };
};
/** The empty left hand: { open, grasp }, each a group; 0 is the middle of its palm. (first/reach.js moves it.) */
export const createFreeHand = (stuff) => Object.fromEntries(Object.entries(FREE).map(([name, row]) => { const group = new Group(); for (const shape of shapesOf(row)) { const mesh = new Mesh(shape, stuff); mesh.frustumCulled = false; mesh.receiveShadow = true; group.add(mesh); } return [name, group]; }));
