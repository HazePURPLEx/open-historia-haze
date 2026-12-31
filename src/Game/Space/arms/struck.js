/*! Open Historia — how somebody takes a hit: they jerk where it struck them, stagger, and go down in different ways © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Pure: rows of numbers for the scene maker's bodies, as gait.js makes them. A hit bends some of the joints: quickly, but never at a jerk, and they straighten up again slowly; it is laid over whatever they are doing just then.
import { AF, AO, ARM, AU, CL, CS, CT, FX, FY, FZ, HX, HY, HZ, KNEE, LEAN, LEG, NK, NN, NT, ROLL, TILT, YAW } from "../../../SceneMaker/js/move/rig.js";
import { between, hand, lies } from "./gait.js";

const RAD = Math.PI / 180, JOINTS = [CT, CL, CS, NT, NN, NK, LEAN, TILT], MANY = JOINTS.length + 2 + 6, DIP = JOINTS.length, SWAY = DIP + 1, ARMS = DIP + 2, soft = (t) => { const k = Math.min(1, Math.max(0, t)); return k * k * (3 - 2 * k); };
const at = (joint) => JOINTS.indexOf(joint);
// How far each of them gives at most (radians; metres for the last two before the arms), and how much of a push that is.
const MOST = [0.36, 0.34, 0.24, 0.40, 0.42, 0.26, 0.14, 0.14, 0.13, 0.07, ...[0.22, 0.28, 0.5, 0.22, 0.28, 0.5]], GIVES = 0.034, QUICK = 17, SLOW = 0.62;
/** What somebody has of it. `reels`: seconds they still stagger; `limps`: which leg gives way, 1 left, 2 right. */
export const createStruck = () => ({ off: new Float64Array(MANY), go: new Float64Array(MANY), to: new Float64Array(MANY), since: 9, lame: 0, wakes: false, reels: 0, limps: 0, last: "body", hard: 0, side: 1, push: [0, 0] });
/** A hit. `part`: "head", "body", "arm" or "legs"; `push`: [x, z] the way the shot goes; `turn`: which way they look; `side`: 1 where it struck left of their middle, -1 right; `hard`: 0.3 a pistol, 1 a shotgun. */
export const takesHit = (me, { part, push, turn, side: struck = 1, hard = 0.5 }) => {
  // (How the shot goes as they see it: from before them, `on` is below 0; from their right, `across` above 0.)
  const l = Math.hypot(...push) || 1, x = push[0] / l, z = push[1] / l, on = x * Math.sin(turn) - z * Math.cos(turn), across = -(x * Math.cos(turn) + z * Math.sin(turn)), k = (0.55 + hard) * 1.15, go = new Float64Array(MANY), side = me.wakes && me.since < 0.4 ? me.side : struck; /* (Hit again at once, they are thrown on the same way, not to and fro.) */ const soon = me.wakes && me.since < 0.05; /* (All the balls of one shot strike as one.) */ me.since = 0; me.wakes = true; me.last = part === "leg" ? "legs" : part; me.hard = soon ? Math.min(2.4, me.hard + hard * 0.55) : hard; me.side = side; me.push = [x, z]; me.reels = Math.min(1.1, me.reels * 0.5 + 0.35 + hard * 0.5);
  if (part === "head") { go[at(NN)] += on * 13 * k; go[at(NT)] += across * 9 * k; go[at(NK)] -= across * 8 * k; go[at(CL)] += on * 5 * k; go[at(CS)] -= across * 3 * k; go[DIP] -= 0.5 * k; }
  else if (part === "legs" || part === "leg") { go[DIP] -= 1.5 * k; go[at(LEAN)] += 3.2 * k * (on > 0 ? -0.5 : 1); go[at(TILT)] += side * 3.4 * k; go[at(CL)] += 5 * k; me.limps = side > 0 ? 1 : 2; const o = ARMS + (side > 0 ? 0 : 3); go[o + 1] -= 1.5 * k; go[o + 2] += 2 * k; }
  else { const arm = part === "arm", o = ARMS + (side > 0 ? 0 : 3); go[at(CT)] += side * on * 9 * k * (arm ? 1.25 : 1); go[at(CL)] += (on < 0 ? 5.5 : -4.5) * k * (arm ? 0.5 : 1); go[at(CS)] -= across * 6 * k; go[at(LEAN)] += on * 1.9 * k; go[at(NN)] += (on < 0 ? 5 : -5) * k; go[DIP] -= 0.55 * k; go[SWAY] += across * 0.5 * k; go[o] += 2.2 * k; go[o + 1] += (arm ? 3.4 : 1.6) * k; go[o + 2] += on * 4.6 * k * (arm ? 1.5 : 0.8); }
  // (Whoever is bent already gives less with every further hit.)
  const { to } = me; for (let n = 0; n < MANY; n += 1) { const by = go[n] * GIVES; if (by) to[n] = Math.max(-MOST[n], Math.min(MOST[n], to[n] + by * (by * to[n] > 0 ? 1 - Math.abs(to[n]) / MOST[n] : 1))); }
  return me;
};
/** One moment of it: they give way to where the hit bends them, without swinging past it, and that wears off. */
export const springs = (me, dt) => {
  me.reels = Math.max(0, me.reels - dt); me.since += dt; if (me.limps) me.lame += (1 - me.lame) * (1 - Math.exp(-dt * 4)); if (!me.wakes) return; const { off, go, to } = me; let left = 0;
  for (let t = Math.min(dt, 0.1); t > 1e-9; t -= 0.008) { const s = Math.min(t, 0.008), less = Math.exp(-s / SLOW); for (let n = 0; n < MANY; n += 1) { to[n] *= less; go[n] += ((to[n] - off[n]) * QUICK * QUICK - go[n] * 2 * QUICK) * s; off[n] += go[n] * s; } } for (let n = 0; n < MANY; n += 1) left = Math.max(left, Math.abs(off[n]) + Math.abs(go[n]) * 0.05 + Math.abs(to[n])); if (left < 0.002) { me.wakes = false; off.fill(0); go.fill(0); to.fill(0); }
};
/** They begin to fall from just as they stand, bent as they are: from there on that is no longer laid over them. */
export const lets = (me) => { me.off.fill(0); me.go.fill(0); for (let n = 0; n < MANY; n += 1) me.to[n] *= 0.35; return me; };
/** Lays it over a row. `step`: rounds of both feet so far, for a limp. */
export const reeling = (x, me, step = 0) => {
  if (me.wakes) { const { off } = me; JOINTS.forEach((joint, n) => { x[joint] += off[n]; }); x[HY] += off[DIP]; x[HX] += off[SWAY] * 0.5; for (let k = 0; k < 2; k += 1) { const i = ARM[k], o = ARMS + k * 3; x[i + AO] += off[o]; x[i + AU] += off[o + 1]; x[i + AF] += off[o + 2]; } }
  if (me.limps) { const p = (((step + (me.limps - 1) / 2) % 1) + 1) % 1, bears = Math.max(0, Math.sin(Math.min(1, p / 0.6) * Math.PI)) * me.lame; x[HY] -= 0.055 * bears; x[TILT] += (me.limps > 1 ? -1 : 1) * 7 * RAD * bears; x[CL] += 9 * RAD * me.lame; } return x;
};

