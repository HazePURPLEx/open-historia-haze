// One person, from a row of numbers (where the hips are, how the back bends, where hands and feet go) to where every bone is. It keeps its
// own copies of everything, so nothing is made anew while they move.
import { Cover } from "./cover.js";
import { DEG, RAD, add, addMul, axes, between, clamp, cross, dist, dot, ease, hinge, len, lerp, limit, mix, mul, norm, put, q4, qback, qmul, qnorm, qput, qset, qx, qy, qz, set, soft, spin, square, sub, swing, turn, twistOf, unspin, v3 } from "./math.js";

const FINGER = (s) => [1, 2, 3, 4, 5].flatMap((f) => [1, 2, 3].map((j) => `finger${f}-${j}.${s}`));
const SIDE = (s) => ["clavicle", "shoulder01", "upperarm01", "upperarm02", "lowerarm01", "lowerarm02", "wrist"].map((n) => `${n}.${s}`).concat(FINGER(s), ["upperleg01", "upperleg02", "lowerleg01", "lowerleg02", "foot", "toe"].map((n) => `${n}.${s}`));
export const BONES = ["root", "spine05", "spine04", "spine03", "spine02", "spine01", "neck01", "neck02", "neck03", "head", ...SIDE("L"), ...SIDE("R")];
export const N = Object.fromEntries(BONES.map((n, i) => [n, i])), SIDES = ["L", "R"];
const parentName = (n) => { const [b, s] = n.split("."), S = s ? `.${s}` : "", chain = ["root", "spine05", "spine04", "spine03", "spine02", "spine01", "neck01", "neck02", "neck03", "head"], i = chain.indexOf(n); if (i >= 0) return i ? chain[i - 1] : null;
  const arm = ["spine01", "clavicle", "shoulder01", "upperarm01", "upperarm02", "lowerarm01", "lowerarm02", "wrist"], leg = ["root", "upperleg01", "upperleg02", "lowerleg01", "lowerleg02", "foot", "toe"], a = arm.indexOf(b), l = leg.indexOf(b);
  if (a > 0) return a === 1 ? "spine01" : arm[a - 1] + S; if (l > 0) return l === 1 ? "root" : leg[l - 1] + S; const [f, j] = b.slice(6).split("-"); return j === "1" ? `wrist${S}` : `finger${f}-${j - 1}${S}`; };
export const PARENT = BONES.map((n) => { const p = parentName(n); return p === null ? -1 : N[p]; });

// Where each number is in the row. Metres and radians, in the room. Then 12 for each arm and 6 for each leg.
export const HX = 0, HY = 1, HZ = 2, YAW = 3, LEAN = 4, ROLL = 5, TILT = 6, CT = 7, CL = 8, CS = 9, NT = 10, NN = 11, NK = 12, TRUNK = 13;
export const ARM = [13, 25], AO = 0, AU = 1, AF = 2, ELB = 3, PALM = 4, BEND = 5, WSIDE = 6, FING = 7;
export const LEG = [37, 43], FX = 0, FZ = 1, FY = 2, FDIR = 3, LIFT = 4, KNEE = 5, SIZE = 49;
// The back bends a little at each joint, more in the middle; so does the neck.
export const SPINE = [1, 2, 3, 4, 5], SHARE = [.13, .32, .54, .79, 1], NECKS = [6, 7, 8, 9], NSHARE = [.22, .48, .76, 1];
const STEP = SHARE.map((v, i) => v - (SHARE[i - 1] || 0)), NSTEP = NSHARE.map((v, i) => v - (NSHARE[i - 1] || 0));

// Fingers: [how far the knuckles bend, how far the next joint does, how straight the first finger stays, spread, the thumb], in degrees from a
// hand held quite flat (the third 0..1; the thumb from how it hangs by itself).
export const HANDS = { relaxed: [22, 32, .1, -3, 20], flat: [7, 9, .1, 0, -8], curled: [48, 56, 0, 0, 20], hold: [36, 44, 0, 1, 20], point: [76, 88, .96, 0, 34], fist: [84, 96, 0, -1, 42], open: [-6, 2, 0, 6, -14], thumb: [84, 96, 0, 0, -24], wrap: [13, 15, .15, .5, 0], clasp: [54, 58, 0, 0, 20], laced: [56, 46, 0, 3, 12], cup: [12, 14, 0, 1, -54] };

const END = .32, sat = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));   // (the last joint of a finger hardly bends until the one before it does: bent as much in a hand at rest, it looked like a claw)

const a1 = v3(), a2 = v3(), a3 = v3(), a4 = v3(), a5 = v3(), a6 = v3(), moved = v3(), qa = q4(), qb = q4(), qc = q4(), qd = q4(), qe = q4(), Y = v3(0, 1, 0), X = v3(1, 0, 0), Z = v3(0, 0, 1), DOWN = v3(0, -1, 0);

