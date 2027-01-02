/*! Open Historia — made worlds: how somebody wades and swims: where hands and feet are in every moment of it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Pure. `handAt`: his own two hands, as he sees them. `wades` and `swims`: a whole body seen from outside, as rows of numbers for the scene maker's bodies (arms/gait.js `goes` has them on land). `stroke` counts rounds; a round of a crawl is one arm after the other.
import { ARM, AF, AO, AU, BEND, CL, CS, CT, ELB, FDIR, FING, FX, FY, FZ, HANDS, HX, HY, HZ, KNEE, LEAN, LEG, LIFT, NK, NN, NT, PALM, ROLL, TILT, WSIDE, YAW } from "../../../../SceneMaker/js/move/rig.js";
import { clamp, FLOAT, mix, soft } from "./wade.js";

const TURN = Math.PI * 2, RAD = Math.PI / 180, part = (v) => ((v % 1) + 1) % 1;
/** A smooth line through rows [when 0 to 1, ...numbers], round and round. */
export const round = (rows, t) => { const n = rows.length, at = part(t); let k = n - 1; while (k > 0 && rows[k][0] > at) k -= 1; if (rows[0][0] > at) k = n - 1; const get = (i) => { const o = ((i % n) + n) % n, turns = Math.floor(i / n); return [rows[o][0] + turns, rows[o]]; }, here = rows[0][0] > at ? at + 1 : at, [t0, p0] = get(k - 1), [t1, p1] = get(k), [t2, p2] = get(k + 1), [t3, p3] = get(k + 2), u = (here - t1) / (t2 - t1), q = u * u, c = q * u, long = t2 - t1; return p1.slice(1).map((v, i) => { const a = ((p2[i + 1] - p0[i + 1]) / (t2 - t0)) * long, b = ((p3[i + 1] - v) / (t3 - t1)) * long; return v * (2 * c - 3 * q + 1) + a * (c - 2 * q + u) + p2[i + 1] * (3 * q - 2 * c) + b * (c - q); }); };

// ---- His own hands. Metres from under his eyes: out to the side, up from the water's surface, ahead; then how the palm is turned, in degrees: 0 it looks down, 90 to the middle, -90 outwards, and how far the hand is bent up at the wrist.
// (Breast stroke: out ahead together, apart and back, in under the chin, and out again. The legs drive while the arms glide.)
const BREAST = [[0, 0.075, -0.07, 0.66, -8, 0], [0.16, 0.08, -0.07, 0.68, -14, 0], [0.34, 0.32, -0.08, 0.62, -44, 10], [0.50, 0.41, -0.12, 0.51, -22, 22], [0.64, 0.27, -0.17, 0.42, 36, 14], [0.78, 0.10, -0.11, 0.43, 46, 0], [0.90, 0.07, -0.08, 0.56, 18, 0]];
// (Crawl: in ahead, down and back under him, out at his side where he doesn't see it, over the water and in again.)
const CRAWL = [[0, 0.15, -0.01, 0.66, -12, -6], [0.10, 0.14, -0.09, 0.70, -4, 4], [0.28, 0.17, -0.28, 0.52, 0, 30], [0.44, 0.24, -0.38, 0.16, 0, 30], [0.58, 0.42, -0.14, -0.08, -40, 0], [0.72, 0.44, 0.07, 0.24, -24, -14], [0.86, 0.29, 0.10, 0.53, -14, -20]];
const SCULL = [[0, 0.24, -0.13, 0.44, 20, 0], [0.25, 0.35, -0.11, 0.42, -6, 4], [0.5, 0.46, -0.13, 0.36, -24, 0], [0.75, 0.35, -0.12, 0.40, 4, 4]];
/** Where his hand is: { at: [side, up, ahead], turn, bend } with turns in degrees; `k`: 0 left, 1 right. `way`: as wade.js has it, or "wade": hands out at his sides that feel their way over the water, `steps` rounds of both feet so far. */
export const handAt = (way, k, stroke, { steps = 0, moves = 0, seconds = 0 } = {}) => {
  if (way === "wade") { const s = Math.sin(steps * TURN + (k ? 0 : Math.PI)) * moves, rest = Math.sin(seconds * 1.1 + k * 2) * (1 - moves); return { at: [0.40 - 0.07 * s + 0.015 * rest, -0.012 - 0.03 * Math.max(0, -s) + 0.012 * rest, 0.36 + 0.13 * s], turn: -12 - 14 * s, bend: 10 + 6 * s }; }
  const [x, y, z, turn, bend] = way === "breast" ? round(BREAST, stroke) : way === "crawl" ? round(CRAWL, stroke + (k ? 0.5 : 0)) : round(SCULL, stroke + k * 0.04); return { at: [x, y, z], turn, bend };
};
/** What his eyes do with a stroke: { up: metres, roll, nod: radians }. */
export const swayOf = (way, stroke) => { const a = stroke * TURN; return way === "breast" ? { up: 0.038 * Math.sin(a - 2.0), roll: 0, nod: -0.030 * Math.sin(a - 2.0) } : way === "crawl" ? { up: 0.016 * Math.sin(a * 2), roll: 0.062 * Math.sin(a + 0.6), nod: 0.008 * Math.sin(a * 2 + 1) } : { up: 0.022 * Math.sin(a), roll: 0.010 * Math.sin(a * 0.5), nod: 0 }; };

