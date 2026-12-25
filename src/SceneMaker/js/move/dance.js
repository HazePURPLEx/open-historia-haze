// Dancing: which foot goes where on which beat, for the two of them as one. Steps are written for his feet, in his own terms: l to his left, f
// forward. Her other foot answers each step a moment later, as she feels it come: that is what makes it one dance and not two.
import { RAD, chance, clamp, mix, soft, softer } from "./math.js";
import { FDIR, FX, FY, FZ, HX, HZ, LEG, YAW } from "./rig.js";
// Each: [beat, foot (0 his left, 1 his right), l, f, takes the weight?]. Places are from where the foot began; every pattern ends where it began.
const P = {
  sway: { beats: 4, steps: [], weight: [[0, 0], [2, 1]] },
  slow: { beats: 4, steps: [[0, 0, 1, .12], [1, 1, .82, .12, false], [2, 1, 0, 0], [3, 0, 0, 0, false]] },
  side: { beats: 8, steps: [[0, 0, .9, 0], [1, 1, .85, 0], [2, 0, 1.8, .1], [3, 1, 1.6, .1, false], [4, 1, .85, 0], [5, 0, .9, 0], [6, 1, 0, 0], [7, 0, 0, 0, false]] },
  box: { beats: 6, steps: [[0, 0, 0, 1], [1, 1, -.85, 1], [2, 0, -.85, 1], [3, 1, -.85, 0], [4, 0, 0, 0], [5, 1, 0, 0]] },
  rock: { beats: 8, steps: [[0, 0, .05, 1], [2, 0, .1, 0], [4, 1, 0, -1], [6, 1, 0, 0]], weight: [[0, 0], [1, 1], [2, 0], [4, 1], [5, 0], [6, 1]] },
};
export const barOf = (act) => (P[act.steps] || P.slow).beats * 60 / act.tempo;
// Everything the stretch from t0 to t1 needs, worked out once. `rows`: how they stand as it begins.
export const makeDance = (act, t0, t1, rows, ends) => {
  const pat = P[act.steps] || P.slow, beat = 60 / act.tempo, bar = pat.beats * beat, bars = Math.max(1, Math.round((t1 - t0) / bar)), size = .06 + .25 * act.size, H = rows[0], W = rows[1], cx = (H[HX] + W[HX]) / 2, cz = (H[HZ] + W[HZ]) / 2, yaw = H[YAW], feet = [[[], []], [[], []]], weight = [[], []], long = t1 - t0;
  const turns = Math.round(long * 26 * Math.abs(act.spin) / 360) * Math.sign(act.spin), rock = act.spin * (pat.steps.length ? 34 : 9) * RAD, waves = Math.max(1, Math.round(bars / 4));
  const phi = (t) => { const u = ends ? (t - t0) / long : clamp((t - t0) / long, 0, 1); return turns ? turns * 2 * Math.PI * (ends ? u : mix(u, softer(u), .35)) : rock * Math.sin(2 * Math.PI * waves * u); };
  const right = [-Math.cos(yaw), Math.sin(yaw)], fwd = [Math.sin(yaw), Math.cos(yaw)], home = (row, k) => [row[LEG[k] + FX] - cx, row[LEG[k] + FZ] - cz, row[LEG[k] + FDIR]];
  const swingFor = Math.min(.62 * beat, .55), late = .055 + .03 * Math.min(1, beat);
  for (let n = 0; n < bars; n += 1) for (const [b, f, l, w, takes] of pat.steps) for (let who = 0; who < 2; who += 1) {
    const k = who ? 1 - f : f, row = rows[who], lag = who ? late : 0, end = t0 + n * bar + b * beat + swingFor * (ends ? .5 : 1.27) + lag, start = end - swingFor * (1 + .12 * (1 - act.size)), [hx, hz, dir] = home(row, k), last = n === bars - 1 && b === Math.max(...pat.steps.filter((s) => (who ? 1 - s[1] : s[1]) === k).map((s) => s[0]));
    const a = last && !ends ? phi(t1) : phi(Math.min(t1, end + beat * .85)), C = Math.cos(a), S = Math.sin(a), wob = last ? 0 : (chance(n * 7 + b + who * 31) - .5) * .014, px = hx - right[0] * l * size + fwd[0] * w * size + wob, pz = hz - right[1] * l * size + fwd[1] * w * size - wob;
    const step = { t0: start, t1: end, x: cx + px * C + pz * S, z: cz - px * S + pz * C, y: row[LEG[k] + FY], dir: dir + a, h: .022 + .03 * act.size + .02 * act.bounce, soft: true, rx: px - hx, rz: pz - hz }; feet[who][k].push(step); if (takes !== false) weight[who].push([end - swingFor * .35, k]); }
  for (let n = 0; n < bars; n += 1) for (const [b, f] of pat.weight || []) for (let who = 0; who < 2; who += 1) { if (!pat.steps.length || pat.weight) weight[who].push([t0 + (n * pat.beats + b) * beat + (who ? late : 0), who ? 1 - f : f]); } for (const w of weight) w.sort((p, q) => p[0] - q[0]);
  // (Going round: what begins before the start is still going at the end.)
  const moves = feet.map((f) => f.map((l) => (ends ? [...l, ...l.filter((s) => s.t0 < t0).map((s) => ({ ...s, t0: s.t0 + long, t1: s.t1 + long }))] : l)));
  return { act, moves, t0, t1, beat, bar, feet, weight, phi, cx, cz, rows, late, ends, long };
};
// How much of the weight is on the left foot, moving over smoothly, and a little ahead of the foot (`lead`). One change may begin before the last is
// through: it goes on from there.
export const weightAt = (d, who, t, lead, over) => { const list = d.weight[who], n = list.length; if (!n) return .5; let i = 0; while (i < n && list[i][0] - lead <= t) i += 1; const side = (j) => (j < 0 && !d.ends ? .5 : 1 - list[(j + n * 4) % n][1]), when = (j) => (j < 0 ? (d.ends ? list[(j + n * 4) % n][0] - d.long * Math.ceil(-j / n) : -99) : list[j][0]); let v = side(i - 4); for (let j = i - 3; j < i; j += 1) v = mix(v, side(j), softer((t - when(j) + lead) / over)); return v; };
export const patterns = Object.keys(P); void soft;