// How far each finger joint is already bent in the model, so that a shape means the same on every hand.
const bendsOf = (p, s, hand, palm) => { const out = new Float64Array(15), v = v3(); for (let f = 1; f <= 5; f += 1) { let was = 0; for (let j = 1; j <= 3; j += 1) { const r = p.rest[`finger${f}-${j}.${s}`], to = j < 3 ? p.rest[`finger${f}-${j + 1}.${s}`].head : r.tail; if (!to) continue; sub(v, to, r.head); const a = Math.atan2(dot(v, palm), dot(v, hand)); out[(f - 1) * 3 + j - 1] = f === 1 ? 0 : clamp(a - was, -.6, 1.2); was = a; } } return out; };
// How a back and a neck really stand: the small of the back in, the shoulders a little forward, the neck coming up out of them; in degrees.
export let THUMB = 1; export const setThumb = (v) => { THUMB = v; };
const EASY = [-3, -5, -2, 3, 6].map((d) => d * RAD), NEASY = [7, 4, 2, 0].map((d) => d * RAD);

export class Body {
  constructor(who) {
    this.who = who; this.P = BONES.map(() => v3()); this.Q = BONES.map(() => q4()); this.L = BONES.map(() => q4()); this.off = BONES.map(() => v3()); this.R = BONES.map(() => v3());
    this.x = new Float64Array(SIZE); this.person = null; this.version = -1; this.bones = null; this.H = v3(); this.chestPivot = v3(); this.neckPivot = v3(); this.bellyPivot = v3();
    this.ax = { lean: v3(), roll: v3(), tilt: v3(), ct: v3(), cl: v3(), cs: v3(), nt: v3(), nn: v3(), nk: v3() }; this.shrug = 0; this.quick = 0; this.bent = [false, false]; this.lower = who === "him" ? 1 : 0;
    this.sh = [v3(), v3()]; this.hipJ = [v3(), v3()]; this.palmAt = [v3(), v3()]; this.palmN = [v3(), v3()]; this.palmD = [v3(), v3()]; this.elbow = [v3(), v3()]; this.wrist = [v3(), v3()]; this.knee = [v3(), v3()]; this.ankle = [v3(), v3()]; this.ball = [v3(), v3()];
    this.lips = v3(); this.brow = v3(); this.eye = v3(); this.front = v3(); this.up = v3(); this.skull = v3(); this.flat = [0, 0]; this.legReach = [0, 0]; this.lifted = [0, 0];
    this.solids = Array.from({ length: 8 }, () => ({ bone: 0, share: 0, neck: 0, at: v3(), c: v3(), a: .1, b: .1, v: .1, off: 0 }));
    this.circle = SIDES.map(() => ({ c: v3(), u: v3(), v: v3(), r: 0, end: v3() })); this.kneeRing = SIDES.map(() => ({ u: v3(), v: v3(), r: 0 }));
  }

