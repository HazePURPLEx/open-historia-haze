/*! Open Historia — made worlds, crowds: how people walk, stand, talk, sit and carry things © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Rows of numbers for the scene maker's bodies, as in arms/gait.js. Each clip goes round by itself: `row(x, t, build)` with t from 0 to 1 is the same at 0 and at 1. The far figures have these
// written down once (scripts/space-age/crowd/bake.js), the real bodies near by are posed by the same rows, so that one passes into the other without a jump. Pure.
import { BEND, CL, CS, CT, ELB, FDIR, FING, FX, FY, FZ, HANDS, HX, HY, HZ, KNEE, LEAN, LEG, LIFT, NK, NN, NT, PALM, ROLL, SIZE, TILT, YAW, AF, AO, ARM, AU } from "../../../../SceneMaker/js/move/rig.js";
import { falls, goes, hand, lies, strideOf } from "../../arms/gait.js";

const RAD = Math.PI / 180, TURN = Math.PI * 2, s_ = (t, times, off = 0) => Math.sin((t * times + off) * TURN), soft = (t) => { const k = Math.min(1, Math.max(0, t)); return k * k * (3 - 2 * k); };
/** How high a seat is, a rail one leans on, and a counter. */
export const SEAT = 0.46, RAIL = 1.08, COUNTER = 0.98;
const foot = (x, k, fx, fz, { turn = 8, knee = 4, lift = 0, up = 0 } = {}) => { const i = LEG[k], side = k ? -1 : 1; x[i + FX] = side * fx; x[i + FZ] = fz; x[i + FY] = up; x[i + FDIR] = side * turn * RAD; x[i + LIFT] = lift * RAD; x[i + KNEE] = knee * RAD; };
const breath = (x, t, n = 2) => { x[CL] += s_(t, n) * 0.4 * RAD; };
/** Standing on one leg more than on the other. `on`: 1 the left one, -1 the right one. */
const stands = (x, t, { stand, wide }, { on = 1, sway = 1, deep = 1 } = {}) => {
  x.fill(0); const k0 = on > 0 ? 0 : 1; x[HY] = stand * 0.994; x[HX] = on * (0.028 * deep + 0.008 * sway * s_(t, 1)); x[TILT] = -on * 4 * deep * RAD; x[CS] = on * 3.4 * deep * RAD; x[CL] = 1 * RAD; x[YAW] = -on * 3 * RAD; x[CT] = (on * 3 + 1.6 * s_(t, 1, 0.2)) * RAD;
  foot(x, k0, wide + 0.005, -0.015, { turn: 8, knee: 3 }); foot(x, 1 - k0, wide + 0.05, 0.075, { turn: 19, knee: 11 }); for (let k = 0; k < 2; k += 1) hand(x, k, [0.13 + 0.01 * s_(t, 1, k * 0.4), -0.985, 0.03 + 0.012 * s_(t, 1, 0.3 + k * 0.5)], { elbow: 5, bend: 4 }); breath(x, t);
};
const head = (x, turn, nod = 0, tip = 0) => { x[NT] = turn * RAD; x[NN] = nod * RAD; x[NK] = tip * RAD; };
const mixHand = (x, k, to, much, more) => { const i = ARM[k], was = [x[i + AO], x[i + AU], x[i + AF], x[i + ELB], x[i + PALM], x[i + BEND], ...HANDS.relaxed.map((_, n) => x[i + FING + n])]; hand(x, k, to, more); [AO, AU, AF, ELB, PALM, BEND, ...HANDS.relaxed.map((_, n) => FING + n)].forEach((o, n) => { x[i + o] = was[n] + (x[i + o] - was[n]) * much; }); };

