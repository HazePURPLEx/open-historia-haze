/*! Open Historia — how somebody sits, works and lies aboard: rows of numbers for the scene maker's bodies © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// As arms/gait.js, which has walking and standing. A row is from where they are, facing z; metres and radians. Pure.
import { AF, AO, ARM, AU, BEND, CL, CS, CT, ELB, FDIR, FING, FX, FY, FZ, HANDS, HX, HY, HZ, KNEE, LEAN, LEG, LIFT, NK, NN, NT, PALM, WSIDE } from "../../../SceneMaker/js/move/rig.js";

const RAD = Math.PI / 180, wave = (seconds, quick, off) => Math.sin(seconds * quick + off);
const hand = (x, k, [out, up, fwd], { elbow = 10, bend = 6, palm = 0, shape = "relaxed" } = {}) => { const i = ARM[k]; x[i + AO] = out; x[i + AU] = up; x[i + AF] = fwd; x[i + ELB] = elbow * RAD; x[i + PALM] = palm * RAD; x[i + BEND] = bend * RAD; x[i + WSIDE] = 0; HANDS[shape].forEach((v, n) => { x[i + FING + n] = v; }); };
const foot = (x, k, fx, fz, { up = 0, turn = 8, lift = 0, knee = 4 } = {}) => { const i = LEG[k], s = k ? -1 : 1; x[i + FX] = s * fx; x[i + FZ] = fz; x[i + FY] = up; x[i + FDIR] = s * turn * RAD; x[i + LIFT] = lift * RAD; x[i + KNEE] = knee * RAD; };
// (`looks`: whom they talk to stands there: how far round from where they face, in radians. Then they look up at him.)
const looks = (x, { seconds, luck, eyes = 0, nod = 0, looks: to = null }, wide = 1) => { if (to !== null) { x[NT] = -Math.max(-1.15, Math.min(1.15, to)) + wave(seconds, 0.6, luck * 5) * 2 * RAD; x[NN] = -x[LEAN] - x[CL] * 0.8 - 7 * RAD + wave(seconds, 0.9, luck * 13) * 1.5 * RAD; x[CL] += wave(seconds, 1.5, luck * 6) * 0.35 * RAD; return; } x[NT] = (wave(seconds, 0.33, luck * 31) * 16 * wide + eyes) * RAD; x[NN] = (wave(seconds, 0.47, luck * 13) * 4 * wide + nod) * RAD; x[NK] = wave(seconds, 0.21, luck * 7) * 2 * wide * RAD; x[CL] += wave(seconds, 1.5, luck * 6) * 0.35 * RAD; };
/** In a chair with their hands on what is before them (`hands`: "helm") or on their thighs. `seat`: how high it is. */
export const sits = (x, one, { wide }, seat, hands = "") => {
  const { seconds, luck } = one; x.fill(0); x[HY] = seat + 0.105; x[HZ] = -0.03; x[LEAN] = -4 * RAD; x[CL] = 3 * RAD; x[CS] = (luck - 0.5) * 4 * RAD; x[CT] = wave(seconds, 0.23, luck * 9) * 2 * RAD;
  for (let k = 0; k < 2; k += 1) { foot(x, k, wide + 0.05, 0.47 + (k ? 0.03 : 0), { turn: 9, knee: 8 }); if (hands === "helm") hand(x, k, [0.02, -0.4 + 0.012 * wave(seconds, 0.9, k * 2), 0.74], { elbow: 24, bend: 8, shape: "curled", palm: 10 }); else hand(x, k, [0.05, -0.68, 0.45], { elbow: 20, bend: 10 }); }
  looks(x, one, hands ? 0.7 : 1); return x;
};
/** On a low bench at ease, leaning forward with their arms on the table or back. */
export const eases = (x, one, body, seat) => { sits(x, one, body, seat); const over = one.luck > 0.5; x[LEAN] = (over ? 8 : -9) * RAD; x[CL] = (over ? 12 : 4) * RAD; for (let k = 0; k < 2; k += 1) hand(x, k, over ? [-0.18 + 0.1 * k, -0.42, 0.62] : [0.12 + 0.1 * k, -0.72, 0.34], { elbow: 34, bend: 6 }); looks(x, one, 1.2); return x; };
/** Standing, both hands busy with what is before them. */
export const works = (x, one, { stand, wide }) => {
  const { seconds, luck } = one; x.fill(0); x[HY] = stand * 0.992; x[HX] = 0.012 * wave(seconds, 0.6, luck * 5); x[LEAN] = 5 * RAD; x[CL] = 9 * RAD; x[CT] = wave(seconds, 0.7, luck * 8) * 5 * RAD;
  for (let k = 0; k < 2; k += 1) { foot(x, k, wide + 0.04, k ? -0.05 : 0.08, { turn: 11, knee: 6 }); hand(x, k, [-0.03 + 0.07 * wave(seconds, 1.3 + k * 0.5, luck * 9 + k), -0.5 + 0.05 * wave(seconds, 1.9, k * 2 + luck), 0.58 + 0.06 * wave(seconds, 1.1, k * 3 + luck)], { elbow: 14, bend: 2, shape: "curled" }); }
  x[NN] = 22 * RAD; x[NT] = wave(seconds, 0.5, luck * 12) * 9 * RAD; return x;
};
/** Standing with their arms folded. */
export const folds = (x, { stand, wide }, one) => { x.fill(0); x[HY] = stand * 0.996; x[HX] = 0.025; x[CS] = 3 * RAD; for (let k = 0; k < 2; k += 1) { foot(x, k, k ? wide : wide + 0.05, k ? -0.03 : 0.07, { turn: k ? 7 : 18, knee: k ? 3 : 10 }); hand(x, k, k ? [-0.36, -0.4, 0.4] : [-0.3, -0.48, 0.34], { elbow: 30, bend: 0, palm: 30 }); } looks(x, one, 1.2); return x; };
/** On their back on a bed, whose top is `seat` high; `rest`: how high the hips of a body lie on what is under it (rig.js). */
export const liesDown = (x, one, { stand, wide, body }, seat) => {
  const { seconds, luck } = one; x.fill(0); x[LEAN] = -90 * RAD; x[CL] = (4 + wave(seconds, 1.2, luck * 6) * 0.8) * RAD; x[NN] = 6 * RAD; x[NT] = (wave(seconds, 0.19, luck * 9) * 18) * RAD;
  for (let k = 0; k < 2; k += 1) { foot(x, k, wide + 0.05, stand * 1.03, { up: seat + 0.03, turn: 16, lift: -82, knee: 4 }); hand(x, k, k ? [-0.16, -0.62, 0.255] : [0.24, -0.92, 0.02], { elbow: 26, bend: 4 }); } x[HY] = seat + body.rest(x) - 0.085; return x;
};