  // A person of A-1's, or an entry of skeleton.json. Measured again whenever their shape or clothes change.
  attach(person) { this.person = person; this.bones = person?.bones ? BONES.map((n) => person.bones[n] || null) : null; this.version = -1; this.measure(); return this; }
  measure() {
    const p = this.person; if (!p || (this.a && this.worn === Cover.of(p))) return false; this.worn = Cover.of(p); this.version = p.version ?? 0; const at = (n) => p.rest[n].head, R = this.R, rad = p.radii || {}, girth = p.girth || {};
    BONES.forEach((n, i) => { put(R[i], at(n)); }); BONES.forEach((n, i) => { PARENT[i] < 0 ? put(this.off[i], R[i]) : sub(this.off[i], R[i], R[PARENT[i]]); });
    const mid = this.mid = v3((R[N["upperleg01.L"]][0] + R[N["upperleg01.R"]][0]) / 2, (R[N["upperleg01.L"]][1] + R[N["upperleg01.R"]][1]) / 2, (R[N["upperleg01.L"]][2] + R[N["upperleg01.R"]][2]) / 2);
    this.rootOff = sub(v3(), R[0], mid); const g = (n) => girth[n] || [rad[n] || .1, (rad[n] || .1) * .7, (rad[n] || .1) * 1.15]; this.girth = Object.fromEntries(BONES.filter((n) => girth[n] || rad[n]).map((n) => [n, g(n)])); this.radius = BONES.map((n) => rad[n] ?? .03);
    // Arms and legs: how long, which way they lie at rest, and which way they bend.
    this.a = []; this.l = [];
    SIDES.forEach((s, k) => {
      const sh = R[N[`upperarm01.${s}`]], el = R[N[`lowerarm01.${s}`]], wr = R[N[`wrist.${s}`]], out = k ? -1 : 1, w = norm(v3(), sub(v3(), wr, sh)), h = square(v3(), sub(v3(), el, sh), w), n = cross(v3(), h, w), up = norm(v3(), sub(v3(), el, sh)), fore = norm(v3(), sub(v3(), wr, el));
      const i2 = R[N[`finger2-1.${s}`]], i5 = R[N[`finger5-1.${s}`]], i3 = R[N[`finger3-1.${s}`]], i1 = R[N[`finger1-1.${s}`]], t3 = R[N[`finger1-3.${s}`]], hand = norm(v3(), sub(v3(), i3, wr)), palm = norm(v3(), cross(v3(), sub(v3(), i2, wr), sub(v3(), i5, wr))); if (palm[0] * -out - palm[1] < 0) mul(palm, palm, -1); square(palm, palm, hand);
      const curl = norm(v3(), cross(v3(), hand, palm)), td = norm(v3(), sub(v3(), t3, i1)), tcurl = norm(v3(), cross(v3(), td, square(v3(), sub(v3(), i5, i1), td)));
      this.a.push({ out, a: dist(sh, el), b: dist(el, wr), len: dist(sh, el) + dist(el, wr), up, fore, n, bu: qback(q4(), axes(q4(), up, square(v3(), n, up))), bf: qback(q4(), axes(q4(), fore, square(v3(), n, fore))), hand, palm, curl, tcurl, bh: qback(q4(), axes(q4(), hand, palm)), handLong: dist(wr, i3), bend: bendsOf(p, s, hand, palm), base: sub(v3(), sh, R[5]), ids: ["clavicle", "shoulder01", "upperarm01", "upperarm02", "lowerarm01", "lowerarm02", "wrist"].map((b) => N[`${b}.${s}`]), fingers: FINGER(s).map((b) => N[b]), thick: Math.max(.012, (rad[`wrist.${s}`] || .022) * .72) });
      const hp = R[N[`upperleg01.${s}`]], kn = R[N[`lowerleg01.${s}`]], an = R[N[`foot.${s}`]], ball = R[N[`toe.${s}`]], lw = norm(v3(), sub(v3(), an, hp)), lh = square(v3(), Z, lw), ln = cross(v3(), lh, lw), th = norm(v3(), sub(v3(), kn, hp)), shn = norm(v3(), sub(v3(), an, kn));
      this.l.push({ out, a: dist(hp, kn), b: dist(kn, an), len: dist(hp, kn) + dist(kn, an), th, shn, bt: qback(q4(), axes(q4(), th, square(v3(), ln, th))), bs: qback(q4(), axes(q4(), shn, square(v3(), ln, shn))), hip: sub(v3(), hp, mid), high: an[1], heel: v3(0, -an[1], -.052), ball: v3(ball[0] - an[0], -an[1], ball[2] - an[2]), toe: sub(v3(), ball, an), ids: ["upperleg01", "upperleg02", "lowerleg01", "lowerleg02", "foot", "toe"].map((b) => N[`${b}.${s}`]), wide: hp[0] - mid[0], stand: an[0] - mid[0], standZ: an[2] - mid[2], raised: p.figure?.heel || 0 });
    });
    // (Nobody stands with their knees locked.)
    this.stand = mid[1] - Math.max(0, dist(R[N["upperleg01.L"]], R[N["foot.L"]]) - this.l[0].len * .9975); this.scale = this.stand / .95;
    // How far the hips' middle is from what they rest on: sitting, on the back, on the front, on a side.
    const gr = g("root"), gl = g("upperleg01.L"); this.sit = Math.max(.085, Math.min(.16, gl[1])); this.onBack = Math.max(.1, mid[2] - R[0][2] + gr[1]); this.onFront = Math.max(.09, R[0][2] - mid[2] + gr[0]); this.onSide = Math.max(.13, gr[2]);
    // What can't be walked through: [bone, height at rest, how tall].
    const s = this.solids, disc = (i, bone, y, v, name, share, o = {}) => { const e = s[i], [f, b, w] = g(name), c = R[bone]; e.bone = bone; e.share = share; e.neck = 0; set(e.at, 0, y - c[1], (f - b) / 2); e.a = w; e.b = (f + b) / 2; e.v = v; Object.assign(e, o); };
    disc(0, 0, mid[1] + .015, .13, "root", 0); disc(1, 2, (R[2][1] + R[4][1]) / 2 - .01, .12, "spine04", SHARE[1]); disc(2, 4, mix(R[4][1], R[5][1], .55), .13, "spine02", SHARE[3]); disc(3, 5, mix(R[5][1], R[6][1], .45), .11, "spine01", 1);
    const nk = g("neck02"); Object.assign(s[4], { bone: 7, share: 1, neck: NSHARE[1], a: nk[2], b: (nk[0] + nk[1]) / 2, v: .08 }); set(s[4].at, 0, .01, 0);
    Object.assign(s[5], { bone: 9, share: 1, neck: 1, a: .078, b: .1, v: .125 }); set(s[5].at, 0, .04, .002);
    SIDES.forEach((_, k) => { const e = s[6 + k], r = (rad[`upperarm01.${SIDES[k]}`] || .06) * .92; Object.assign(e, { bone: 5, share: 1, neck: 0, a: r, b: r, v: r }); put(e.at, this.a[k].base); });
    this.mouth = { lips: v3(...(p.mouth?.lips || [0, -.034, .11])), brow: v3(...(p.mouth?.forehead || [0, .11, .09])), nose: v3(...(p.mouth?.nose || [0, 0, .127])), chin: v3(...(p.mouth?.chin || [0, -.067, .1])), crown: v3(...(p.mouth?.crown || [0, .145, -.02])) }; const el = p.eyes?.left || [.03, .035, .08]; this.eyeMid = v3(0, el[1], el[2]); this.head_ = g("head"); (this.cover ||= new Cover(this)).measure(); for (let k = 0; k < 2; k += 1) { const A = this.a[k]; if (this.cover.palm[k]) A.thick = this.cover.palm[k] + .0015; A.tips = [0, 1, 2, 3, 4].map((f) => { const r = p.rest[BONES[A.fingers[f * 3 + 2]]]; return r?.tail ? sub(v3(), r.tail, r.head) : mul(v3(), A.hand, .02); }); { const i2 = this.off[A.fingers[3]], i5 = this.off[A.fingers[12]]; A.aside = norm(v3(), addMul(v3(), norm(v3(), sub(v3(), i2, i5)), A.hand, .55)); addMul(A.aside, A.aside, A.palm, -.12); norm(A.aside, A.aside); } A.fine = [0, 1, 2, 3, 4].map((f) => clamp(rad[BONES[A.fingers[f * 3 + 1]]] ?? .009, .006, .012)); } this.fit(); return true;
  }