// ---- A whole body.
const hand = (x, k, [out, up, fwd], { elbow = 4, bend = 4, palm = 0, shape = "flat" } = {}) => { const i = ARM[k]; x[i + AO] = out; x[i + AU] = up; x[i + AF] = fwd; x[i + ELB] = elbow * RAD; x[i + PALM] = palm * RAD; x[i + BEND] = bend * RAD; x[i + WSIDE] = 0; HANDS[shape].forEach((v, n) => { x[i + FING + n] = v; }); };
const foot = (x, k, side, up, ahead, { turn = 150, lift = 0, knee = 8 } = {}) => { const i = LEG[k], s = k ? -1 : 1; x[i + FX] = x[HX] + s * side; x[i + FY] = up; x[i + FZ] = ahead; x[i + FDIR] = s * turn * RAD; x[i + LIFT] = lift * RAD; x[i + KNEE] = knee * RAD; };
// Lying on his front the chest's own ways are: `up` ahead, `forward` down into the water. [when, out, ahead, down, elbow, palm, bend]
const ARMS = { breast: [[0, -0.06, 0.94, 0.10, 10, 0, 0], [0.16, -0.05, 0.96, 0.10, 10, 0, 0], [0.34, 0.50, 0.76, 0.22, 20, 20, 10], [0.52, 0.62, 0.22, 0.46, 30, 0, 20], [0.66, 0.05, 0.02, 0.56, 20, -40, 10], [0.80, -0.14, 0.34, 0.34, 10, -30, 0]], crawl: [[0, 0.10, 0.93, 0.10, 10, 0, 0], [0.12, 0.08, 0.93, 0.24, 15, 0, 5], [0.30, 0.06, 0.36, 0.72, 30, 0, 15], [0.46, 0.10, -0.34, 0.66, 20, 0, 10], [0.58, 0.28, -0.78, 0.14, 0, 20, 0], [0.72, 0.52, -0.28, -0.26, -30, 10, 0], [0.87, 0.36, 0.56, -0.22, -25, 0, 0]] };
// [when, how far apart, how far behind the hips, how far under them, turned out, knee out]
const KICK = [[0, 0.06, 0.88, 0.14, 150, 8], [0.50, 0.07, 0.86, 0.16, 150, 8], [0.68, 0.17, 0.44, 0.20, 140, 46], [0.78, 0.33, 0.42, 0.20, 96, 50], [0.90, 0.36, 0.74, 0.18, 120, 20]];
/** Swimming, for a body that stands at 0 with the water FLOAT above its feet: `way`, `stroke`, and `flat`: how far it lies already, 0 (upright, keeping its place) to 1. */
export const swims = (x, { way, stroke, flat = way === "tread" ? 0 : 1, seconds = 0, luck = 0 }, { stand }) => {
  const a = stroke * TURN, crawl = way === "crawl", sway = swayOf(way, stroke), lean = mix(14, crawl ? 80 : 74 + 5 * Math.sin(a - 2), flat); x.fill(0);
  x[LEAN] = lean * RAD; x[ROLL] = crawl ? 26 * Math.sin(a + 0.6) * RAD * flat : 0; x[HY] = mix(stand + FLOAT - 1.50, FLOAT - (crawl ? 0.17 : 0.24), flat) + sway.up; x[HZ] = mix(-0.02, -0.56, flat); x[CT] = crawl ? 8 * Math.sin(a + 0.6) * RAD * flat : 0; x[CL] = mix(2, -9, flat) * RAD; x[CS] = 0; x[NN] = mix(0, crawl ? -34 : -44 + 10 * Math.sin(a - 2), flat) * RAD; x[NT] = crawl ? -x[ROLL] * 0.7 : Math.sin(seconds * 0.4 + luck * 9) * 14 * RAD * (1 - flat); x[TILT] = x[YAW] = x[NK] = 0;
  const c = Math.cos(x[LEAN]), s = Math.sin(x[LEAN]);
  for (let k = 0; k < 2; k += 1) {
    const [out, up, fwd, elbow, palm, bend] = round(crawl ? ARMS.crawl : ARMS.breast, stroke + (crawl && k ? 0.5 : 0)), [hx, , hz] = handAt("tread", k, stroke).at, rest = [hx * 1.05 - 0.1, -0.42, hz * 1.15], q = flat;
    hand(x, k, [mix(rest[0], out, q), mix(rest[1], up, q), mix(rest[2], fwd, q)], { elbow: mix(12, elbow, q), palm: mix(-60, palm, q), bend: mix(12, bend, q) });
    // (The legs: along the line of the body, from the hips back and a little down.)
    const beat = crawl ? Math.sin(a * 3 + k * Math.PI) : 0, [apart, back, under, turn, knee] = crawl ? [0.08, 0.90 - 0.02 * Math.abs(beat), 0.07 + 0.13 * beat, 150, 6] : round(KICK, stroke), e = a + k * Math.PI, pedals = [0.20 + 0.09 * Math.cos(e), 0.20 + 0.10 * Math.max(0, Math.sin(e)), 0.10 + 0.13 * Math.sin(e)];
    foot(x, k, mix(pedals[0], apart, q), Math.max(0, mix(pedals[1], x[HY] - c * back - s * under, q)), mix(pedals[2], x[HZ] - s * back + c * under, q), { turn: mix(20, turn, q), knee: mix(26, knee, q) });
  }
  return x;
};
/** Wading, over what `goes` (arms/gait.js) has just said for the same speed on land: bent into it, the arms up out of the water, the feet lifted over it where it is low. */
export const wades = (x, { depth, step, speed = 0, seconds = 0 }) => {
  const go = clamp(speed / 0.6), low = soft(0.05, 0.25, depth) * (1 - soft(0.45, 0.8, depth)) * go, high = soft(0.55, 1.05, depth), a = step * TURN; x[LEAN] += (4 * soft(0.3, 0.9, depth) + 4 * high) * go * RAD; x[CT] += Math.sin(a) * -7 * RAD * high * go;
  for (let k = 0; k < 2; k += 1) { const p = part(step + k / 2), i = LEG[k]; if (p > 0.6) x[i + FY] += Math.sin(((p - 0.6) / 0.4) * Math.PI) * 0.16 * low; if (high <= 0) continue; const q = ARM[k], s = Math.sin(a + k * Math.PI) * go, up = clamp((depth - 1.38) * 1.5, -0.62, 0.02) + 0.03 * Math.sin(seconds * 1.3 + k); for (const [n, v] of [[AO, 0.50 - 0.10 * s], [AU, up], [AF, 0.34 + 0.22 * s], [ELB, 24 * RAD], [PALM, -50 * RAD], [BEND, 8 * RAD]]) x[q + n] = mix(x[q + n], v, high); }
  return x;
};
