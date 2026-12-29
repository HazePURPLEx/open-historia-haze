/*! Open Historia — how somebody walks, runs, gasps and falls: rows of numbers for the scene maker's bodies © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A row is what SceneMaker/js/move/rig.js poses a body by: metres and radians, here from where they stand, facing z. Pure.
import { AF, AO, ARM, AU, BEND, CL, CS, CT, ELB, FDIR, FING, FX, FY, FZ, HANDS, HX, HY, HZ, KNEE, LEAN, LEG, LIFT, N, NK, NN, NT, PALM, ROLL, SIZE, TILT, WSIDE, YAW } from "../../../SceneMaker/js/move/rig.js";

const RAD = Math.PI / 180, ANGLES = [YAW, LEAN, ROLL, TILT, CT, CL, CS, NT, NN, NK], mix = (a, b, t) => a + (b - a) * t, soft = (t) => { const k = Math.min(1, Math.max(0, t)); return k * k * (3 - 2 * k); };
/** Where a hand is: [to the side, up, forward] from its shoulder, in lengths of the arm. */
export const hand = (x, k, [out, up, fwd], { elbow = 4, bend = 4, palm = 0, shape = "relaxed" } = {}) => { const i = ARM[k]; x[i + AO] = out; x[i + AU] = up; x[i + AF] = fwd; x[i + ELB] = elbow * RAD; x[i + PALM] = palm * RAD; x[i + BEND] = bend * RAD; x[i + WSIDE] = 0; HANDS[shape].forEach((v, n) => { x[i + FING + n] = v; }); };
const foot = (x, k, fx, fz, { up = 0, turn = 7, lift = 0, knee = 4 } = {}) => { const i = LEG[k], s = k ? -1 : 1; x[i + FX] = s * fx; x[i + FZ] = fz; x[i + FY] = up; x[i + FDIR] = s * turn * RAD; x[i + LIFT] = lift * RAD; x[i + KNEE] = knee * RAD; };
/** Metres they go in one round of both feet, at a speed. */
export const strideOf = (speed) => 0.6 + 0.55 * speed;
// Where to send a wrist so that the upper arm is swung `at` degrees forward of straight down and the elbow bent by `bent`: [up, forward] in lengths of the arm. The rig lets the shoulder down with the arm (SINKS, in the same
// lengths) and gives way before an arm is quite straight (its `ease`, from .93 on), so what it takes off is put on here.
const SINKS = 0.045, swung = (at, bent) => { const long = Math.cos((bent / 2) * RAD), sent = long > 0.93 ? 0.93 - 0.0685 * Math.log(1 - Math.min(0.97, (long - 0.93) / 0.0685)) : long, way = (at + bent / 2) * RAD; return [-Math.cos(way) * sent - SINKS, Math.sin(way) * sent]; };
// From a to b as t goes from 0 to 1, leaving and arriving at the given speeds.
const glide = (a, b, va, vb, t) => { const q = t * t, c = q * t; return a * (2 * c - 3 * q + 1) + va * (c - 2 * q + t) + b * (3 * q - 2 * c) + vb * (c - q); };
/** What `goes` has to know of a body (rig.js): how high its hips are when it stands, how far its feet are apart, and how far out its hands hang, clear of its hips and what is worn over them, in lengths of the arm; `hem`: whether a long skirt is round their legs. (`bulk` of a person: how many metres more somebody has on there than their clothes say.) */
export const buildOf = (body) => {
  const { cover, R, mid } = body, arm = body.a[0], hip = R[N["upperleg01.L"]], knee = R[N["lowerleg01.L"]], sides = [0.02, 0.08, 0.14].map((up) => Math.max(cover.out(mid[1] + up, Math.PI / 2), cover.out(mid[1] + up, -Math.PI / 2))), thighs = [0.1, 0.25, 0.4].map((t) => Math.abs(mix(hip[0], knee[0], t)) + cover.tubes[7].thick(t));
  const { onepiece, bottom } = body.person?.worn || {}, hem = [onepiece, bottom].some((one) => one?.long && !one.data.meta.legs && one.data.meta.low < 0.4);
  return { hem, stand: body.stand, wide: Math.abs(body.l[0].wide), out: Math.min(0.42, Math.max(0.06, (Math.max(...sides, ...thighs) + 0.04 + (body.person?.bulk || 0) - Math.abs(R[N["upperarm01.L"]][0])) / arm.len)) };
};
/** Standing, walking or running. `one`: { speed, step: rounds of both feet so far, seconds, luck, gasps: 0 to 1 }; the last: buildOf's. */
export const goes = (x, one, { stand, wide, out = 0.12, hem = false }) => {
  // (In a long skirt they take three steps where others take two, and keep their feet low.)
  const { speed, seconds, luck, gasps = 0 } = one, quick = hem ? 1.5 : 1, step = one.step * quick, go = soft(speed / 0.5), run = soft((speed - 2) / 1.6), part = mix(0.62, 0.36, run), long = (strideOf(speed) * part) / quick, calm = 1 - go, turn = step * Math.PI * 2, back = mix(0.075, 0.03, run), off = mix(46, 50, run); x.fill(0);
  for (let k = 0; k < 2; k += 1) {
    // (On the ground a foot goes back as fast as they go on: down on the heel, flat, then up on its ball. In the air it leaves and comes at something of that speed, so that nothing jerks.)
    const p = (((step + k / 2) % 1) + 1) % 1; let z, up = 0, lift;
    if (p < part) { const u = p / part; z = long * (0.5 - u); lift = u < 0.16 ? -17 * (1 - u / 0.16) * (1 - run * 0.6) : u > 0.66 ? ((u - 0.66) / 0.34) ** 1.7 * off : 0; }
    else { const w = (p - part) / (1 - part), pace = (-long * (1 - part)) / part; z = glide(-long / 2, long / 2, pace * 0.35, pace * 0.35, w); up = Math.sin(Math.PI * w ** 0.8) * mix(0.065, hem ? 0.12 : 0.34, run); lift = mix(mix(off, hem ? 50 : 74, run * soft(w * 5)), mix(-17, -7, run), soft(w * 1.12)); }
    foot(x, k, mix(k ? wide + 0.012 : wide + 0.03, wide * mix(0.85, 0.5, run), go), mix(k ? -0.02 : 0.06, z - back, go), { up: up * go, lift: lift * go, turn: mix(k ? 7 : 16, 6, go), knee: mix(k ? 4 : 9, 2, go) });
    // (The arm swings from the shoulder against the leg of its side, a moment after it, and the elbow gives as it comes forward.)
    const swing = -Math.cos((p - 0.03) * Math.PI * 2), far = mix(0.75, 1.1, soft((speed - 0.6) / 1.2)), walks = swung(-4 + 19 * swing * far, 17 + 9 * swing * far), runs = swung(-14 + 34 * swing, 88 + 8 * swing), hangs = swung(-1 + Math.sin(seconds * 0.9 + luck * 9 + k), 15), side = mix(mix(out + 0.02, out - 0.02 * Math.max(0, swing), go), out - 0.05 * Math.max(0, swing), run);
    hand(x, k, [side, ...[0, 1].map((n) => mix(hangs[n], mix(walks[n], runs[n], run), go))], { elbow: 5, bend: 4, shape: run > 0.5 ? "curled" : "relaxed" });
  }
  const sway = Math.sin(seconds * 0.55 + luck * 20) * calm, breath = Math.sin(seconds * mix(1.6, 5, Math.max(run, gasps)) + luck * 6);
  x[HX] = 0.03 * sway + Math.sin(turn) * 0.018 * go * (1 - run * 0.5); x[HY] = stand * mix(0.998, mix(0.99, hem ? 0.965 : 0.93, run), go) - Math.cos(turn * 2) * mix(0.014, hem ? -0.02 : -0.035, run) * go; x[YAW] = Math.sin(turn) * 5 * RAD * go; x[TILT] = (-3.5 * calm + Math.cos(turn) * 3 * go) * RAD; x[LEAN] = mix(0, mix(1.5, 9, run), go) * RAD;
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