const gait = (speed, more = () => {}, seconds = 1) => ({ many: 24, speed, stride: strideOf(speed), goes: true, row(x, t, build) { /* (always as with free legs: in a long skirt gait.js takes three steps where others take two, and what goes round and round would begin each round on the other foot) */ goes(x, { speed, step: t, seconds, luck: 0.31 }, build.hem ? { ...build, hem: false } : build); more(x, t, build); } });
const still = (seconds, row, more = {}) => ({ many: Math.round(seconds * 7), seconds, row, ...more });
const behind = (x, t) => { for (const k of [0, 1]) hand(x, k, [-0.24 + 0.05 * k, -0.79, -0.27], { elbow: 28, bend: 0, palm: -40, shape: "clasp" }); void t; };
const holds = (x, bob = 0) => { for (const k of [0, 1]) hand(x, k, [-0.02, -0.6 + bob, 0.56], { elbow: 14, bend: 4, palm: 62, shape: "hold" }); x[CL] -= 3 * RAD; };
const pane = (x, t) => { hand(x, 0, [-0.2, -0.46, 0.5], { elbow: 14, bend: 6, palm: 70, shape: "hold" }); hand(x, 1, [-0.2 + 0.02 * s_(t, 5), -0.40 + 0.02 * s_(t, 7, 0.2), 0.52], { elbow: 20, bend: 8, palm: 0, shape: "point" }); };

const sip = (t) => soft((t - 0.22) * 9) * soft((0.52 - t) * 9), sips = (x, t, at) => { const w = sip(t); hand(x, 1, [at[0] + (-0.20 - at[0]) * w, at[1] + (0.04 - at[1]) * w, at[2] + (0.40 - at[2]) * w], { elbow: 16 + 12 * w, bend: 4 + 12 * w, palm: 80, shape: "hold" }); };
const dance = (row) => ({ many: 56, seconds: 4, beat: true, row });
/** From one foot to the other with the beat, each heel up when the weight is on the other side. */
const sways = (x, t, { stand, wide }, much) => { x.fill(0); const s = s_(t, 4), dip = 0.5 + 0.5 * s_(t, 8, 0.25); x[HY] = stand * (0.975 - 0.028 * dip); x[HX] = much * s; x[TILT] = -7 * s * RAD; x[CS] = 6 * s * RAD; x[CL] = 2 * RAD; for (let k = 0; k < 2; k += 1) { const up = Math.max(0, k ? s : -s); foot(x, k, wide + 0.055, k ? 0.02 : -0.02, { turn: 12, knee: 8, lift: 22 * up, up: 0.012 * up }); } };

/** How a rifle is held: at the shoulder, both hands in one line before the eye, or low across the body. (figures.js puts it between the hands.) */
const shoulders = (x) => { hand(x, 1, [-0.10, -0.12, 0.42], { elbow: 26, bend: 6, palm: 60, shape: "hold" }); hand(x, 0, [-0.44, -0.08, 0.80], { elbow: 10, bend: 4, palm: 90, shape: "hold" }); x[YAW] += 10 * RAD; x[CT] -= 24 * RAD; x[NT] += 14 * RAD; x[NN] += 7 * RAD; x[NK] -= 6 * RAD; };
const low = (x, bob = 0) => { hand(x, 1, [0.02, -0.62 + bob, 0.36], { elbow: 24, bend: 4, palm: 50, shape: "hold" }); hand(x, 0, [-0.12, -0.70 + bob, 0.58], { elbow: 14, bend: 4, palm: 80, shape: "hold" }); };
/** Lying where they fell, and falling so (`way`: 1 on the front, -1 on the back). Without a wound to be seen. */
const down = (x, way, build) => lies(x, way, build, way > 0 ? 0.62 : 0.34, (row) => (build.body ? build.body.rest(row) - 0.02 : 0.12)), from_ = new Float64Array(SIZE), to_ = new Float64Array(SIZE), fall = (way) => ({ many: 16, seconds: 0.95, once: true, row(x, t, build) { stands(from_, 0, build, {}); falls(x, from_, down(to_, way, build), t); } }), lain = (way) => ({ many: 2, seconds: 9, row(x, t, build) { down(x, way, build); } });