/** A hit moves them so far, and a wall stops that. (`clear` gives the nearest place that is free: for whoever is pressed against a wall that lies half a metre to one side, or behind the wall, and they would hop there and back with every shot. So only a place that is free as it is counts.) */
export const shoved = (one, dx, dz, clear) => { const x = one.x + dx, z = one.z + dz, to = clear(x, z); if (Math.hypot(to.x - x, to.z - z) > 1e-6) return false; one.x = x; one.z = z; return true; };

/** The ways somebody goes down. Each: how long it takes, how far the shot throws them (metres), and by what they go first. */
export const DOWNS = Object.freeze({ flat: { long: 0.95, thrown: 0.25 }, sprawl: { long: 0.78, thrown: 0.8 }, heap: { long: 1.05, thrown: 0.05 }, knees: { long: 1.55, thrown: 0.1 }, side: { long: 1, thrown: 0.3 }, spin: { long: 0.98, thrown: 0.4 }, slump: { long: 1.35, thrown: 0.1 } });
/** (`slump`: down a wall at their back, until they sit there. Only where there is one.) Which it is: by where they were hit and how hard, and by luck. Never the same one twice running (`not`). */
export const downOf = ({ last = "body", hard = 0.5 } = {}, luck = 0.5, not = "") => { const could = last === "head" ? ["heap", "flat", "heap", "sprawl"] : last === "legs" ? ["side", "knees", "flat"] : last === "arm" ? ["spin", "side", "flat"] : hard > 0.8 ? ["sprawl", "spin", "sprawl", "flat"] : ["knees", "side", "spin", "flat", "sprawl"], left = could.filter((one) => one !== not); return left[Math.floor(luck * 0.9999 * left.length)]; };
/** How they lie at last and, for some, what they pass through: { mid, end }. As gait.js `lies`: `way` 1 on the front, -1 on the back. */
export const downRows = (how, way, build, luck, rest, make) => {
  const end = lies(make(), way, build, luck, rest), s = luck > 0.5 ? 1 : -1; let mid = null;
  if (how === "sprawl") { end[YAW] += s * 14 * RAD; for (let k = 0; k < 2; k += 1) { hand(end, k, way > 0 ? [0.55, 0.6 - k * 0.3, 0.05] : [0.86 - k * 0.1, 0.32 + k * 0.2, -0.08], { elbow: 20, palm: way > 0 ? 40 : -30 }); end[LEG[k] + FX] += (k ? -1 : 1) * 0.12; } end[HY] = rest(end); }
  else if (how === "side") { end[ROLL] += s * 34 * RAD; end[CL] += 9 * RAD; end[NN] += 12 * RAD; end[NT] *= 0.5; end[CT] += s * 12 * RAD; for (let k = 0; k < 2; k += 1) { end[LEG[k] + FX] += s * way * 0.10; end[LEG[k] + FZ] += (0.05 + k * 0.10) * way; end[LEG[k] + KNEE] = s * (20 + k * 12) * RAD; } hand(end, s > 0 ? 0 : 1, [0.24, -0.62, 0.2], { elbow: 20, shape: "curled" }); hand(end, s > 0 ? 1 : 0, [0.5, 0.2, 0.12], { elbow: 20 }); end[HY] = rest(end); }
  // (Whom it spins round turns while they fall: `turns`, in radians. people.js turns them.)
  else if (how === "spin") { end[CT] += s * 24 * RAD; end[ROLL] += s * 12 * RAD; hand(end, s > 0 ? 0 : 1, way > 0 ? [0.2, -0.7, 0.1] : [0.05, -0.55, 0.12], { elbow: 20, shape: "curled" }); end[HY] = rest(end); }
  else if (how === "heap") { end[CL] += 16 * RAD * way; end[CT] += s * 26 * RAD; end[CS] += s * 14 * RAD; for (let k = 0; k < 2; k += 1) end[LEG[k] + FZ] += (k === (s > 0 ? 0 : 1) ? 0.34 : 0.14) * way; end[HZ] *= 0.62; end[HY] = rest(end); }
  else if (how === "slump") { end.fill(0); end[HY] = build.stand * 0.135; end[HZ] = -0.06; end[LEAN] = -13 * RAD; end[CL] = 20 * RAD; end[NN] = 30 * RAD; end[NK] = s * 16 * RAD; end[NT] = s * 12 * RAD; end[TILT] = s * 6 * RAD; end[CS] = -s * 5 * RAD; for (let k = 0; k < 2; k += 1) { const i = LEG[k], bent = k === (s > 0 ? 0 : 1); end[i + FX] = (k ? -1 : 1) * (build.wide + 0.10); end[i + FZ] = bent ? 0.52 : 0.74; end[i + 4] = -38 * RAD; end[i + KNEE] = (bent ? 14 : 5) * RAD; hand(end, k, [0.34, -0.80, 0.16], { elbow: 14, palm: -20 }); } }
  if (how === "knees" || how === "heap") { mid = make().fill(0); const low = how === "knees" ? 0.52 : 0.4; mid[HY] = build.stand * low; mid[HZ] = 0.05; mid[LEAN] = 10 * RAD; mid[CL] = (how === "knees" ? 24 : 34) * RAD; mid[NN] = 26 * RAD; mid[CT] = s * 9 * RAD; mid[TILT] = s * 5 * RAD; for (let k = 0; k < 2; k += 1) { const i = LEG[k]; mid[i + FX] = (k ? -1 : 1) * (build.wide + 0.05); mid[i + FZ] = -0.34 - k * 0.05; mid[i + FY] = 0.05; mid[i + 4] = 55 * RAD; mid[i + KNEE] = 8 * RAD; hand(mid, k, how === "knees" && k === (s > 0 ? 0 : 1) ? [-0.12, -0.34, 0.42] : [0.12, -0.86, 0.1], { elbow: 8, shape: "curled" }); } }
  return { mid, end, turns: how === "spin" ? s * 1.9 : 0 };
};
/** One moment of it, `t` from 0 to 1. They drop as things drop, faster and faster, land with their weight, give a little, and lie still. */
export const goesDown = (x, { from, mid, end }, t) => {
  const lands = 0.8; if (mid) { const a = 0.38; if (t < a) return between(x, from, mid, soft(t / a), Math.min(1, (t / a) ** 1.8)); const u = Math.min(1, (t - a) / (lands - a)); between(x, mid, end, soft(u ** 1.35), Math.min(1, u ** 2)); } else { const u = Math.min(1, t / lands); between(x, from, end, soft(u ** 1.25), Math.min(1, u ** 2)); }
  if (t > lands && t < 1) { const u = (t - lands) / (1 - lands), up = Math.sin(u * Math.PI) * (1 - u * 0.4); x[HY] += 0.03 * up; x[NN] += 7 * RAD * up; for (let k = 0; k < 2; k += 1) x[ARM[k] + AU] += 0.05 * up; } return x;
};
