/*! Open Historia — how somebody walks, runs, gasps and falls: rows of numbers for the scene maker's bodies © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A row is what SceneMaker/js/move/rig.js poses a body by: metres and radians, here from where they stand, facing z. Pure.
import { AF, AO, ARM, AU, BEND, CL, CS, CT, ELB, FDIR, FING, FX, FY, FZ, HANDS, HX, HY, HZ, KNEE, LEAN, LEG, LIFT, NK, NN, NT, PALM, ROLL, SIZE, TILT, WSIDE, YAW } from "../../../SceneMaker/js/move/rig.js";

const RAD = Math.PI / 180, ANGLES = [YAW, LEAN, ROLL, TILT, CT, CL, CS, NT, NN, NK], mix = (a, b, t) => a + (b - a) * t, soft = (t) => { const k = Math.min(1, Math.max(0, t)); return k * k * (3 - 2 * k); };
/** Where a hand is: [to the side, up, forward] from its shoulder, in lengths of the arm. */
export const hand = (x, k, [out, up, fwd], { elbow = 4, bend = 4, palm = 0, shape = "relaxed" } = {}) => { const i = ARM[k]; x[i + AO] = out; x[i + AU] = up; x[i + AF] = fwd; x[i + ELB] = elbow * RAD; x[i + PALM] = palm * RAD; x[i + BEND] = bend * RAD; x[i + WSIDE] = 0; HANDS[shape].forEach((v, n) => { x[i + FING + n] = v; }); };
const foot = (x, k, fx, fz, { up = 0, turn = 7, lift = 0, knee = 4 } = {}) => { const i = LEG[k], s = k ? -1 : 1; x[i + FX] = s * fx; x[i + FZ] = fz; x[i + FY] = up; x[i + FDIR] = s * turn * RAD; x[i + LIFT] = lift * RAD; x[i + KNEE] = knee * RAD; };
/** Metres they go in one round of both feet, at a speed. */
export const strideOf = (speed) => 0.6 + 0.55 * speed;
/** Standing, walking or running. `one`: { speed, step: rounds of both feet so far, seconds, luck, gasps: 0 to 1 }; `body`: { stand, wide }. */
export const goes = (x, one, { stand, wide }) => {
  const { speed, seconds, luck, gasps = 0 } = one, go = soft(speed / 0.5), run = soft((speed - 2) / 1.6), part = mix(0.62, 0.36, run), long = strideOf(speed) * part, calm = 1 - go, turn = one.step * Math.PI * 2; x.fill(0);
  for (let k = 0; k < 2; k += 1) {
    const p = (((one.step + k / 2) % 1) + 1) % 1; let z, up = 0, lift;
    if (p < part) { const u = p / part; z = long * (0.5 - u); lift = u < 0.16 ? -15 * (1 - u / 0.16) * (1 - run * 0.6) : u > 0.55 ? ((u - 0.55) / 0.45) ** 1.6 * mix(34, 44, run) : 0; }
    else { const w = (p - part) / (1 - part); z = long * (soft(w) - 0.5); up = Math.sin(Math.PI * w ** 0.8) * mix(0.085, 0.34, run); lift = mix(mix(36, 74, run), -15, soft(w * 1.05)); }
    foot(x, k, mix(k ? wide + 0.012 : wide + 0.03, wide * mix(0.85, 0.5, run), go), mix(k ? -0.02 : 0.06, z, go), { up: up * go, lift: lift * go, turn: mix(k ? 7 : 16, 6, go), knee: mix(k ? 4 : 9, 2, go) });
    const swing = Math.cos((p * 2 + 1) * Math.PI), walks = [0.13, -0.93, 0.05 + swing * 0.27], runs = [0.09, -0.52 + swing * 0.1, 0.3 + swing * 0.34], hangs = [0.12, -0.95, 0.12 + 0.015 * Math.sin(seconds * 0.9 + luck * 9 + k)];
    hand(x, k, hangs.map((v, n) => mix(v, mix(walks[n], runs[n], run), go)), { elbow: 5, bend: 4, shape: run > 0.5 ? "curled" : "relaxed" });
  }
  const sway = Math.sin(seconds * 0.55 + luck * 20) * calm, breath = Math.sin(seconds * mix(1.6, 5, Math.max(run, gasps)) + luck * 6);
  x[HX] = 0.03 * sway + Math.sin(turn) * 0.018 * go * (1 - run * 0.5); x[HY] = stand * mix(0.998, mix(0.975, 0.93, run), go) - Math.cos(turn * 2) * mix(0.014, -0.035, run) * go; x[YAW] = Math.sin(turn) * 5 * RAD * go; x[TILT] = (-3.5 * calm + Math.cos(turn) * 3 * go) * RAD; x[LEAN] = mix(0, mix(1.5, 9, run), go) * RAD;
  x[CT] = -Math.sin(turn) * mix(9, 13, run) * RAD * go; x[CL] = (1 + run * 5 + breath * mix(0.35, 1.6, Math.max(run, gasps))) * RAD; x[CS] = (3.5 * calm + sway * 1.5) * RAD; x[NT] = (Math.sin(seconds * 0.31 + luck * 31) * 22 * calm - x[CT] / RAD * 0.6) * RAD; x[NN] = (Math.sin(seconds * 0.43 + luck * 13) * 4 * calm - run * 7) * RAD; x[NK] = -2 * calm * RAD;
  // Out of breath: bent forward, a hand at the throat.
  if (gasps > 0) { x[CL] += 24 * gasps * RAD; x[LEAN] += 10 * gasps * RAD; x[NN] += 10 * gasps * RAD; x[HY] -= 0.07 * gasps; const i = ARM[1]; for (const [n, v] of [[AO, -0.18], [AU, 0.02], [AF, 0.34]]) x[i + n] = mix(x[i + n], v, soft(gasps * 1.4)); }
  return x;
};
/** Lying where they fell. `way`: 1 on the front, -1 on the back; `rest(row)`: how high the hips are, as they lie. */
export const lies = (x, way, { stand, wide }, luck, rest) => {
  x.fill(0); const s = luck > 0.5 ? 1 : 0; x[LEAN] = 90 * way * RAD; x[HZ] = stand * 0.94 * way; x[YAW] = (luck - 0.5) * 24 * RAD; x[ROLL] = (luck - 0.5) * 16 * RAD; x[NT] = (s ? 62 : -62) * RAD * (way > 0 ? 1 : 0.55); x[CS] = (luck - 0.5) * 14 * RAD; x[CL] = way > 0 ? -2 * RAD : 0;
  for (let k = 0; k < 2; k += 1) { const bent = k === s; foot(x, k, wide + (bent ? 0.1 : 0.05), (bent ? 0.12 : 0.02) * way, { turn: way > 0 ? 150 : 24, knee: bent ? 24 : 8 }); hand(x, k, way > 0 ? (bent ? [0.42, 0.42, 0.1] : [0.3, -0.84, 0.08]) : (bent ? [0.72, 0.1, -0.1] : [0.38, -0.82, -0.1]), { elbow: 20, bend: 0, palm: way > 0 ? 40 : -30 }); }
  x[HY] = rest(x); return x;
};
/** Between two rows. `drop`: how far down the hips are, which fall faster than the rest turns. */
export const between = (x, a, b, t, drop = t) => { for (let i = 0; i < SIZE; i += 1) { if (ANGLES.includes(i)) { const d = Math.atan2(Math.sin(b[i] - a[i]), Math.cos(b[i] - a[i])); x[i] = a[i] + d * t; } else x[i] = mix(a[i], b[i], i === HY ? drop : t); } return x; };
/** One moment of a fall that takes about .9 seconds: the knees go first, then all of them. */
export const falls = (x, from, down, t) => between(x, from, down, soft((t - 0.12) / 0.62), Math.min(1, (t / 0.72) ** 2 * 0.55 + soft((t - 0.1) / 0.62) * 0.45));