  // The round shapes that stand for the trunk and head are cut to what is really there; and so are the places that are looked at for touching.
  fit() {
    const { R, solids: s, cover: C } = this, zc = C.tubes[0].o[2]; for (let i = 0; i < 4; i += 1) { const e = s[i], y = R[e.bone][1] + e.at[1], f = C.out(y, 0), k = C.out(y, Math.PI), w = (C.out(y, Math.PI / 2) + C.out(y, -Math.PI / 2)) / 2; e.a = w; e.b = (f + k) / 2; e.at[2] = zc + (f - k) / 2 - R[e.bone][2]; } for (let k = 0; k < 2; k += 1) { const e = s[6 + k]; e.a = e.b = e.v = Math.min(C.thick(3 + k, .2), .085); }
    // [bone, from the bone's end, how much of the back's and the neck's bend carries it, which way out]
    const T = C.tubes, list = this.spots_ = [], add_ = (tube, row, bone, share, neck, step) => { const t = T[tube], u = row / (t.rows - 1); for (let j = 0; j < 24; j += step) { const th = j / 24 * Math.PI * 2, r = t.at(u, th), at = v3(), out = v3(t.u[0] * Math.cos(th) + t.v[0] * Math.sin(th), t.u[1] * Math.cos(th) + t.v[1] * Math.sin(th), t.u[2] * Math.cos(th) + t.v[2] * Math.sin(th)); for (let c = 0; c < 3; c += 1) at[c] = t.o[c] + t.w[c] * u * t.long + out[c] * r - R[bone][c]; list.push({ bone, share, neck, at, out, head: tube === 2 }); } };
    for (let i = 3; i < T[0].rows - 2; i += 2) { const y = C.low + i / (T[0].rows - 1) * T[0].long; let b = 0; while (b < 5 && R[b + 1][1] < y) b += 1; add_(0, i, b, b ? SHARE[b - 1] : 0, 0, 2); } for (let i = 0; i < 11; i += 2) add_(2, i, 9, 1, 1, i === 0 || i === 10 ? 4 : 2); }

  // How high the middle of the hips is above what they rest on, as they are turned.
  rest(x = this.x) { qset(qa, 0, 0, 0, 1); qx(qa, qa, x[LEAN]); qy(qa, qa, x[ROLL]); qz(qa, qa, x[TILT]); unspin(a1, qa, DOWN); const s = a1[0] * this.onSide, d = a1[2] * (a1[2] < 0 ? this.onBack : this.onFront), u = a1[1] * this.sit; return Math.sqrt(s * s + d * d + u * u); }

