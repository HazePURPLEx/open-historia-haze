/*! Open Historia — the hands that hold a weapon, in the gloves and sleeves of a suit © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Millimetres from where the web of the thumb lies on the grip (models.js): x right, y up, z back. The right hand is the same on every weapon, as they all have
// the same grip; the left one holds from below, or wraps round the right. A hold is told as handShape.js has it, always as a right hand's; scripts/space-age/arms/holds.mjs finds the ones that lie round a thing.
import { Group, Mesh } from "three";
import { gloved } from "./handShape.js";
import { builder, KIND } from "./kit.js";

export const RIGHT = { at: [19.3, -62.6, 123.3], turn: [18.5, -15.5, -83.4], arm: [70, -125, 270], fingers: [[24.3, -7.2, 15, 13.2], [50, 3.1, 64.7, 38.7], [54, 3.3, 58.5, 41.4], [54.7, -4.7, 49.3, 29.7]], thumb: [-10.5, 30.7, 60, 17, 26.7] };
// A whole fist round a handle, for what is swung or held in one hand: the sword, the scanner.
const FIST = { at: [15.5, -59.8, 128.8], turn: [14.3, -16.5, -85.6], arm: [70, -125, 270], fingers: [[27, -6.2, 72.1, 34.7], [47.8, 1.9, 63.1, 41.6], [48.6, 1.5, 60.1, 42.7], [45.6, -5.9, 53.3, 29.9]], thumb: [-12.3, 9.6, 17.7, 49.5, 21.2] };
// From below: the palm under it, the fingers up its right side and the thumb up its left. 0 is where the weapon says a hand goes, on its underside.
const UNDER = { left: true, at: [64.4, -33.7, 67.9], turn: [-1.2, 27.8, 206.5], arm: [90, -200, 170], fingers: [[16.8, -12.1, 22.9, 49.4], [37.9, 0.4, 34.7, 59.3], [51.1, 12, 29.9, 50.4], [65.8, 12, 16.8, 16.1]], thumb: [-9.4, -32, -39.8, -0.1, -8] };
const BOTH = { left: true, at: [67.4, -54.4, 98.5], turn: [4.5, 0, -89.7], arm: [100, -130, 270], fingers: [[50.9, -12, 17.8, 25.4], [63.5, 4, 16.9, 25.4], [69.1, 0.1, 7, 18.8], [73.8, -7.3, 1.2, 11.2]], thumb: [16.2, -8.7, -5.6, 13.7, 6.6] };
// An empty left hand that goes out to something: flat and open to lay on it, or closing round it. 0 is the middle of the palm, which looks down; the fingers go forwards.
const FREE = {
  open: { left: true, at: [0, 10, 52], turn: [0, 0, 0], arm: [43, -36, 346], fingers: [[2, -8, 2, 1], [2, -2, 2, 1], [3, 4, 2, 1], [4, 11, 3, 1]], thumb: [0, 8, 0, 4, 2] },
  grasp: { left: true, at: [0, 10, 52], turn: [0, 0, 0], arm: [43, -36, 346], fingers: [[46, -3, 52, 30], [50, 0, 56, 32], [54, 3, 58, 34], [58, 6, 56, 32]], thumb: [18, -14, 10, 26, 30] },
};
const SLEEVE = { color: "#8f8d85", rough: 0, metal: -5, kind: KIND.glove, wear: 1 }, BAND = { color: "#a4542a", rough: 0.7, metal: 0, kind: KIND.polymer, wear: 0.3 };
// Where the sleeve begins and ends: a little way up the arm from the wrist.
const armOf = ({ at, arm, left }) => { const l = Math.hypot(...arm), side = left ? -1 : 1; return [22, 330].map((far) => at.map((v, k) => (v + (arm[k] / l) * far) * (k ? 1 : side))); };
// The sleeve of the suit, in soft folds, and the ring where the glove locks on to it.
const sleeveOf = (row) => {
  const [a, c] = armOf(row), d = a.map((v, k) => c[k] - v), long = Math.hypot(...d), w = d.map((v) => v / long), u = [w[2], 0, -w[0]], l = Math.hypot(...u), U = u.map((v) => v / l), V = [w[1] * U[2] - w[2] * U[1], w[2] * U[0] - w[0] * U[2], w[0] * U[1] - w[1] * U[0]], b = builder(), put = ([x, y, z]) => [0, 1, 2].map((k) => a[k] + U[k] * x + V[k] * y + w[k] * z);
  b.moved(put, (one) => { one.of("dark").turn([[-15, 26], [-14, 31], [-10, 33], [-3.5, 33]], { many: 40 }).turn([[3.5, 33], [10, 33], [12, 30], [12, 24]], { many: 40 }).of(BAND).turn([[-3.5, 32.6], [-3.5, 34], [3.5, 34], [3.5, 32.6]], { many: 40 }); });
  const AROUND = 44, ALONG = 64, at = (i, k) => { const t = 11 + (i / ALONG) * (long - 11), q = (k / AROUND) * Math.PI * 2, tight = Math.min(1, (t - 11) / 26), r = 30.5 + tight * 6 + t * 0.06 + tight * (1.3 * Math.sin(t * 0.085 + Math.sin(q + 1) * 1.9) + 0.9 * Math.sin(t * 0.17 - Math.sin(q * 2) * 2.2 + 1) + 1.6 * Math.sin(q * 2 + t * 0.012)); return put([Math.cos(q) * r, Math.sin(q) * r, t]); };
  const normal = (i, k) => { const p = at(i + 0.5, k), q = at(i - 0.5, k), r = at(i, k + 0.5), s = at(i, k - 0.5), e = p.map((v, m) => v - q[m]), f = r.map((v, m) => v - s[m]), n = [f[1] * e[2] - f[2] * e[1], f[2] * e[0] - f[0] * e[2], f[0] * e[1] - f[1] * e[0]], size = Math.hypot(...n); return n.map((v) => v / size); };
  const shape = b.net(SLEEVE, ALONG, AROUND, at, normal).done();
  // (Its cloth is drawn as the glove's is: by where each point lies.)
  const { position, tint, stuff } = shape.attributes; for (let n = 0; n < position.count; n += 1) if (Math.round(stuff.getZ(n)) === KIND.glove) { tint.setXYZ(n, position.getX(n) * 10, position.getY(n) * 10, position.getZ(n) * 10); stuff.setXYZW(n, 0, -5, KIND.glove, 1); } return shape;
};
/** { right, fist, left: { under, both } }: each a group to hang on the weapon. */
// (To shape them takes a while, so it is done once: they are the same hands wherever he goes.)
const shaped = new Map(), shaping = function* (row) { if (shaped.has(row)) return; const glove = yield* gloved(row, row); yield; shaped.set(row, [glove, sleeveOf(row)]); }, shapesOf = (row) => { for (const work = shaping(row); !work.next().done;); return shaped.get(row); };
/** Shapes them ahead of time, one after the other, for whoever has a moment for it before he is on foot. */
export const readyHands = function* () { for (const row of [RIGHT, FIST, UNDER, BOTH, FREE.open, FREE.grasp]) { yield* shaping(row); yield; } };
/** Where the sleeve of the fist begins, and the way it runs from there, in metres: for whoever bends the wrist. */
export const WRIST = Object.freeze({ at: armOf(FIST)[0].map((v) => v / 1000), way: FIST.arm });
export const createHands = (stuff) => {
  const own = [], hang = (row) => { const group = new Group(); for (const shape of shapesOf(row)) { const mesh = new Mesh(shape, stuff); own.push(shape); mesh.frustumCulled = false; mesh.receiveShadow = true; group.add(mesh); } return group; };
  return { right: hang(RIGHT), fist: hang(FIST), left: { under: hang(UNDER), both: hang(BOTH), /** (What is held in one hand.) */ none: new Group() }, dispose() { for (const one of own) one.dispose(); } };
};
/** The empty left hand: { open, grasp }, each a group; 0 is the middle of its palm. (first/reach.js moves it.) */
export const createFreeHand = (stuff) => Object.fromEntries(Object.entries(FREE).map(([name, row]) => { const group = new Group(); for (const shape of shapesOf(row)) { const mesh = new Mesh(shape, stuff); mesh.frustumCulled = false; mesh.receiveShadow = true; group.add(mesh); } return [name, group]; }));
