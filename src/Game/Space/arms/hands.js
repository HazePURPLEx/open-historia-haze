/*! Open Historia — the hands that hold a weapon, in the gloves and sleeves of a suit © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Millimetres from where the web of the thumb lies on the grip (models.js): x right, y up, z back. The right hand is the same on every weapon, as they all have
// the same grip; the left one holds from below, or wraps round the right. A hold is told as handShape.js has it, always as a right hand's; scripts/space-age/arms/holds.mjs finds the ones that lie round a thing.
import { Group, Mesh } from "three";
import { gloved } from "./handShape.js";
import { builder, KIND } from "./kit.js";

export const RIGHT = { at: [25.5, -54.8, 125.2], turn: [11.9, -14.2, -83.3], arm: [70, -125, 270], fingers: [[35.7, -12, 10, 34.1], [52.7, 9.2, 45.2, 60.3], [58, 9.3, 42.6, 59.2], [67, 3.4, 29.9, 13.7]], thumb: [-14.3, -24.5, 9.7, 22, 51.5] };
// From below: the palm under it, the fingers up its right side and the thumb up its left. 0 is where the weapon says a hand goes, on its underside.
const UNDER = { left: true, at: [59.3, -34.4, 65.6], turn: [-4.6, 43.7, 183.3], arm: [95, -140, 240], fingers: [[35.8, -12.1, 29.4, 41.9], [56.6, 0.7, 32.2, 24.2], [67.2, 12, 23.5, 28], [88.1, -4.3, 12.9, 0]], thumb: [17.1, -7.8, 23.9, -0.1, -8.1] };
const BOTH = { left: true, at: [59.3, -64.9, 93.9], turn: [5.9, -2.3, -89.4], arm: [100, -130, 270], fingers: [[55.3, -12.1, 19.9, 32.6], [72, 7.4, 16.7, 27.6], [79, 10.1, 12.4, 20], [88, -0.1, 4.6, 2.3]], thumb: [34, -9.8, 17.8, 9.7, 18.6] };
// An empty left hand that goes out to something: flat and open to lay on it, or closing round it. 0 is the middle of the palm, which looks down; the fingers go forwards.
const FREE = {
  open: { left: true, at: [0, 10, 52], turn: [0, 0, 0], arm: [43, -36, 346], fingers: [[6, -6, 12, 8], [8, -1, 14, 8], [10, 4, 16, 10], [12, 9, 18, 10]], thumb: [0, 8, 0, 12, 10] },
  grasp: { left: true, at: [0, 10, 52], turn: [0, 0, 0], arm: [43, -36, 346], fingers: [[46, -3, 52, 30], [50, 0, 56, 32], [54, 3, 58, 34], [58, 6, 56, 32]], thumb: [18, -14, 10, 26, 30] },
};
const SLEEVE = { color: "#8f8d85", rough: 0.92, metal: 0, kind: KIND.cloth, wear: 0 }, BAND = { color: "#a4542a", rough: 0.7, metal: 0, kind: KIND.polymer, wear: 0.3 };
// Where the sleeve begins and ends: a little way up the arm from the wrist.
const armOf = ({ at, arm, left }) => { const l = Math.hypot(...arm), side = left ? -1 : 1; return [22, 330].map((far) => at.map((v, k) => (v + (arm[k] / l) * far) * (k ? 1 : side))); };
// The sleeve of the suit, in soft folds, and the ring where the glove locks on to it.
const sleeveOf = (row) => {
  const [a, c] = armOf(row), d = a.map((v, k) => c[k] - v), long = Math.hypot(...d), w = d.map((v) => v / long), u = [w[2], 0, -w[0]], l = Math.hypot(...u), U = u.map((v) => v / l), V = [w[1] * U[2] - w[2] * U[1], w[2] * U[0] - w[0] * U[2], w[0] * U[1] - w[1] * U[0]], b = builder(), put = ([x, y, z]) => [0, 1, 2].map((k) => a[k] + U[k] * x + V[k] * y + w[k] * z);
  b.moved(put, (one) => { one.of("dark").turn([[-15, 26], [-14, 31], [-10, 33], [-3.5, 33]], { many: 40 }).turn([[3.5, 33], [10, 33], [12, 30], [12, 24]], { many: 40 }).of(BAND).turn([[-3.5, 32.6], [-3.5, 34], [3.5, 34], [3.5, 32.6]], { many: 40 }); });
  const AROUND = 44, ALONG = 64, at = (i, k) => { const t = 11 + (i / ALONG) * (long - 11), q = (k / AROUND) * Math.PI * 2, tight = Math.min(1, (t - 11) / 26), r = 30.5 + tight * 6 + t * 0.06 + tight * (1.3 * Math.sin(t * 0.085 + Math.sin(q + 1) * 1.9) + 0.9 * Math.sin(t * 0.17 - Math.sin(q * 2) * 2.2 + 1) + 1.6 * Math.sin(q * 2 + t * 0.012)); return put([Math.cos(q) * r, Math.sin(q) * r, t]); };
  const normal = (i, k) => { const p = at(i + 0.5, k), q = at(i - 0.5, k), r = at(i, k + 0.5), s = at(i, k - 0.5), e = p.map((v, m) => v - q[m]), f = r.map((v, m) => v - s[m]), n = [f[1] * e[2] - f[2] * e[1], f[2] * e[0] - f[0] * e[2], f[0] * e[1] - f[1] * e[0]], size = Math.hypot(...n); return n.map((v) => v / size); };
  const shape = b.net(SLEEVE, ALONG, AROUND, at, normal).done(); return shape;
};
/** { right, left: { under, both } }: each a group to hang on the weapon. */
// (To shape them takes a while, so it is done once: they are the same hands wherever he goes.)
const shaped = new Map(), shaping = function* (row) { if (shaped.has(row)) return; const glove = yield* gloved(row, row); yield; shaped.set(row, [glove, sleeveOf(row)]); }, shapesOf = (row) => { for (const work = shaping(row); !work.next().done;); return shaped.get(row); };
/** Shapes them ahead of time, one after the other, for whoever has a moment for it before he is on foot. */
export const readyHands = function* () { for (const row of [RIGHT, UNDER, BOTH, FREE.open, FREE.grasp]) { yield* shaping(row); yield; } };
/** Where the right sleeve begins, and the way it runs from there, in metres: for whoever bends the wrist. */
export const WRIST = Object.freeze({ at: armOf(RIGHT)[0].map((v) => v / 1000), way: RIGHT.arm });
export const createHands = (stuff) => {
  const own = [], hang = (row) => { const group = new Group(); for (const shape of shapesOf(row)) { const mesh = new Mesh(shape, stuff); own.push(shape); mesh.frustumCulled = false; mesh.receiveShadow = true; group.add(mesh); } return group; };
  return { right: hang(RIGHT), left: { under: hang(UNDER), both: hang(BOTH), /** (What is held in one hand.) */ none: new Group() }, dispose() { for (const one of own) one.dispose(); } };
};
/** The empty left hand: { open, grasp }, each a group; 0 is the middle of its palm. (first/reach.js moves it.) */
export const createFreeHand = (stuff) => Object.fromEntries(Object.entries(FREE).map(([name, row]) => { const group = new Group(); for (const shape of shapesOf(row)) { const mesh = new Mesh(shape, stuff); mesh.frustumCulled = false; mesh.receiveShadow = true; group.add(mesh); } return [name, group]; }));