  // Hips, back, neck and head.
  trunk(x = this.x) {
    const { P, Q, off, ax, H } = this; set(H, x[HX], x[HY], x[HZ]); const q = Q[0]; turn(q, Y, x[YAW]); spin(ax.lean, q, X); qx(q, q, x[LEAN]); spin(ax.roll, q, Y); qy(q, q, x[ROLL]); spin(ax.tilt, q, Z); qz(q, q, x[TILT]);
    spin(P[0], q, this.rootOff); add(P[0], P[0], H); const easy = .35 + .65 * soft((Math.cos(x[LEAN]) - .1) / .6); set(this.chestPivot, 0, 0, 0); set(this.neckPivot, 0, 0, 0);
    for (let i = 0; i < 5; i += 1) { const b = SPINE[i], w = SHARE[i], up = PARENT[b]; spin(a1, Q[up], off[b]); add(P[b], P[up], a1); qy(Q[b], q, x[CT] * w); qx(Q[b], Q[b], x[CL] * w + EASY[i] * easy); qz(Q[b], Q[b], x[CS] * w); addMul(this.chestPivot, this.chestPivot, P[b], STEP[i]); if (i === 1) { lerp(this.bellyPivot, P[1], P[2], STEP[1] / SHARE[1]); } }
    const c = Q[5]; spin(ax.ct, q, Y); qy(qa, q, x[CT]); spin(ax.cl, qa, X); spin(ax.cs, c, Z);
    for (let i = 0; i < 4; i += 1) { const b = NECKS[i], w = NSHARE[i], up = PARENT[b]; spin(a1, Q[up], off[b]); add(P[b], P[up], a1); qy(Q[b], c, x[NT] * w); qx(Q[b], Q[b], x[NN] * w + (NEASY[i] - EASY[4]) * easy); qz(Q[b], Q[b], x[NK] * w); addMul(this.neckPivot, this.neckPivot, P[b], NSTEP[i]); }
    const h = Q[9]; spin(ax.nt, c, Y); qy(qa, c, x[NT]); spin(ax.nn, qa, X); spin(ax.nk, h, Z);
    for (let k = 0; k < 2; k += 1) { spin(a1, c, this.a[k].base); add(this.sh[k], P[5], a1); spin(a1, q, this.l[k].hip); add(this.hipJ[k], H, a1); }
    spin(this.front, h, Z); spin(this.up, h, Y); this.inHead(this.lips, this.mouth.lips); this.inHead(this.brow, this.mouth.brow); this.inHead(this.eye, this.eyeMid); for (const s of this.solids) { spin(s.c, Q[s.bone], s.at); add(s.c, s.c, P[s.bone]); }
  }
  inHead(o, p) { spin(o, this.Q[9], p); return add(o, o, this.P[9]); }
  // The frame loose arms are kept in: the chest's, but hanging down a little when the chest leans.
  armFrame(o) { const c = this.Q[5]; spin(a1, c, Y); spin(a2, c, Z); const upright = soft((a1[1] - .35) / .5) * .55; if (upright < .001) return qput(o, c); const l = Math.hypot(a2[0], a2[2]); if (l < 1e-4) return qput(o, c); turn(qe, Y, Math.atan2(a2[0], a2[2])); return between(o, c, qe, upright); }
  // Where a loose hand is meant to be (the wrist), and its numbers for a place in the room.
  handGoal(o, k, x = this.x) { const i = ARM[k], a = this.a[k]; this.armFrame(qb); set(a3, x[i + AO] * a.out * a.len, x[i + AU] * a.len, x[i + AF] * a.len); spin(o, qb, a3); return add(o, o, this.sh[k]); }
  handBack(x, k, at) { const i = ARM[k], a = this.a[k]; this.armFrame(qb); sub(a3, at, this.sh[k]); unspin(a3, qb, a3); x[i + AO] = a3[0] * a.out / a.len; x[i + AU] = a3[1] / a.len; x[i + AF] = a3[2] / a.len; }