/** The clips of somebody drawn like that. */
export const clipsFor = (drawn) => {
  const her = drawn === "her", hips = her ? 1.35 : 0.8, swings = (much) => (x) => { x[YAW] *= much; x[TILT] *= much; x[HX] *= much; };
  const talk = (a, b, pace) => still(8, (x, t, build) => {
    stands(x, t, build, { on: a }); const beats = 0.5 + 0.5 * s_(t, 1, 0.1), k = b > 0 ? 1 : 0, w = soft(beats * 1.6), g = s_(t, pace), g2 = s_(t, pace + 1, 0.3);
    mixHand(x, k, [0.02 + 0.13 * g, -0.42 + 0.10 * g2, 0.50 + 0.05 * g], w, { elbow: 14, bend: 6 + 8 * g2, palm: 45 + 25 * g, shape: "open" }); const w2 = soft((0.5 + 0.5 * s_(t, 1, 0.55)) * 1.5 - 0.3); mixHand(x, 1 - k, [0.0 - 0.1 * g2, -0.5 + 0.08 * g, 0.46], w2, { elbow: 16, bend: 5, palm: 60, shape: "relaxed" }); head(x, 5 * s_(t, 1, 0.4), 2 + 4 * s_(t, 3), 3 * s_(t, 2, 0.1)); x[CL] += 2.5 * w * RAD; x[CT] += 3 * g * w * RAD;
  });
  const seated = (x, t, { wide }, lean = -4) => { x.fill(0); x[HY] = SEAT + 0.105; x[HZ] = -0.03; x[LEAN] = lean * RAD; x[CL] = 3 * RAD; for (let k = 0; k < 2; k += 1) { foot(x, k, wide + 0.05, 0.47 + 0.05 * k, { turn: 9, knee: her ? 1 : 9 }); hand(x, k, [0.03, -0.68, 0.45], { elbow: 20, bend: 10 }); } breath(x, t); };
  return {
    // Walking. One round is one step of each foot.
    easy: gait(1.05, swings(hips)), brisk: gait(1.55, (x) => { swings(hips * 0.9)(x); x[LEAN] += 1.5 * RAD; }), proud: gait(1.15, (x) => { swings(her ? 1.8 : 1.0)(x); x[CL] -= 4 * RAD; x[NN] -= 2 * RAD; }), loose: gait(1.25, (x, t) => { swings(her ? 1.1 : 1.25)(x); x[CL] += 4 * RAD; x[NN] += 1 * RAD; x[CS] += 2 * s_(t, 1, 0.1) * RAD; }),
    stroll: gait(0.8, (x, t) => { swings(hips)(x); behind(x, t); x[CL] -= 1 * RAD; x[NN] += 4 * RAD; }), reads: gait(0.95, (x, t) => { swings(hips * 0.8)(x); pane(x, t); x[NN] += 19 * RAD; x[CL] += 3 * RAD; x[NT] = 0; }),
    carries: gait(0.98, (x, t) => { swings(hips * 0.6)(x); holds(x, 0.012 * s_(t, 2)); x[LEAN] -= 2.5 * RAD; }), bag: gait(1.2, (x, t) => { swings(hips)(x); hand(x, 1, [-0.10, 0.02 + 0.01 * s_(t, 2), 0.24], { elbow: 14, bend: -10, palm: 20, shape: "curled" }); }), runs: gait(2.9, swings(her ? 1.1 : 0.8)),
    // The first and the last step, and turning round where one stands: small ones.
    treads: { ...gait(0.38, swings(hips)), stride: 0.7 },
    // Standing.
    stand: still(9, (x, t, b) => { stands(x, t, b, { on: 1 }); head(x, 16 * s_(t, 1) + 7 * s_(t, 2, 0.2), 2 * s_(t, 2)); }), waits: still(9, (x, t, b) => { stands(x, t, b, { on: -1, deep: 1.25 }); mixHand(x, 0, [-0.2, -0.52, 0.34], 1, { elbow: 22, bend: 4, palm: 20, shape: "clasp" }); mixHand(x, 1, [-0.26, -0.56, 0.34], 1, { elbow: 22, bend: 4, palm: 20, shape: "clasp" }); head(x, 24 * soft(0.5 + s_(t, 1)) - 6, 1 + 2 * s_(t, 1, 0.3)); }),
    folds: still(9, (x, t, b) => { stands(x, t, b, { on: 1, deep: 1.1 }); for (let k = 0; k < 2; k += 1) hand(x, k, k ? [-0.36, -0.4, 0.4] : [-0.3, -0.48, 0.34], { elbow: 30, bend: 0, palm: 30 }); head(x, 14 * s_(t, 1, 0.3), 1 + 2 * s_(t, 2)); }), behind: still(9, (x, t, b) => { stands(x, t, b, { on: 1, deep: 0.5 }); behind(x, t); x[CL] -= 2 * RAD; head(x, 13 * s_(t, 1), -3 + 2 * s_(t, 1, 0.2)); }),
    pane: still(8, (x, t, b) => { stands(x, t, b, { on: -1 }); pane(x, t); head(x, 4 * s_(t, 1), 21 + 2 * s_(t, 2)); x[CL] += 4 * RAD; }), holds: still(8, (x, t, b) => { stands(x, t, b, { on: 1, deep: 0.4 }); holds(x); head(x, 15 * s_(t, 1), 1); }),
    works: still(8, (x, t, b) => { stands(x, t, b, { on: 1, deep: 0.5 }); x[LEAN] += 4 * RAD; x[CL] += 7 * RAD; x[CT] += 5 * s_(t, 1) * RAD; for (let k = 0; k < 2; k += 1) hand(x, k, [-0.02 + 0.12 * s_(t, 2 + k, k * 0.3), -0.50 + 0.05 * s_(t, 3, k * 0.4), 0.57 + 0.07 * s_(t, 2, 0.2 + k * 0.5)], { elbow: 14, bend: 2, palm: 15, shape: "curled" }); head(x, 9 * s_(t, 1, 0.1), 21 + 3 * s_(t, 2)); }),
    tends: still(8, (x, t, b) => { stands(x, t, b, { on: -1, deep: 0.5 }); for (let k = 0; k < 2; k += 1) hand(x, k, [0.06 + 0.16 * s_(t, 1 + k, k * 0.4), -0.20 + 0.10 * s_(t, 2, k * 0.3), 0.62 + 0.05 * s_(t, 4, k * 0.5)], { elbow: 20, bend: 20, palm: 0, shape: "open" }); head(x, 12 * s_(t, 1, 0.2), 3 + 5 * s_(t, 1)); }),
    leans: still(10, (x, t, b) => { x.fill(0); x[HY] = b.stand * 0.955; x[HZ] = -0.12; x[LEAN] = 17 * RAD; x[CL] = 13 * RAD; x[HX] = 0.03 + 0.008 * s_(t, 1); x[TILT] = -4 * RAD; foot(x, 0, b.wide, -0.10, { turn: 6, knee: 3 }); foot(x, 1, b.wide + 0.03, 0.02, { turn: 14, knee: 14 }); for (let k = 0; k < 2; k += 1) hand(x, k, [-0.24 + 0.04 * k, -0.31, 0.56], { elbow: 30, bend: 2, palm: 25, shape: "clasp" }); head(x, 17 * s_(t, 1), -13 + 3 * s_(t, 1, 0.3)); breath(x, t); }),
    talkA: talk(1, 1, 5), talkB: talk(-1, -1, 4),
    listens: still(8, (x, t, b) => { stands(x, t, b, { on: -1, deep: 1.1 }); mixHand(x, 0, [-0.34, -0.42, 0.34], 1, { elbow: 26, bend: 0, palm: 20 }); head(x, 4 * s_(t, 1, 0.3), 1 + 5 * soft(s_(t, 1) * 1.4) * s_(t, 5), 5 * s_(t, 1, 0.6)); }), laughs: still(6, (x, t, b) => { stands(x, t, b, { on: 1 }); const w = soft(s_(t, 1) * 1.6), j = s_(t, 14); x[CL] += w * (-5 + 1.6 * j) * RAD; head(x, 3 * s_(t, 1, 0.2), w * (-9 + 2 * j), 5 * w); mixHand(x, 1, [-0.24, -0.46, 0.34], w, { elbow: 18, bend: 0, palm: 10 }); }),
    // (Once, not round and round.)
    waves: still(2.6, (x, t, b) => { stands(x, 0, b, { on: 1 }); const w = soft(t * 5) * soft((1 - t) * 4.5), s = Math.sin(t * 24); mixHand(x, 1, [0.36 + 0.10 * s, 0.50, 0.26], w, { elbow: 18, bend: -6, palm: 80, shape: "open" }); head(x, 0, -2 * w, 4 * w); }, { once: true }),
    points: still(3, (x, t, b) => { stands(x, 0, b, { on: -1 }); const w = soft(t * 5) * soft((1 - t) * 4); mixHand(x, 1, [0.24, -0.06, 0.88], w, { elbow: 6, bend: 0, palm: 0, shape: "point" }); head(x, -14 * w, 0); x[CT] += -7 * w * RAD; }, { once: true }),
    // When there is shooting. (`wary`: goes back from a weapon that somebody holds; the way back is this one's rows from the end to the beginning.)
    flees: gait(4.5, (x) => { x[NN] -= 3 * RAD; }), wary: still(5, (x, t, b) => { stands(x, t, b, { on: -1, deep: 0.5 }); x[LEAN] -= 4 * RAD; x[CL] -= 2 * RAD; for (let k = 0; k < 2; k += 1) hand(x, k, [0.06 + 0.02 * s_(t, 2, k * 0.4), -0.36 + 0.03 * s_(t, 3, k * 0.3), 0.50], { elbow: 20, bend: -34, palm: 0, shape: "open" }); head(x, 5 * s_(t, 1), 2); }),
    backs: gait(0.95, (x, t) => { swings(0.5)(x); x[LEAN] -= 4 * RAD; for (let k = 0; k < 2; k += 1) hand(x, k, [0.08, -0.38 + 0.02 * s_(t, 2), 0.48], { elbow: 20, bend: -30, palm: 0, shape: "open" }); }),
    handsUp: still(6, (x, t, b) => { stands(x, t, b, { on: 1, deep: 0.4 }); for (let k = 0; k < 2; k += 1) hand(x, k, [0.34 + 0.01 * s_(t, 3, k * 0.4), 0.46 + 0.01 * s_(t, 2, k * 0.3), 0.16], { elbow: 62, bend: -8, palm: 0, shape: "open" }); head(x, 4 * s_(t, 1), 3); }),
    cowers: still(5, (x, t, b) => { x.fill(0); const j = 0.004 * s_(t, 23); x[HY] = 0.36 * (b.stand / 0.95) + j; x[HZ] = -0.10; x[LEAN] = 30 * RAD; x[CL] = 30 * RAD; foot(x, 0, b.wide + 0.04, 0.10, { turn: 10, knee: 10, lift: 12 }); foot(x, 1, b.wide + 0.05, -0.14, { turn: 12, knee: 14, lift: 48 }); for (let k = 0; k < 2; k += 1) hand(x, k, [-0.12 + j, 0.34, 0.36], { elbow: 24, bend: 10, palm: 80, shape: "flat" }); head(x, 4 * s_(t, 2), 26 + 2 * s_(t, 3)); breath(x, t, 5); }),
    fallsFront: fall(1), fallsBack: fall(-1), liesFront: lain(1), liesBack: lain(-1),
    // With a rifle.
    aims: still(6, (x, t, b) => { stands(x, t, b, { on: 1, deep: 0.3 }); foot(x, 0, b.wide + 0.03, 0.20, { turn: 6, knee: 12 }); foot(x, 1, b.wide + 0.05, -0.17, { turn: 32, knee: 6 }); x[HY] -= 0.025; x[LEAN] += 5 * RAD; shoulders(x); }), aimsWalk: gait(1.15, (x) => { swings(0.35)(x); x[CT] = 0; x[NT] = 0; x[LEAN] += 4 * RAD; x[HY] -= 0.02; shoulders(x); }),
    rifle: still(9, (x, t, b) => { stands(x, t, b, { on: 1, deep: 0.6 }); low(x); head(x, 20 * s_(t, 1), 1); }), rifleRuns: gait(3.6, (x, t) => { x[CT] *= 0.4; low(x, 0.02 * s_(t, 2)); }),
    // An evening out: with a glass, and dancing (8 beats in 4 seconds; written down closer together, or the beat would be lost).
    drinks: still(9, (x, t, b) => { stands(x, t, b, { on: -1, deep: 1.1 }); sips(x, t, [-0.10, -0.50, 0.44]); head(x, 14 * s_(t, 1, 0.55), 1 - 5 * sip(t)); }), bars: still(9, (x, t, b) => { stands(x, t, b, { on: 1, deep: 1.2 }); x[LEAN] += 7 * RAD; hand(x, 0, [-0.06, -0.47, 0.50], { elbow: 30, bend: 0, palm: 15, shape: "relaxed" }); sips(x, t, [-0.02, -0.44, 0.52]); head(x, 26 * s_(t, 1, 0.5), 4 - 9 * sip(t)); }),
    danceA: dance((x, t, b) => { sways(x, t, b, 0.05); for (let k = 0; k < 2; k += 1) hand(x, k, [0.12 + 0.10 * s_(t, 4, k * 0.5), -0.44 + 0.07 * s_(t, 8, 0.2), 0.42 + 0.14 * s_(t, 4, 0.25 + k * 0.5)], { elbow: 24, bend: 8, palm: 40, shape: "relaxed" }); head(x, 12 * s_(t, 2), 4 + 5 * s_(t, 8, 0.1), 4 * s_(t, 4)); }),
    danceB: dance((x, t, b) => { sways(x, t, b, 0.045); x[CL] -= 5 * RAD; for (let k = 0; k < 2; k += 1) hand(x, k, [0.16 + 0.16 * s_(t, 4, k ? 0 : 0.5), 0.70 + 0.10 * s_(t, 8, k * 0.3), 0.18 + 0.06 * s_(t, 2)], { elbow: 40, bend: -6 + 12 * s_(t, 4), palm: 60, shape: "open" }); head(x, 16 * s_(t, 2, 0.2), -7 + 4 * s_(t, 8), 6 * s_(t, 4)); }),
    danceC: dance((x, t, b) => { sways(x, t, b, 0.03); x[YAW] += 20 * s_(t, 2) * RAD; x[CT] -= 26 * s_(t, 2, 0.04) * RAD; const w = soft(0.5 + 0.9 * s_(t, 1)); hand(x, 0, [0.30, -0.36 + 0.1 * s_(t, 4), 0.38], { elbow: 40, bend: 6, palm: 20, shape: "curled" }); hand(x, 1, [0.20 + 0.06 * s_(t, 4), -0.40 + 1.0 * w, 0.40 - 0.2 * w], { elbow: 34, bend: 4, palm: 40, shape: "open" }); head(x, -10 * s_(t, 2), 3 + 6 * s_(t, 8)); }),
    // Sitting.
    sitsDrinks: still(9, (x, t, b) => { seated(x, t, b, 2); x[CL] += 3 * RAD; hand(x, 0, [-0.10, -0.52, 0.48], { elbow: 26, bend: 4, palm: 15 }); sips(x, t, [-0.06, -0.46, 0.54]); head(x, 16 * s_(t, 1, 0.5), 2 - 7 * sip(t)); }),
    sits: still(9, (x, t, b) => { seated(x, t, b); head(x, 18 * s_(t, 1) + 6 * s_(t, 2, 0.3), 1 + 3 * s_(t, 1, 0.4)); }), eases: still(9, (x, t, b) => { seated(x, t, b, -13); x[CL] += 3 * RAD; hand(x, 0, [0.52, -0.50, -0.20], { elbow: 20, bend: 6 }); hand(x, 1, [0.02, -0.70, 0.42], { elbow: 24, bend: 10 }); foot(x, 1, 0.02, 0.60, { turn: 12, knee: 4 }); head(x, 20 * s_(t, 1, 0.2), -2 + 3 * s_(t, 1)); }),
    sitsOver: still(9, (x, t, b) => { seated(x, t, b, 14); x[CL] += 15 * RAD; for (let k = 0; k < 2; k += 1) hand(x, k, [-0.20 + 0.03 * k, -0.62, 0.52], { elbow: 34, bend: 4, palm: 20, shape: "clasp" }); head(x, 15 * s_(t, 1), -14 + 4 * s_(t, 1, 0.3)); }), sitsPane: still(8, (x, t, b) => { seated(x, t, b, -2); pane(x, t); x[CL] += 7 * RAD; head(x, 4 * s_(t, 1), 20 + 2 * s_(t, 2)); }),
    sitsTalk: still(8, (x, t, b) => { seated(x, t, b, 2); const g = s_(t, 5), w = soft(0.8 + s_(t, 1)); mixHand(x, 1, [0.04 + 0.12 * g, -0.44 + 0.06 * s_(t, 4), 0.52], w, { elbow: 16, bend: 8, palm: 50 + 20 * g, shape: "open" }); head(x, 4 * s_(t, 1), 1 + 4 * s_(t, 3), 3 * s_(t, 2)); x[CT] = 4 * g * w * RAD; }),
  };
};
void ROLL;