  // One arm: the wrist to `to`; the hand turned to `hand` as far as `hold` says, or else as its own numbers say. `elbow`: how far it swings, or the
  // way it points, against the chest (what it swings from turns right over where an arm passes that way: a way it points never does).
  arm(k, to, hand = null, hold = 0, elbow = this.x[ARM[k] + ELB]) {
    const A = this.a[k], { P, Q, x } = this, i = ARM[k], [cl, s1, u1, u2, f1, f2, wr] = A.ids, chest = Q[5], out = A.out;
    // The shoulder goes down, up and forward with the arm: from the model's arms-out to hanging, a fifth of it in the collar bone, a third in
    // the shoulder, the rest in the upper arm; going up, the collar bone gives little.
    sub(a1, to, this.sh[k]); const far = len(a1) / A.len; unspin(a1, chest, norm(a1, a1)); const high = Math.acos(clamp(-a1[1], -1, 1)) * DEG, lift = soft((high - 46) / 100) * 8 * RAD + this.shrug - (7 + (k === this.lower ? 2.4 : 0)) * RAD * (1 - soft((high - 6) / 36)), fwd = (6 * (1 - soft((high - 70) / 60)) + clamp(a1[2], -.5, 1) * 11 * soft(far * 1.3) + soft((far - .8) / .25) * a1[2] * 7) * RAD, inward = soft(-a1[0] * out * 1.2) * 9 * RAD;
    qset(qa, 0, 0, 0, 1); qy(qa, qa, -(fwd + inward) * out); qz(qa, qa, lift * out); qmul(Q[cl], chest, qa); spin(a2, chest, this.off[cl]); add(P[cl], P[5], a2); spin(a2, Q[cl], this.off[s1]); add(P[s1], P[cl], a2); spin(a2, Q[cl], this.off[u1]); add(P[u1], P[s1], a2);
    const S = P[u1]; put(a6, to);
    for (let pass = 0; pass < 3; pass += 1) {
      sub(a1, a6, S); const d = Math.max(len(a1), 1e-5), l = clamp(ease(d, A.len * .93, A.len * .9985), Math.abs(A.a - A.b) + .02, A.len * .9985), w = norm(a1, a1);
      // Which way the elbow points by itself: down and out, back when the arm hangs, outwards when it is up.
      unspin(a2, chest, w); const hang = soft((-a2[1] - .1) / .8), over = soft((a2[1] - .1) / .8), across = soft(-a2[0] * out * 1.3); set(a3, out * (.64 + over * .4 - across * .15 - hang * .34), -1 * (1 - hang * .85), -hang * 1.0 + over * .55 - .12); spin(a3, chest, a3); square(a3, a3, w); cross(a4, a3, w); const ring = this.circle[k]; put(ring.u, a3); mul(ring.v, a4, -out); let C = 1, D = 0; if (typeof elbow === "number") { C = Math.cos(elbow); D = Math.sin(elbow); } else { spin(a2, chest, elbow); const x = dot(a2, ring.u), y = dot(a2, ring.v), l = Math.hypot(x, y); if (l > 1e-4) { C = x / l; D = y / l; } } for (let j = 0; j < 3; j += 1) a3[j] = ring.u[j] * C + ring.v[j] * D;
      const c = clamp((A.a * A.a + l * l - A.b * A.b) / (2 * A.a * l), -1, 1), s = Math.sqrt(1 - c * c); addMul(ring.c, S, w, A.a * c); ring.r = A.a * s; addMul(ring.end, S, w, l); addMul(a4, mul(a4, w, c), a3, s); cross(a5, a3, w); // a4: along the upper arm; a5: the hinge
      axes(qa, a4, a5); qmul(qa, qa, A.bu); spin(a2, Q[cl], A.up); swing(qb, a2, a4); const far1 = 2 * Math.acos(clamp(Math.abs(qb[3]), 0, 1)) / RAD; qmul(qb, qb, Q[cl]); between(Q[s1], Q[cl], qb, .46 / Math.pow(1 + Math.pow(far1 * .46 / 20, 4), .25));
      spin(a2, Q[s1], this.off[u1]); add(a2, a2, P[s1]); sub(moved, a2, S); put(S, a2);   // (the upper arm hangs from the shoulder as it has turned by now: that is how it is drawn)
      between(Q[u1], qb, qa, .5); between(Q[u2], qb, qa, .9); addMul(P[u2], S, a4, len(this.off[u2])); spin(a2, Q[u1], this.off[u2]); add(P[u2], S, a2); spin(a2, Q[u2], this.off[f1]); add(P[f1], P[u2], a2);
      addMul(a2, S, w, l); sub(a2, a2, P[f1]); norm(a2, a2); axes(qc, a2, a5); if (Math.abs(dot(a2, a5)) > .002) { square(a5, a5, a2); axes(qc, a2, a5); } qmul(Q[f1], qc, A.bf); put(this.palmD[k], a2);
      // The hand: a turn along the forearm, shared out down it, and a bend at the wrist.
      const fore = this.palmD[k]; let tw = x[i + PALM]; qput(qd, Q[f1]); qmul(qd, turn(qe, fore, tw * out), Q[f1]); spin(a3, qd, A.curl); qmul(qd, turn(qe, a3, x[i + BEND]), qd); spin(a3, qd, A.palm); qmul(qd, turn(qe, a3, x[i + WSIDE] * out), qd);
      if (hand && hold > 0) between(qd, qd, hand, hold);
      qback(qe, Q[f1]); qmul(qe, qd, qe); if (qe[3] < 0) qset(qe, -qe[0], -qe[1], -qe[2], -qe[3]); tw = twistOf(qe, fore); const ok = limit(tw, 118 * RAD) * (1 - soft((Math.abs(tw) - 135 * RAD) / (42 * RAD))); turn(qa, fore, -tw); qmul(qe, qe, qa); if (qe[3] < 0) qset(qe, -qe[0], -qe[1], -qe[2], -qe[3]);
      const ang = 2 * Math.acos(clamp(qe[3], 0, 1)), most = 72 * RAD; if (ang > most * .7) { const g = Math.sqrt(1 - qe[3] * qe[3]) || 1; set(a3, qe[0] / g, qe[1] / g, qe[2] / g); turn(qe, a3, limit(ang, most)); }
      turn(qa, fore, ok); qmul(qa, qa, Q[f1]); qmul(Q[wr], qe, qa); turn(qa, fore, ok * .62); qmul(Q[f2], qa, Q[f1]); if (pass < 2) { spin(a2, Q[f1], this.off[f2]); add(P[f2], P[f1], a2); spin(a2, Q[f2], this.off[wr]); add(P[wr], P[f2], a2); if (d < A.len * .995) { sub(a2, to, P[wr]); add(a2, a2, moved); if (len(a2) < .03) add(a6, a6, a2); } }
    }
    spin(a2, Q[f1], this.off[f2]); add(P[f2], P[f1], a2); spin(a2, Q[f2], this.off[wr]); add(P[wr], P[f2], a2); put(this.elbow[k], P[f1]); put(this.wrist[k], P[wr]); spin(this.palmN[k], Q[wr], A.palm); spin(this.palmD[k], Q[wr], A.hand); addMul(this.palmAt[k], P[wr], this.palmD[k], A.handLong * .78);
    // (`shape`: five numbers in the row, in degrees. Bent well back, the thumb also comes in to lie along the hand.)
    const f = i + FING, spread = x[f + 3], straight = 1 - x[f + 2]; for (let j = 0; j < 15; j += 1) { const id = A.fingers[j], n = Math.floor(j / 3), m = j % 3, q = this.L[id]; if (n === 0) { const t = x[f + 4]; turn(q, A.tcurl, t * RAD * (m === 0 ? .55 : 1)); if (m === 0 && t < -20) { turn(qa, A.palm, (t + 20) * 1.6 * RAD * out * THUMB); qmul(q, qa, q); } continue; } const c = (m === 0 ? x[f] * (.82 + n * .075) : x[f + 1] * (m === 1 ? .9 + n * .04 : END + (.62 - END) * sat((x[f + 1] - 26) / 18))) * (n === 1 ? straight : 1); turn(q, A.curl, c * RAD - A.bend[j]); if (m === 0 && spread) { turn(qa, A.palm, (2.5 - n) * spread * RAD * out); qmul(q, qa, q); } }
  }

  // The fingers as bones: where each joint is and ends, from the wrist on. `at`: fifteen ends. Turns are read from L.
  digit(k, f, at) { const A = this.a[k], { P, Q, L, off } = this; let q = Q[A.ids[6]], p = P[A.ids[6]]; for (let m = 0; m < 3; m += 1) { const id = A.fingers[f * 3 + m]; if (m === 0) { spin(a1, q, off[id]); add(P[id], p, a1); } qmul(Q[id], q, L[id]); spin(a1, Q[id], m < 2 ? off[A.fingers[f * 3 + m + 1]] : A.tips[f]); add(at[m], P[id], a1); if (m < 2) put(P[A.fingers[f * 3 + m + 1]], at[m]); q = Q[id]; } }

  /** Walking in shoes with a heel: as a foot comes down in front, the hips give so far that its leg reaches the floor with the heel, and not with the toes first. On `x`, before `trunk`. */
  lands() {
    const { x } = this; let low = 0; if (!this.l[0].raised) return;
    for (let k = 0; k < 2; k += 1) {
      const l = this.l[k], i = LEG[k], lift = x[i + LIFT], comes = soft(-lift / (7 * RAD)); if (!comes) continue;
      turn(qb, Y, x[i + FDIR]); qx(qa, qb, lift); spin(a3, qb, l.heel); spin(a4, qa, l.heel); sub(a3, a3, a4); a3[0] += x[i + FX]; a3[1] += x[i + FY] + l.high; a3[2] += x[i + FZ];   // (its ankle)
      turn(qc, Y, x[YAW]); spin(a4, qc, l.hip); a4[0] += x[HX]; a4[1] += x[HY]; a4[2] += x[HZ]; const flat = Math.hypot(a4[0] - a3[0], a4[2] - a3[2]), long = l.len * .992, most = a3[1] + Math.sqrt(Math.max(0, long * long - flat * flat)); low = Math.max(low, comes * Math.min(.045, a4[1] - most));
    }
    x[HY] -= low;
  }
  // One leg. The foot is flat when it bears, and goes up on its toes by itself when the hips are too high for it.
  leg(k, knee = this.x[LEG[k] + KNEE]) {
    const l = this.l[k], { P, Q, x } = this, i = LEG[k], [t1, t2, s1, s2, ft, toe] = l.ids, S = this.hipJ[k], y = x[i + FY], dir = turn(qb, Y, x[i + FDIR]); let lift = x[i + LIFT];
    // (In shoes with a heel the foot is up on its ball already, and only so much more of that is left in it: about sixty degrees in all.)
    if (l.raised && lift > 0) lift *= Math.max(0, 1 - l.raised / 1.05);
    set(a1, x[i + FX], y + l.high, x[i + FZ]); sub(a2, S, a1); if (l.raised && lift < 0) { /* (coming down on a high heel, the ankle is that much further back: no need to reach for the floor with the toes) */ qx(qa, dir, lift); spin(a3, dir, l.heel); spin(a4, qa, l.heel); sub(a3, a3, a4); sub(a2, a2, a3); } const d0 = len(a2) || 1e-6, bears = soft((a2[1] / d0 - .12) / .35), most = l.len * (.9965 - .034 * this.quick), over = hinge(d0 - most, .006 + .03 * this.quick); if (over > 0 && bears > 0) lift = mix(lift, Math.max(lift, 0), soft(over / .015)) + Math.asin(clamp(over / Math.max(.45, a2[1] / d0) / (Math.hypot(l.ball[2], l.high) || .15), 0, .92)) * bears; if (l.raised) lift = Math.min(lift, 1.2 - l.raised); this.lifted[k] = lift; this.flat[k] = bears;
    // (Legs out along the floor lie on the backs of the heels, whatever is worn on them; on a side, on the edge of the foot.)
    let lies = .052; if (bears < 1 && this.cover) { a1[1] = y + .06; sub(a2, a1, S); norm(a2, a2); set(a4, 0, .38, 1); spin(a3, Q[0], a4); square(a3, a3, a2); lies = mix(.052, Math.max(.052, this.cover.shoe[3] * .92 + l.high * .38 + .004), soft(a3[1] * 1.3)); } a1[1] = y + mix(lies, l.high, bears);
    if (Math.abs(lift) > 1e-4) { const pivot = lift > 0 ? l.toe : l.heel; /* (a foot bends in its joint, and not on the floor below that: so its toes stay flat where they are) */ qx(qa, dir, lift); spin(a3, dir, pivot); add(a3, a3, a1); spin(a4, qa, pivot); sub(a1, a3, a4); } else qput(qa, dir);
    sub(a2, a1, S); const d = Math.max(len(a2), 1e-5), w = norm(a2, a2), L = clamp(ease(d, l.len * .992, l.len * .9998), Math.abs(l.a - l.b) + .03, l.len * .9995); this.legReach[k] = d / l.len;
    // The knee points between where the hips and where the foot are going, and never flips over when they disagree.
    let apart = (x[i + FDIR] - x[YAW]) % (2 * Math.PI); if (apart > Math.PI) apart -= 2 * Math.PI; else if (apart < -Math.PI) apart += 2 * Math.PI; const turned = limit(apart * .55, 46 * RAD) * bears * soft((2.9 - Math.abs(apart)) / .8); set(a4, Math.sin(turned), 0, Math.cos(turned)); spin(a3, Q[0], a4); spin(a5, Q[0], Y); for (let j = 0; j < 3; j += 1) a3[j] += a5[j] * .38 * (1 - bears * .6); square(a3, a3, w); cross(a4, a3, w); const o = knee * l.out, ring = this.kneeRing[k]; put(ring.u, a3); mul(ring.v, a4, l.out); for (let j = 0; j < 3; j += 1) a3[j] = a3[j] * Math.cos(o) + a4[j] * Math.sin(o);
    const c = clamp((l.a * l.a + L * L - l.b * l.b) / (2 * l.a * L), -1, 1), s = Math.sqrt(1 - c * c); ring.r = l.a * s; addMul(a4, mul(a4, w, c), a3, s); cross(a5, a3, w);
    axes(qc, a4, a5); qmul(qc, qc, l.bt); spin(a3, Q[0], l.th); swing(qd, a3, a4); qmul(qd, qd, Q[0]); between(Q[t1], qd, qc, .55); between(Q[t2], qd, qc, .92); put(P[t1], S); spin(a3, Q[t1], this.off[t2]); add(P[t2], S, a3); spin(a3, Q[t2], this.off[s1]); add(P[s1], P[t2], a3); put(this.knee[k], P[s1]);
    addMul(a2, S, w, L); sub(a2, a2, P[s1]); norm(a2, a2); square(a5, a5, a2); axes(qc, a2, a5); qmul(Q[s1], qc, l.bs); qput(Q[s2], Q[s1]); spin(a3, Q[s1], this.off[s2]); add(P[s2], P[s1], a3); spin(a3, Q[s2], this.off[ft]); add(P[ft], P[s2], a3); put(this.ankle[k], P[ft]);
    // Loose feet hang from the shin, toes a little down; on the knees they lie back flat.
    spin(a3, Q[s1], Z); const kneel = soft(-a3[1] * 1.4 - .3), loose = (24 + 44 * kneel) * RAD; qx(qd, Q[s1], loose); const flat = bears * soft((-a2[1] - .3) / .35); between(Q[ft], qd, qa, flat); if (lift > 0) between(Q[toe], Q[ft], dir, flat); else qput(Q[toe], Q[ft]);
    spin(a3, Q[ft], this.off[toe]); add(P[toe], P[ft], a3);
    // (A loose foot that would hang through the floor is tipped up till its ball lies on it.)
    if (flat < 1 && this.ground) { const low = this.ground(P[toe][0], P[toe][2]) + l.high + l.toe[1] - P[toe][1], r = hinge(low - .004, .004) * (1 - soft((low - .1) / .06)); if (r > 1e-5) { const far = len(a3), up = clamp(a3[1] + r, -far, far * .9), side = Math.hypot(a3[0], a3[2]) || 1e-6, f = Math.sqrt(far * far - up * up) / side; set(a4, a3[0] * f, up, a3[2] * f); swing(qd, a3, a4); qmul(Q[ft], qd, Q[ft]); qmul(Q[toe], qd, Q[toe]); add(P[toe], P[ft], a4); } }
    put(this.ball[k], P[toe]);
  }

  // Into the bones: each one's turn against its parent, and where the hips are.
  write() {
    const b = this.bones; if (!b) return; for (let i = 0; i < BONES.length; i += 1) { const o = b[i]; if (!o) continue; const l = this.L[i]; if (!(BONES[i].charCodeAt(0) === 102 && BONES[i].charCodeAt(1) === 105)) { if (PARENT[i] < 0) qput(l, this.Q[i]); else { qback(qa, this.Q[PARENT[i]]); qnorm(l, qmul(l, qa, this.Q[i])); } } o.quaternion.set(l[0], l[1], l[2], l[3]); }
    b[0]?.position.set(this.P[0][0], this.P[0][1], this.P[0][2]);
  }
}
export { DOWN, X, Y, Z };
