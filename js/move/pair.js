// The two of them together. Hips, backs and heads of both are worked out in one go: every link pulls on both ends, every body pushes back
// where it would be passed through, and what is left over is shared out by how easily each part gives (a neck before a back, a back before a
// step). Then legs go round each other, arms reach for what they hold, and elbows swing clear. The same numbers in always give the same
// people out, however they got there: nothing is remembered from the picture before.
import { RAD, add, addMul, axes, between, clamp, cross, dist, dot, hinge, hingeSlope, len, lerp, limit, mix, mul, nearest, norm, put, q4, qmul, qput, qset, set, soft, spin, square, sub, turn, twistOf, unspin, v3 } from "./math.js";
import { ARM, BEND as BEND_, PALM as PALM_, WSIDE as WSIDE_, BONES, Body, CL, CS, CT, ELB, FDIR, FING, FX, FY, FZ, HANDS, HX, HY, HZ, KNEE, LEAN, LEG, LIFT, N, NK, NN, NT, ROLL, SHARE, SIZE, TILT, TRUNK, X, Y, YAW, Z } from "./rig.js";
import { SPOTS, comingFrom, headRest, onTrunk } from "./spots.js";
import { frameOf } from "./pose.js";

const M = TRUNK * 2, H = new Float64Array(M * M), G = new Float64Array(M), J = new Float64Array(M), DX = new Float64Array(M), E0 = new Float64Array(64 * 4);
const t1 = v3(), t2 = v3(), t3 = v3(), t4 = v3(), t5 = v3(), t6 = v3(), t7 = v3(), t8 = v3(), pa = v3(), pb = v3(), na = v3(), out2 = [0, 0], q1 = q4(), q2 = q4();
// How readily each part gives: metres and radians.
const GIVE = new Float64Array(TRUNK); [[HX, .1], [HY, .034], [HZ, .1], [YAW, 7 * RAD], [LEAN, 5.5 * RAD], [ROLL, 2 * RAD], [TILT, 5 * RAD], [CT, 10 * RAD], [CL, 14 * RAD], [CS, 9 * RAD], [NT, 20 * RAD], [NN, 18 * RAD], [NK, 13 * RAD]].forEach(([i, v]) => { GIVE[i] = v; });
// As far as a back and a neck go: [part, least, most] in degrees.
const LIMITS = [[CT, -48, 48], [CL, -34, 66], [CS, -34, 34], [NT, -76, 76], [NN, -48, 46], [NK, -38, 38]];
const kinds = { kiss: 1, kisscheek: 2, kissbrow: 3, kisshand: 4, brows: 5, cheeks: 6, headshoulder: 7, headchest: 8, chests: 9, side: 10, leanback: 11, legs: 12, lap: 13, carry: 14, hold: 20 };
export const kindOf = (key) => kinds[key] || (key === "rest" || key === "ownhands" ? 22 : 21);

export class Pair {
  constructor() {
    this.b = [new Body("him"), new Body("her")]; this.ground = () => 0; this.base = [new Float64Array(SIZE), new Float64Array(SIZE)];
    this.look = [{ eyes: 0, lips: 0, hands: 0, down: 0, away: 0, camera: 0 }, { eyes: 0, lips: 0, hands: 0, down: 0, away: 0, camera: 0 }]; this.camera = v3(0, 1.5, 4); this.eyes = [[0, 0], [0, 0]];
    this.links = []; this.stiff = [1, 1]; this.pull = []; this.kissing = 0; this.lipGap = 9; this.wrists = [[v3(), v3()], [v3(), v3()]]; this.turns = [[q4(), q4()], [q4(), q4()]]; this.holds = [[0, 0], [0, 0]]; this.swung = [[0, 0], [0, 0]]; this.chosen = [[0, 0], [0, 0]]; this.slip = [[0, 0], [0, 0]]; this.balance = [null, null]; this.free = [[null, null], [null, null]]; this.approach = false; this.track = null; this.pushed = [[v3(), v3()], [v3(), v3()]]; this.kneeMoved = [[0, 0], [0, 0]]; this.feetGive = false; this.iterations = 6;
  }

  // ── one line of the sum: how a place on a body moves when each part of it gives ──
  clear() { J.fill(0); }
  // A place `p` of body `b` along `n`; `c`: how much of the back's bend carries it, `m`: how much of the neck's.
  place(b, p, c, m, n, s) {
    const B = this.b[b], o = b * TRUNK, a = B.ax; J[o + HX] += s * n[0]; J[o + HY] += s * n[1]; J[o + HZ] += s * n[2];
    sub(t1, p, B.H); cross(t1, t1, n); J[o + YAW] += s * t1[1]; J[o + LEAN] += s * dot(a.lean, t1); J[o + ROLL] += s * dot(a.roll, t1); J[o + TILT] += s * dot(a.tilt, t1);
    if (c > 0) { sub(t1, p, c < .5 ? B.bellyPivot : B.chestPivot); cross(t1, t1, n); J[o + CT] += s * c * dot(a.ct, t1); J[o + CL] += s * c * dot(a.cl, t1); J[o + CS] += s * c * dot(a.cs, t1); }
    if (m > 0) { sub(t1, p, B.neckPivot); cross(t1, t1, n); J[o + NT] += s * m * dot(a.nt, t1); J[o + NN] += s * m * dot(a.nn, t1); J[o + NK] += s * m * dot(a.nk, t1); }
  }
  // A direction `f` fixed to body `b`, along `n`.
  way(b, f, c, m, n, s) { const o = b * TRUNK, a = this.b[b].ax; cross(t1, f, n); J[o + YAW] += s * t1[1]; J[o + LEAN] += s * dot(a.lean, t1); J[o + ROLL] += s * dot(a.roll, t1); J[o + TILT] += s * dot(a.tilt, t1); if (c) { J[o + CT] += s * c * dot(a.ct, t1); J[o + CL] += s * c * dot(a.cl, t1); J[o + CS] += s * c * dot(a.cs, t1); } if (m) { J[o + NT] += s * m * dot(a.nt, t1); J[o + NN] += s * m * dot(a.nn, t1); J[o + NK] += s * m * dot(a.nk, t1); } }
  row(r, w) { const W = w * w; for (let i = 0; i < M; i += 1) { const ji = J[i]; if (ji === 0) continue; const k = W * ji; G[i] += k * r; const at = i * M; for (let j = i; j < M; j += 1) H[at + j] += k * J[j]; } }
  // Three lines at once: place `p` of `a` against place `q` of `b` (b < 0: a fixed place), wanted `e` apart. `w` metres⁻¹, for each way.
  meet(id, a, p, ca, ma, b, q, cb, mb, want, w, part) {
    for (let i = 0; i < 3; i += 1) { const n = i === 0 ? X : i === 1 ? Y : Z, e = p[i] - q[i] - want[i], at = id * 4 + i; if (this.first) E0[at] = e; const r = e - E0[at] * (1 - part); J.fill(0); this.place(a, p, ca, ma, n, 1); if (b >= 0) this.place(b, q, cb, mb, n, -1); this.row(r, (typeof w === "number" ? w : w[i]) * grip(part)); }
  }

  // `x`: what is asked of each (kept as it is); the answer is in body[0].x and body[1].x.
  trunks(links) {
    const [A, B] = this.b; for (let i = 0; i < 2; i += 1) { this.b[i].x.set(this.base[i]); this.b[i].trunk(); } this.looks(); const goal = this.goal ||= [new Float64Array(TRUNK), new Float64Array(TRUNK)], give = this.give ||= [new Float64Array(TRUNK), new Float64Array(TRUNK)];
    let round = 1; if (this.approach && this.approach !== "near") { // they turn to each other only as far as they aren't already
      spin(t2, A.Q[0], Z); spin(t3, B.Q[0], Z); sub(t4, B.H, A.H); t4[1] = 0; norm(t4, t4); const back = links.find((l) => l.w > 0 && kindOf(l.key) === 11), f = back ? Math.min(...(back.who === 0 ? [-dot(t2, t4), -dot(t3, t4)] : [dot(t2, t4), dot(t3, t4)])) : Math.min(dot(t2, t4), -dot(t3, t4)); round = mix(7, .6, soft((f - .1) / .6)); } let kiss = 0; for (let b = 0; b < 2; b += 1) { const x = this.b[b].x, o = this.b[b], low = 1 - soft((x[HY] - Math.min(x[LEG[0] + FY], x[LEG[1] + FY]) - o.stand * .62) / (o.stand * .25)), lie = 1 - soft((Math.cos(x[LEAN]) - .25) / .45); goal[b].set(x.subarray(0, TRUNK)); for (let i = 0; i < TRUNK; i += 1) { let g = GIVE[i]; if (i < 3) g *= 1 - low * (i === 1 ? .8 : .55); if (i === LEAN || i === TILT || i === ROLL || i === YAW) g *= 1 - low * .3 - lie * .55; if (i >= CT && i <= CS) g *= 1 - lie * .4; if (this.approach) g *= i < 3 ? (i === 1 ? 1 : mix(9, 5, low)) : i === YAW ? mix(round, .8, low) : .35; give[b][i] = g / this.stiff[b]; } }
    // What each kind of link asks of heads and hips before anybody has moved.
    let heads = 0; for (const l of links) { const w = l.w, me = l.who, you = 1 - me, P = this.b[me], Q = this.b[you]; if (w <= 0) continue; const k = kindOf(l.key); if (k <= 14) { const g = l.give ?? .5, mine = g < .5 ? mix(.12, 1, g * 2) : mix(1, 1.5, g * 2 - 1), yours = g > .5 ? mix(1, .12, g * 2 - 1) : mix(1.5, 1, g * 2); for (let i = 0; i < TRUNK; i += 1) { give[me][i] *= mix(1, mine, w); give[you][i] *= mix(1, yours, w); } }
      if (k === 1) { kiss = Math.max(kiss, w); const t = (l.tilt ?? 1) * w * (l.style === "deep" ? 26 : l.style === "peck" ? 16 : 21) * RAD; goal[0][NK] += t; goal[1][NK] += t; heads = Math.max(heads, w); }
      else if (k === 2) { goal[me][NK] += 6 * RAD * l.side * w; goal[you][NT] -= 12 * RAD * l.side * w; heads = Math.max(heads, w * .6); } else if (k === 3 || k === 5) { goal[0][NN] += (k === 5 ? 17 : me === 0 ? -6 : 14) * RAD * w; goal[1][NN] += (k === 5 ? 17 : me === 1 ? -6 : 14) * RAD * w; heads = Math.max(heads, w); } else if (k === 4) { goal[me][NN] += 20 * RAD * w; goal[me][CL] += 14 * RAD * w; } else if (k === 14) { goal[you][LEAN] -= 5 * RAD * w; goal[you][CL] -= 3 * RAD * w; }
      else if (k === 6) { for (let b = 0; b < 2; b += 1) { goal[b][NK] -= 5 * RAD * l.side * w; goal[b][NT] += 8 * RAD * l.side * w; } heads = Math.max(heads, w); } else if (k === 7 || k === 8) { sub(t2, Q.P[5], P.P[5]); unspin(t2, P.Q[5], t2); const s = clamp(t2[0] / .16, -1, 1); if (k === 7) { goal[me][NK] -= s * 24 * RAD * w; goal[me][CS] -= s * 6 * RAD * w; goal[me][NN] += 8 * RAD * w; } else { goal[me][NT] += (l.side || 1) * -52 * RAD * w * soft(1.2 - Math.abs(t2[0]) / .3); goal[me][NN] += 6 * RAD * w; } heads = Math.max(heads, w); goal[you][NK] += s * 5 * RAD * w; }
    }
    this.kissing = kiss; this.heads = heads; this.first = true;
    // Playing, how much each gives is known beforehand, smoothly over time: only the last little bit is worked out here.
    const known = this.track && !this.track.look ? this.track.trunk : null; this.known = Boolean(known); if (known) { for (let i = 0; i < links.length; i += 1) if (links[i].w > 0 && links[i].w < 1) this.link(i, links[i]); this.first = false; for (let b = 0; b < 2; b += 1) { const x = this.b[b].x; for (let i = 0; i < TRUNK; i += 1) { goal[b][i] += known[b][i]; x[i] = goal[b][i]; give[b][i] *= .3; } this.b[b].trunk(); } }
    for (let n = 0; n < this.iterations; n += 1) {
      H.fill(0); G.fill(0);
      for (let b = 0; b < 2; b += 1) { const x = this.b[b].x, o = b * TRUNK; for (let i = 0; i < TRUNK; i += 1) { const w = 1 / give[b][i], W = w * w; H[(o + i) * (M + 1)] += W; G[o + i] += W * (x[i] - goal[b][i]); }
        for (const [i, lo, hi] of LIMITS) { const up = x[i] - hi * RAD, dn = lo * RAD - x[i], m = 3 * RAD, r = hinge(up, m) - hinge(dn, m), k = hingeSlope(up, m) + hingeSlope(dn, m); if (k > 0) { const W = (1 / (2 * RAD)) ** 2 * k; H[(o + i) * (M + 1)] += W; G[o + i] += W * r; } }
        // Never lower than what is under them, nor higher than the legs can reach.
        const B1 = this.b[b], y = Math.min(goal[b][HY], this.floor[b]) - x[HY], h = hinge(y, .004); if (h > 0) { J.fill(0); J[o + HY] = -hingeSlope(y, .004); this.row(h, 1 / .004); }
        for (let k = 0; k < 2; k += 1) { const i = LEG[k], l = B1.l[k]; set(pa, x[i + FX], x[i + FY] + l.high, x[i + FZ]); sub(t2, B1.hipJ[k], pa); const d = len(t2) || 1e-6; norm(t2, t2); if (this.approach) continue; const bears = soft((t2[1] - .12) / .35), a = d - l.len * .996, c = a - .055, ra = hinge(a, .004), rc = hinge(c, .01); if (ra > 0) { J.fill(0); this.place(b, B1.hipJ[k], 0, 0, t2, hingeSlope(a, .004)); this.row(ra, mix(1 / .01, 1 / .05, bears)); if (rc > 0) { J.fill(0); this.place(b, B1.hipJ[k], 0, 0, t2, hingeSlope(c, .01)); this.row(rc, 1 / .006); } } }
      }
      for (let i = 0; i < links.length; i += 1) if (links[i].w > 0) this.link(i, links[i]); this.first = false;
      for (const p of this.pull) this.tug(p);
      // (Walking up to each other they keep to the line between them.)
      if ((this.approach || (this.feetGive && links.length && !this.pull.length)) && !links.some((l) => l.key === "legs")) { const L = this.line ||= v3(); if (n === 0) { sub(L, B.H, A.H); L[1] = 0; if (len(L) < .05) spin(L, A.Q[0], Z); norm(L, L); set(L, L[2], 0, -L[0]); } J.fill(0); this.place(0, A.H, 0, 0, L, 1); this.place(1, B.H, 0, 0, L, -1); const e = dot(sub(t6, A.H, B.H), L); if (n === 0) this.aside = e; this.row(this.approach ? e : e - this.aside, this.approach ? 1 / .02 : 1 / .05); }
      if (this.together) this.bodies(); for (let i = 0; i < M; i += 1) H[i * (M + 1)] *= 1.02; this.solve(); const calm = n < 2 ? 1 : n < 4 ? .85 : .6; for (let b = 0; b < 2; b += 1) { const x = this.b[b].x, o = b * TRUNK; for (let i = 0; i < TRUNK; i += 1) x[i] -= calm * (i < 3 ? limit(DX[o + i], .5) : limit(DX[o + i], .6)); this.b[b].trunk(); }
    }
  }
  // H·DX = G, by halves (H is the same both ways round the diagonal).
  solve() {
    for (let i = 0; i < M; i += 1) { const ii = i * M; let d = H[ii + i]; for (let k = 0; k < i; k += 1) { const u = H[k * M + i]; d -= u * u; } d = Math.sqrt(Math.max(d, 1e-9)); H[ii + i] = d; const inv = 1 / d; for (let k = 0; k < i; k += 1) { const kk = k * M, u = H[kk + i]; if (u === 0) continue; for (let j = i + 1; j < M; j += 1) H[ii + j] -= u * H[kk + j]; } for (let j = i + 1; j < M; j += 1) H[ii + j] *= inv; }
    for (let i = 0; i < M; i += 1) { let v = G[i]; for (let k = 0; k < i; k += 1) v -= H[k * M + i] * DX[k]; DX[i] = v / H[i * M + i]; } for (let i = M - 1; i >= 0; i -= 1) { let v = DX[i]; for (let j = i + 1; j < M; j += 1) v -= H[i * M + j] * DX[j]; DX[i] = v / H[i * M + i]; }
  }
  // Turning the head to what they look at; the eyes do the rest (see `sight`).
  looks() { for (let b = 0; b < 2; b += 1) { const o = (this.lookAdds ||= [[0, 0], [0, 0]])[b]; this.lookOf(b, o); } for (let b = 0; b < 2; b += 1) { const x = this.b[b].x, o = this.lookAdds[b]; x[NT] += o[0]; x[NN] += o[1]; this.b[b].trunk(); } }
  lookOf(b, out) { const L = this.look[b], B = this.b[b], O = this.b[1 - b]; let yaw = 0, pitch = 0; const to = (w, p) => { if (w <= 0) return; sub(t2, p, B.eye); const l = len(t2), near = soft((l - .1) / .3); unspin(t2, B.Q[5], t2); norm(t2, t2); const flat = Math.hypot(t2[0], t2[2]), round = Math.atan2(t2[0], t2[2]), seen = 1 - soft((Math.abs(round) - 95 * RAD) / (65 * RAD)); yaw += w * near * seen * limit(round * .84, 72 * RAD) * soft(flat * 2); pitch += w * near * limit(-Math.atan2(t2[1], flat) * .72, 40 * RAD); };
    to(L.eyes, O.eye); to(L.lips, O.lips); if (L.hands > 0) { O.handGoal(t5, 0); O.handGoal(t6, 1); to(L.hands, lerp(t3, t5, t6, .5)); } to(L.camera, this.camera); pitch += L.down * 24 * RAD; sub(t2, O.eye, B.eye); unspin(t2, B.Q[5], t2); yaw -= L.away * (t2[0] >= 0 ? 1 : -1) * 34 * RAD; pitch += L.away * 6 * RAD; out[0] = yaw; out[1] = pitch; return out; }
  sight(b) { const L = this.look[b], B = this.b[b], O = this.b[1 - b], e = this.eyes[b]; let x = 0, y = 0; const to = (w, p) => { if (w <= 0) return; sub(t2, p, B.eye); const l = len(t2), near = soft((l - .07) / .2); unspin(t2, B.Q[9], t2); norm(t2, t2); x += w * near * Math.atan2(t2[0], Math.max(.2, t2[2])) * soft((t2[2] + .75) / .6); y += w * near * Math.asin(clamp(t2[1], -1, 1)); }; to(L.eyes, O.eye); to(L.lips, O.lips); to(L.hands, lerp(t3, O.wrist[0], O.wrist[1], .5)); to(L.camera, this.camera); y -= L.down * .3; e[0] = clamp(x / .5, -1, 1); e[1] = clamp(y / .42, -.85, 1); }

  // What a link asks of the hips, backs and heads of both.
  link(id, l) {
    const me = l.who, you = 1 - me, P = this.b[me], Q = this.b[you], w = l.w, k = kindOf(l.key);
    if (k === 1) { // lips to lips, facing each other
      sub(t4, Q.front, P.front); norm(t4, t4); const gap = l.gap ?? 0; mul(t5, t4, gap); this.meet(id, me, P.lips, 1, 1, you, Q.lips, 1, 1, t5, 1 / .0015, w); for (let i = 0; i < 3; i += 1) { const n = i === 0 ? X : i === 1 ? Y : Z; J.fill(0); this.way(me, P.front, 1, 1, n, 1); this.way(you, Q.front, 1, 1, n, 1); this.row(P.front[i] + Q.front[i] - (l.tip ?? (l.style === "deep" ? .29 : .21)) * (P.up[i] + Q.up[i]), w / .13); } return; }
    if (k === 2 || k === 6) { const s = l.side || 1; if (k === 2) { set(t4, s * .058, Q.mouth.lips[1] + .018, Q.mouth.lips[2] - .034); Q.inHead(pb, t4); set(t5, s * .8, 0, .6); spin(t5, Q.Q[9], t5); put(pa, P.lips); mul(t6, t5, l.gap ?? 0); this.meet(id, me, pa, 1, 1, you, pb, 1, 1, t6, 1 / .003, w); for (let i = 0; i < 3; i += 1) { const n = i === 0 ? X : i === 1 ? Y : Z; J.fill(0); this.way(me, P.front, 1, 1, n, 1); this.way(you, t5, 1, 1, n, 1); this.row(P.front[i] + t5[i], w / .5); } return; }
      set(t4, s * .07, P.mouth.lips[1] + .03, P.mouth.lips[2] - .055); P.inHead(pa, t4); set(t4, s * .07, Q.mouth.lips[1] + .03, Q.mouth.lips[2] - .055); Q.inHead(pb, t4); set(t6, 0, 0, 0); this.meet(id, me, pa, 1, 1, you, pb, 1, 1, t6, 1 / .004, w); return; }
    if (k === 3) { put(pb, Q.brow); mul(t6, Q.front, .003); this.meet(id, me, P.lips, 1, 1, you, pb, 1, 1, t6, 1 / .003, w); for (let i = 0; i < 3; i += 1) { const n = i === 0 ? X : i === 1 ? Y : Z; J.fill(0); this.way(me, P.front, 1, 1, n, 1); this.way(you, Q.front, 1, 1, n, 1); this.row(P.front[i] + Q.front[i], w / .5); } return; }
    if (k === 4) { this.handSpot(l, pb); set(t6, 0, .03, 0); add(pb, pb, t6); set(t6, 0, 0, 0); this.meet(id, me, P.lips, 1, 1, -1, pb, 0, 0, t6, 1 / .06, w); return; }
    if (k === 5) { sub(t4, Q.front, P.front); norm(t4, t4); mul(t6, t4, .002); this.slack ||= [1 / .002, 1 / .06, 1 / .002]; this.meet(id, me, P.brow, 1, 1, you, Q.brow, 1, 1, t6, this.slack, w); sub(t5, Q.eye, P.eye); for (let i = 0; i < 3; i += 1) { const n = i === 0 ? X : i === 1 ? Y : Z; J.fill(0); this.way(me, P.up, 1, 1, n, 1); this.way(you, Q.up, 1, 1, n, -1); this.row(P.up[i] - Q.up[i] - (P.front[i] - Q.front[i]) * .34, w / .1); } return; }
    if (k === 7 || k === 8) { const s = l.side || 1; const stand = soft((P.H[1] - Math.min(P.x[LEG[0] + FY], P.x[LEG[1] + FY]) - P.stand * .6) / (P.stand * .25)); headRest(Q, l.key, s, P.P[5], .086, pb, stand, P.solids[5].c[1]); put(pa, P.solids[5].c); set(t6, 0, 0, 0); this.soften ||= [0, 0, 0]; this.soften[0] = this.soften[2] = 1 / mix(.006, .013, stand); this.soften[1] = 1 / mix(.006, .06, stand); this.meet(id, me, pa, 1, 1, you, pb, 1, 0, t6, this.soften, w); return; }
    if (k === 9 || k === 11) { const c = P.solids[2], d = Q.solids[2]; spin(t4, Q.Q[5], Z); t4[1] = 0; norm(t4, t4); set(t5, t4[2], 0, -t4[0]); const D = c.b + d.b, s = k === 9 ? 1 : 1, e = dot(sub(t6, c.c, d.c), t4) - D * .97 * s, lat = dot(t6, t5), at = id * 4; if (this.first) { E0[at] = e; E0[at + 1] = lat; } const r = grip(w); J.fill(0); this.place(me, c.c, SHARE[3], 0, t4, 1); this.place(you, d.c, SHARE[3], 0, t4, -1); this.row(e - E0[at] * (1 - w), r / .006); J.fill(0); this.place(me, c.c, SHARE[3], 0, t5, 1); this.place(you, d.c, SHARE[3], 0, t5, -1); this.row(lat - E0[at + 1] * (1 - w), r / (k === 9 ? .16 : .06));
      spin(t6, P.Q[5], Z); const f = k === 9 ? 1 : -1; for (let i = 0; i < 3; i += 2) { const n = i === 0 ? X : Z; J.fill(0); spin(t7, P.Q[5], Z); spin(t8, Q.Q[5], Z); this.way(me, t7, 1, 0, n, 1); this.way(you, t8, 1, 0, n, f); this.row((t7[i] + f * t8[i]) * w, r / .35); } return; }
    if (k === 10) { const s = l.side || 1, c = P.solids[3], d = Q.solids[3]; spin(t4, Q.Q[5], X); t4[1] = 0; norm(t4, t4); set(t5, -t4[2], 0, t4[0]); const D = (P.a[0].base[0] + Q.a[0].base[0] + P.solids[6].a + Q.solids[6].a) * .97, e = dot(sub(t6, c.c, d.c), t4) - s * D, f = dot(t6, t5), at = id * 4; if (this.first) { E0[at] = e; E0[at + 1] = f; } const r = grip(w); J.fill(0); this.place(me, c.c, 1, 0, t4, 1); this.place(you, d.c, 1, 0, t4, -1); this.row(e - E0[at] * (1 - w), r / .006); J.fill(0); this.place(me, c.c, 1, 0, t5, 1); this.place(you, d.c, 1, 0, t5, -1); this.row(f - E0[at + 1] * (1 - w), r / .05); return; }
    if (k === 12) { spin(t4, Q.Q[0], X); t4[1] = 0; norm(t4, t4); const e = dot(sub(t6, P.H, Q.H), t4) - (P.l[0].wide + Q.l[0].wide) * .42 * (l.side || -1), at = id * 4; if (this.first) E0[at] = e; J.fill(0); this.place(me, P.H, 0, 0, t4, 1); this.place(you, Q.H, 0, 0, t4, -1); this.row(e - E0[at] * (1 - w), grip(w) / .02); if (this.approach) { sub(t6, P.H, Q.H); t6[1] = 0; const d = len(t6) || 1e-6, r = hinge(d - P.solids[0].b - Q.solids[0].b - .12, .02); if (r > 0) { mul(t6, t6, 1 / d); J.fill(0); this.place(me, P.H, 0, 0, t6, 1); this.place(you, Q.H, 0, 0, t6, -1); this.row(r, 1 / .03); } } return; }
    if (k === 13) { lerp(pb, Q.hipJ[0], Q.hipJ[1], .5); lerp(t4, Q.kneeWas[0], Q.kneeWas[1], .5); lerp(pb, pb, t4, .47); pb[1] += Q.radius[N["upperleg02.L"]] * .95 + P.sit * .96; set(t6, 0, 0, 0); this.meet(id, me, P.H, 0, 0, you, pb, 0, 0, t6, 1 / .006, w); return; }
    if (k === 14) { spin(t4, Q.Q[5], Z); spin(t5, Q.Q[5], Y); addMul(pb, Q.P[3], t4, Q.solids[2].b + P.onSide * .78); addMul(pb, pb, t5, -.02); set(t6, 0, 0, 0); this.meet(id, me, P.H, 0, 0, you, pb, SHARE[2], 0, t6, 1 / .006, w); return; }
    // Hands: only when the arm can't get there does the body come along.
    if (k === 21) { const S = SPOTS[l.key]; if (!S || l.own) return; const from = P.sh[l.k]; if (S.late || l.key === "knee") { const i = l.key === "knee" ? 0 : 5; spin(pb, Q.Q[i], l.near); add(pb, pb, Q.P[i]); } else (this.hint(l), S.at(Q, l.side, l.u, l.v, from, pb, na, P.a[l.k].len)); const share = l.key === "knee" ? 0 : l.key === "waist" || l.key === "small" ? SHARE[1] : 1, neck = /cheek|chin|hair|neck/.test(l.key) ? 1 : 0; this.reach(id, me, from, P.a[l.k], you, pb, share, neck, w, 1); }
    else if (k === 20) { const a = P.sh[l.k], b = Q.sh[l.other]; sub(t4, a, b); const d = len(t4) || 1e-6; mul(t4, t4, 1 / d); const r = hinge(d - (P.a[l.k].len + Q.a[l.other].len) * .985, .02); if (r <= 0) return; J.fill(0); this.place(me, a, 1, 0, t4, 1); this.place(you, b, 1, 0, t4, -1); this.row(r, grip(w) / .006); }
  }
  hint(l) { if (l.own) return comingFrom(0); spin(t1, this.b[0].Q[5], Z); spin(t2, this.b[1].Q[5], Z); return comingFrom((l.k ? 1 : -1) * clamp(-(t1[0] * t2[0] + t1[2] * t2[2]) * 1.5, -1, 1)); }
  // The shoulder may be no further than the arm is long.
  reach(id, me, from, arm, you, p, share, neck, w, k) { sub(t4, from, p); const d = len(t4) || 1e-6; mul(t4, t4, 1 / d); const over = d - (you < 0 ? arm.len * 1.03 : arm.len * .955 + arm.handLong * .55), r = hinge(over, .02); if (r <= 0) return; J.fill(0); this.place(me, from, 1, 0, t4, 1); if (you >= 0) this.place(you, p, share, neck, t4, -1); this.row(r * k, grip(w) / .012); }
  tug(p) { const B = this.b[p.b]; if (p.kind === "arm") { sub(t4, B.sh[p.k], p.to); const d = len(t4) || 1e-6; mul(t4, t4, 1 / d); const r = hinge(d - B.a[p.k].len * .97, .02); if (r <= 0) return; J.fill(0); this.place(p.b, B.sh[p.k], 1, 0, t4, 1); this.row(r, 1 / .006); return; }
    if (p.kind === "steady") { // weight over the feet
      const x = B.x; mul(t4, B.H, .5); addMul(t4, t4, B.P[5], .35); addMul(t4, t4, B.P[9], .15); for (const i of [0, 2]) { const n = i ? Z : X; J.fill(0); this.place(p.b, B.H, 0, 0, n, .5); this.place(p.b, B.P[5], .8, 0, n, .35); this.place(p.b, B.P[9], 1, .3, n, .15); this.row(t4[i] - p.to[i], p.w); } void x; return; }
    const at = p.kind === "head" ? B.solids[5].c : p.kind === "chest" ? B.solids[3].c : B.H; for (let i = 0; i < 3; i += 1) { if (p.free === i) continue; const n = i === 0 ? X : i === 1 ? Y : Z; J.fill(0); this.place(p.b, at, p.kind === "hips" ? 0 : 1, p.kind === "head" ? 1 : 0, n, 1); this.row(at[i] - p.to[i], p.w); } }

  // Bodies push each other away where one would be inside the other: the least that gets them out, a little softly, as cloth and flesh give.
  bodies() {
    const [A, B] = this.b, skip = this.heads; for (let i = 0; i < 8; i += 1) { const a = A.solids[i]; for (let j = 0; j < 8; j += 1) { const b = B.solids[j]; sub(t2, a.c, b.c); const d2 = dot(t2, t2), most = Math.max(a.a, a.b, a.v) + Math.max(b.a, b.b, b.v); if (d2 > most * most) continue; const d = Math.sqrt(d2) || 1e-4; mul(t2, t2, 1 / d); let need = radius(A, a, t2) + radius(B, b, t2); if ((i >= 4 && i < 6) && (j >= 4 && j < 6)) need *= mix(.97, .86, skip); else if (i >= 4 || j >= 4) need *= mix(.97, .86, skip); else need *= .955; const p = need - d, r = hinge(p, .008); if (r <= 0) continue;
      const s = hingeSlope(p, .008); J.fill(0); this.place(0, a.c, a.share, a.neck, t2, -s); this.place(1, b.c, b.share, b.neck, t2, s); this.row(r, this.known ? 1 / .08 : 1 / .0045); } }
  }

  // ── hands ──
  // Where two hands meet: between where each would be by itself.
  meeting(l, o) {
    const P = this.b[l.who], Q = this.b[1 - l.who]; if (l.mid) { frameOf(this.b[0], this.b[1], t2, t3); const m = l.mid; set(o, t2[0] + t3[0] * m[0] - t3[2] * m[2], t2[1] + m[1], t2[2] + t3[2] * m[0] + t3[0] * m[2]); } else { P.handGoal(t2, l.k); Q.handGoal(t3, l.other); lerp(o, t2, t3, l.give ?? .5); }
    // Joined hands come in to where both arms can have them, before anybody has to lean.
    for (let n = 0; n < 4; n += 1) for (const [B, k] of n % 2 ? [[P, l.k], [Q, l.other]] : [[Q, l.other], [P, l.k]]) { sub(t2, B.sh[k], o); const d = len(t2) || 1e-6, r = hinge(d - B.a[k].len * .97, .02); if (r > 0) addMul(o, o, t2, r / d); } return o; }
  middle(l, at) { frameOf(this.b[0], this.b[1], t2, t3); sub(t4, at, t2); return (l.mid = v3(t4[0] * t3[0] + t4[2] * t3[2], t4[1], -t4[0] * t3[2] + t4[2] * t3[0])); }
  handSpot(l, o) { if (l.mid) { frameOf(this.b[0], this.b[1], t2, t3); const m = l.mid; return set(o, t2[0] + t3[0] * m[0] - t3[2] * m[2], t2[1] + m[1], t2[2] + t3[2] * m[0] + t3[0] * m[2]); } this.b[1 - l.who].handGoal(o, l.side > 0 ? 0 : 1); return o; }
  // Where the wrist has to be, and how the hand is turned, for a palm to lie at `p` with `n` coming out of what it lies on.
  lay(b, k, p, n, S, l, to, turn) {
    const B = this.b[b], A = B.a[k], from = B.bent[k] ? B.elbow[k] : B.sh[k]; sub(t4, p, from); norm(t4, t4); mul(t5, n, -1); square(t6, t4, n); if (S.fingers) { S.fingers(l.own ? B : this.b[1 - b], l.side, t7); square(t7, t7, n); const lie = S.lie ?? .5; lerp(t6, t6, t7, lie); square(t6, t6, n); } else if (l.lie) { square(t7, l.lie, n); lerp(t6, t6, t7, .6); square(t6, t6, n); }
    addMul(to, p, n, A.thick); addMul(to, to, t6, -A.handLong * (S.reach ?? .74)); axes(q1, t6, t5); qmul(turn, q1, A.bh); }
  arms(asked) {
    const links = this.withArms ||= []; links.length = 0; for (const l of asked) { links.push(l); if (l.arms && l.w > 0) for (const h of l.arms) { h.w = l.w; links.push(h); } }
    const kinds = this.handLinks ||= [[[], []], [[], []]]; for (const a of kinds) for (const h of a) h.length = 0; let late = false;
    for (const l of links) { if (l.w <= 0) continue; const k = kindOf(l.key); if (k === 20) { kinds[l.who][l.k].push(l); kinds[1 - l.who][l.other].push(l); late = true; } else if (k === 21) { kinds[l.who][l.k].push(l); if (SPOTS[l.key]?.late) late = true; } else if (k === 22) kinds[l.who][l.k].push(l); else if (k === 4) { kinds[1 - l.who][l.side > 0 ? 0 : 1].push(l); } }
    for (let b = 0; b < 2; b += 1) for (let k = 0; k < 2; k += 1) { const B = this.b[b], to = this.wrists[b][k]; B.bent[k] = false; if (this.free[b][k]) put(to, this.free[b][k]); else { B.handGoal(to, k); this.clearOf(b, k, to); } this.swung[b][k] = B.x[ARM[k] + ELB]; this.holds[b][k] = 0; if (late || !kinds[b][k].length) B.arm(k, to); }
    this.late = late; for (let b = 0; b < 2; b += 1) for (let k = 0; k < 2; k += 1) this.slip[b][k] = this.track && !this.track.look ? this.track.slip[b][k] : 0;
    for (let pass = 0; pass < (late ? 4 : 2); pass += 1) for (let b = 0; b < 2; b += 1) for (let k = 0; k < 2; k += 1) if (kinds[b][k].length) this.aim(b, k, pass);
    // An arm round the shoulders goes behind the neck: its elbow points up and to the other's back, not across their chest.
    for (const l of links) if (l.key === "around" && l.w > 0) { const B = this.b[l.who], ring = B.circle[l.k], Q = this.b[1 - l.who]; spin(t4, Q.Q[5], Z); mul(t4, t4, -1); spin(t5, Q.Q[5], Y); addMul(t4, t4, t5, .75); const u = dot(t4, ring.u), v = dot(t4, ring.v); if (Math.hypot(u, v) > .05) { let o = Math.atan2(v, u); if (o < -1.4) o += 2 * Math.PI; this.swung[l.who][l.k] = mix(this.swung[l.who][l.k], o, soft(l.w)); if (!this.track || this.track.look) this.bendTo(l.who, l.k, this.swung[l.who][l.k]); } }
    for (let b = 0; b < 2; b += 1) for (let k = 0; k < 2; k += 1) if (this.track && !this.track.look) this.bendTo(b, k, this.track.arm[b][k]); else if (!this.roundThem(b, k) && !this.track) this.elbows(b, k);
  }
  // One hand, to all that it holds.
  aim(b, k, pass) {
    const late = this.late; const list = this.handLinks[b][k], B = this.b[b], to = this.wrists[b][k], q = this.turns[b][k]; let sum = 0; set(to, 0, 0, 0); let first = true;
      if (pass || late) B.bent[k] = true;
      for (const l of list) { const w = l.w, kind = kindOf(l.key), S = SPOTS[l.key] || PALM; if (kind === 20) this.clasp(l, b, k, t8, q2); else if (kind === 21) { const T = l.own ? B : this.b[1 - b]; (this.hint(l), S.at(T, l.side, l.u, l.v, B.sh[k], pb, na, B.a[k].len, this.slip[b][k])); this.lay(b, k, pb, na, S, l, t8, q2); } else if (kind === 4) { put(pb, this.b[l.who].lips); addMul(pb, pb, this.b[l.who].front, .012); mul(na, this.b[l.who].front, 1); addMul(pb, pb, na, .02); this.lay(b, k, pb, na, PALM, l, t8, q2); } else if (l.key === "rest") { B.handGoal(pb, k); pb[1] = this.ground(pb[0], pb[2]); this.lay(b, k, pb, Y, PALM, l, t8, q2); } else { onTrunk(B, 2.2 + l.u, l.v * .5, pb, na); addMul(pb, pb, na, .13); spin(t7, B.Q[5], X); mul(na, t7, -B.a[k].out); addMul(pb, pb, na, -.008); this.lay(b, k, pb, na, PALM, l, t8, q2); }
        addMul(to, to, t8, w); if (first) { qput(q, q2); first = false; } else between(q, q, q2, w / (sum + w)); sum += w; }
      const own = B.x, shape = list.reduce((a, l) => (l.w > a.w ? l : a), list[0]), set2 = shape.keep?.[b === shape.who ? 0 : 1] ? null : HANDS[kindOf(shape.key) === 20 ? (shape.style === "laced" ? "laced" : "clasp") : (SPOTS[shape.key] || PALM).shape]; if (set2) for (let j = 0; j < 5; j += 1) { const at = ARM[k] + FING + j; own[at] = mix(own[at], set2[j] + (own[at] - this.base[b][at]) * .5, Math.min(1, sum) * (pass ? 0 : 1)); }
      if (sum > 1) mul(to, to, 1 / sum); else if (sum < 1) { if (this.free[b][k]) put(t8, this.free[b][k]); else { B.handGoal(t8, k); this.clearOf(b, k, t8); } addMul(to, to, t8, 1 - sum); } this.holds[b][k] = Math.min(1, sum); B.arm(k, to, q, Math.min(1, sum) * .96, this.swung[b][k]); B.bent[k] = true;
  }
  // An arm goes round somebody only as far as it can without going through: the forearm stops at their side, the hand slides back to suit.
  roundThem(b, k) {
    const list = this.handLinks[b][k]; let w = 0; for (const l of list) if (l.key === "back" || l.key === "small") w = Math.max(w, l.w); if (w < .05) return false; const B = this.b[b], O = this.b[1 - b], wide = O.girth.spine03[2]; this.elbows(b, k); for (let n = 0; n < 4; n += 1) { let sum = 0; for (let t = .3; t < .95; t += .2) { lerp(t4, B.elbow[k], B.wrist[k], t); for (let i = 0; i < 4; i += 1) { const s = O.solids[i]; sub(t5, t4, s.c); const d = len(t5) || 1e-5; mul(t5, t5, 1 / d); const p = hinge(radius(O, s, t5) + .012 - d, .01); sum += p * p; } } const deep = Math.sqrt(sum); if (deep < .004) break; this.slip[b][k] = Math.min(64, this.slip[b][k] + deep / wide * 44); this.aim(b, k, 1); this.elbows(b, k); } return true; }
  bendTo(b, k, o) { const h = this.holds[b][k]; this.b[b].arm(k, this.wrists[b][k], h > 0 ? this.turns[b][k] : null, h * .96, o); }
  // Two hands that hold, palms to each other. Arms that come from opposite sides hook fingers; arms that hang side by side lie across each other
  // and close round the edge of the other's hand; laced fingers point the same way, up or down, each a finger's breadth from the next.
  clasp(l, b, k, to, q) {
    const P = this.b[l.who], Q = this.b[1 - l.who], me = l.who === b, B = this.b[b], style = l.style || "palm"; this.meeting(l, pb); sub(t2, Q.sh[l.other], P.sh[l.k]); t2[1] = 0; const d = len(t2) || 1e-5; mul(t2, t2, 1 / d); // from the doer to the other
    spin(t3, P.Q[5], Z); const facing = clamp(dot(t3, t2) * 1.4, 0, 1), level = clamp((pb[1] - (P.sh[l.k][1] + Q.sh[l.other][1]) / 2 + .3) / .16, -1, 1); if (style === "palm") set(na, t2[0] * .45, .8 * facing + .1, t2[2] * .45); else if (style === "laced") set(na, t2[0], .08 * facing, t2[2]); else set(na, t2[0] * .9, .28, t2[2] * .9); if (style !== "dance") { const beside = 1 - soft((Math.abs(dot(t3, t2)) - .25) / .4); mul(t6, t3, -1); t6[1] = 0; norm(t6, t6); lerp(na, na, t6, beside); } norm(na, na); // (out of the doer's palm: side by side, his faces back and hers forward)
    const lie = style === "palm" ? 0 : style === "dance" ? .5 : 1.1 * level; for (const [o, X2, i] of [[t4, P, l.k], [t7, Q, l.other]]) { sub(o, pb, X2.bent[i] ? X2.elbow[i] : X2.sh[i]); norm(o, o); o[1] += lie; square(o, o, na); }
    let along = dot(t4, t7), reach = 0; if (style === "laced") { add(t5, t4, t7); if (len(t5) > .2) { norm(t5, t5); const w = .75 * soft(along + .7); lerp(t4, t4, t5, w); lerp(t7, t7, t5, w); square(t4, t4, na); square(t7, t7, na); } reach = mix(1.1, .86, soft((along + .2) / .6)); }
    else { const beside = soft((along + .35) / .7); cross(t6, t4, na); mul(t6, t6, l.k ? 1 : -1); const s = dot(t7, t6) >= -.05 ? 1 : -1, f = (l.k ? -1 : 1) * s * 33 * RAD * beside; turn(q2, na, -f); spin(t4, q2, t4); turn(q2, na, f); spin(t7, q2, t7); reach = mix(1.1, .84, beside); }
    const f = me ? t4 : t7, s = me ? -1 : 1, A = B.a[k]; mul(t5, na, s); addMul(to, pb, t5, A.thick * (style === "laced" ? .8 : .95)); addMul(to, to, f, -A.handLong * reach); if (style === "laced") { cross(t6, f, na); addMul(to, to, t6, .0055 * s); } mul(t5, t5, -1); axes(q1, f, t5); qmul(q, q1, A.bh);
  }
  // A loose hand never ends up inside the other one, nor in themselves.
  clearOf(b, k, to) { if (this.track && !this.track.look) { add(to, to, this.track.clear[b][k]); return; } const was = put(t7, to); this.push2(b, k, to); sub(this.pushed[b][k], to, was); }
  push2(b, k, to) { for (let o = 0; o < 2; o += 1) { const B = this.b[o]; if (o !== b && !this.together) continue; for (let i = 0; i < (o === b ? 4 : 6); i += 1) { const s = B.solids[i]; sub(t2, to, s.c); const d = len(t2) || 1e-5; mul(t2, t2, 1 / d); const need = radius(B, s, t2) + .035, r = hinge(need - d, .015); if (r > 0) addMul(to, to, t2, r); } } }
  inside(b, k, o, own) { // how far this arm is in either of them, with the elbow swung by `o`
    const B = this.b[b], c = B.circle[k], C = Math.cos(o), S = Math.sin(o), e = t3, sh = B.P[B.a[k].ids[2]]; for (let i = 0; i < 3; i += 1) e[i] = c.c[i] + (c.u[i] * C + c.v[i] * S) * c.r; let sum = 0;
    for (let who = 0; who < 2; who += 1) { if (who !== b && !this.together) continue; const O = this.b[who], self = who === b; for (let i = 0; i < (self ? 3 : 6); i += 1) { const s = O.solids[i]; for (let j = self ? 1 : 0; j < 5; j += 1) { if (j < 2) lerp(t4, sh, e, .5 + j * .25); else if (j === 2) put(t4, e); else lerp(t4, e, c.end, (j - 2) * .3); sub(t5, t4, s.c); const d = len(t5) || 1e-5, r0 = Math.max(s.a, s.b, s.v) + .05; if (d > r0) continue; mul(t5, t5, 1 / d); const p = hinge(radius(O, s, t5) * (self ? .9 : .97) + (j < 3 ? .042 : .032) - d, .012); sum += p * p * (self ? .5 : 1); } } } void own; return sum; }
  elbows(b, k) {
    const B = this.b[b], fixed = this.fixed; if (fixed && fixed[0] === b && fixed[1] === k) { this.bendTo(b, k, fixed[2]); return; } const o0 = this.swung[b][k]; this.chosen[b][k] = o0; let o = o0, at = this.inside(b, k, o); if (at < 1e-6) return; const cost = (v, e) => e * 130 + (v - o0) * (v - o0) * .06;
    // All ways round are looked at; the good ones are followed down and mixed by how good each is, so that it doesn't flip from one to another.
    let found = 0, low = Infinity, was = Infinity, here = cost(o0 - 1.8, this.inside(b, k, o0 - 1.8)); for (let i = 0; i <= 13; i += 1) { const v0 = o0 - 1.8 + i * .3, next = i < 13 ? cost(v0 + .3, this.inside(b, k, v0 + .3)) : Infinity; if (here <= was && here <= next) { let v = v0; for (let n = 0; n < 3; n += 1) { const e = .05, f0 = cost(v, this.inside(b, k, v)), f1 = cost(v + e, this.inside(b, k, v + e)), f2 = cost(v - e, this.inside(b, k, v - e)), g = (f1 - f2) / (2 * e), h = Math.max((f1 + f2 - 2 * f0) / (e * e), Math.abs(g) / .15, .1); v = clamp(v - g / h, v0 - .3, v0 + .3); } const c = cost(v, this.inside(b, k, v)); WAYS[found] = v; COSTS[found] = c; found += 1; low = Math.min(low, c); } was = here; here = next; } let sum = 0, all = 0; for (let i = 0; i < found; i += 1) { const w = Math.exp((low - COSTS[i]) * 22); sum += w; all += w * WAYS[i]; } if (sum > 0) o = all / sum; this.chosen[b][k] = o;
    const h = this.holds[b][k]; B.arm(k, this.wrists[b][k], h > 0 ? this.turns[b][k] : null, h * .96, o); }

  // ── legs ──
  // Thighs, shins and feet of the two go past each other: knees swing, and while a pose is being made the feet make room as well.
  legs() {
    const push = this.push ||= [0, 1, 2, 3].map(() => ({ k: v3(), f: v3() })), seg = this.seg ||= [v3(), v3(), v3(), v3(), v3(), v3()]; for (let b = 0; b < 2; b += 1) for (let k = 0; k < 2; k += 1) { this.kneeMoved[b][k] = this.b[b].x[LEG[k] + KNEE]; if (this.track && !this.track.look) this.kneeMoved[b][k] += this.track.leg[b][k]; this.b[b].leg(k, this.kneeMoved[b][k]); }
    if (!this.together || (this.track && !this.track.look)) return; const lap = this.links.some((l) => (l.key === "lap" || l.key === "carry") && l.w > 0), rounds = this.feetGive ? 14 : 7;
    for (let n = 0; n < rounds; n += 1) {
      let most = 0; for (const p of push) { set(p.k, 0, 0, 0); set(p.f, 0, 0, 0); }
      for (let i = 0; i < 4; i += 1) for (let j = i + 1; j < 4; j += 1) {
        const bi = i >> 1, bj = j >> 1, ki = i & 1, kj = j & 1, I = this.b[bi], K = this.b[bj], same = bi === bj; for (let s = 0; s < 3; s += 1) for (let t = 0; t < 3; t += 1) { if (same && (s !== t || s === 0)) continue; if (lap && !same && (s === 0 || t === 0)) continue; if ((s === 2) !== (t === 2) && s + t < 3) continue;
          const [a0, a1] = part(I, ki, s, seg, 0), [b0, b1] = part(K, kj, t, seg, 2), ri = thick(I, ki, s, .5), rj = thick(K, kj, t, .5), d = nearest(out2, a0, a1, b0, b1), u = out2[0], v = out2[1], need = (mix(thick(I, ki, s, 0), thick(I, ki, s, 1), u) + mix(thick(K, kj, t, 0), thick(K, kj, t, 1), v)) * (same ? .8 : .93), p = hinge(need - d, .008); void ri; void rj; if (p <= 0) continue; most = Math.max(most, p);
          lerp(t2, a0, a1, u); lerp(t3, b0, b1, v); sub(t2, t2, t3); if (d < .01) { sub(t3, I.hipJ[ki], K.hipJ[kj]); addMul(t2, t2, t3, .1); } t2[1] *= .5; norm(t2, t2); const half = same ? .5 : .5; give(push[i], s, u, t2, p * half); give(push[j], t, v, t2, -p * half); } }
      if (most < 5e-4) break; for (let i = 0; i < 4; i += 1) { const b = i >> 1, k = i & 1, B = this.b[b], x = B.x, r = B.kneeRing[k], o = this.kneeMoved[b][k], C = Math.cos(o), S = Math.sin(o); let along = 0; for (let j = 0; j < 3; j += 1) along += push[i].k[j] * (-r.u[j] * S + r.v[j] * C); const base = this.base[b][LEG[k] + KNEE], want = o + along / Math.max(r.r, .05) * .9; const low = 1 - soft((B.H[1] - Math.min(B.ankle[0][1], B.ankle[1][1]) - B.stand * .55) / (B.stand * .25)); this.kneeMoved[b][k] = base + limit(want - base, mix(1.05, .42, low)); if (this.feetGive) { x[LEG[k] + FX] += (push[i].f[0] + push[i].k[0] * .25) * .7; x[LEG[k] + FZ] += (push[i].f[2] + push[i].k[2] * .25) * .7; } B.leg(k, this.kneeMoved[b][k]); }
    }
  }

  // What is asked stays what was asked: only hands, knees and feet are written down as they came out. (If the answer became the question, two
  // wishes that can't both be had would push them a little further each time a pose is looked at.)
  limbs() { for (let b = 0; b < 2; b += 1) { const o = this.base[b], B = this.b[b], x = B.x; for (let k = 0; k < 2; k += 1) { const i = LEG[k]; o[i + FX] = x[i + FX]; o[i + FZ] = x[i + FZ]; o[i + KNEE] = this.kneeMoved[b][k]; B.handBack(o, k, B.wrist[k]); if (this.holds[b][k] > .01) this.handTurn(o, b, k); else if (!this.track) o[ARM[k] + ELB] = this.swung[b][k]; } } }
  handTurn(o, b, k) { const B = this.b[b], A = B.a[k], i = ARM[k], f = A.ids[4], w = A.ids[6]; qset(q1, -B.Q[f][0], -B.Q[f][1], -B.Q[f][2], B.Q[f][3]); qmul(q1, q1, B.Q[w]); if (q1[3] < 0) qset(q1, -q1[0], -q1[1], -q1[2], -q1[3]); const tw = twistOf(q1, A.fore); o[i + PALM_] = tw * A.out; put(t2, A.fore); const s = Math.sin(-tw / 2); qset(q2, t2[0] * s, t2[1] * s, t2[2] * s, Math.cos(-tw / 2)); qmul(q1, q2, q1); if (q1[3] < 0) qset(q1, -q1[0], -q1[1], -q1[2], -q1[3]); o[i + BEND_] = twistOf(q1, A.curl); o[i + WSIDE_] = twistOf(q1, A.palm) * A.out; }

  run(links = this.links) {
    const [A, B] = this.b; this.links = links; for (const b of this.b) { b.kneeWas ||= [v3(), v3()]; }
    this.together = dist(this.base[0].subarray(0, 3), this.base[1].subarray(0, 3)) < 1.25; this.floor ||= [0, 0]; for (let i = 0; i < 2; i += 1) { const x = this.base[i]; this.floor[i] = this.ground(x[HX], x[HZ]) + this.b[i].rest(x) * .985; }
    // Links that lean on an arm or a knee need to know where those are before anything has moved: from this pose, never from the last one shown.
    if (links.some(onLimb)) for (let i = 0; i < 2; i += 1) { const b = this.b[i]; b.x.set(this.base[i]); b.trunk(); for (let k = 0; k < 2; k += 1) { b.leg(k); put(b.kneeWas[k], b.knee[k]); b.handGoal(t8, k); put(this.wrists[i][k], t8); b.arm(k, this.wrists[i][k]); } }
    // (A place on an arm or a knee goes with the body it is on while the two are worked out.)
    for (const l of links) if (l.w > 0 && kindOf(l.key) === 21 && !l.own && (SPOTS[l.key].late || l.key === "knee")) { const Q = this.b[1 - l.who], i = l.key === "knee" ? 0 : 5; (this.hint(l), SPOTS[l.key].at(Q, l.side, l.u, l.v, this.b[l.who].sh[l.k], pb, na, this.b[l.who].a[l.k].len)); sub(t8, pb, Q.P[i]); l.near ||= v3(); unspin(l.near, Q.Q[i], t8); }
    this.trunks(links); this.legs(); this.arms(links); this.lipGap = dist(A.lips, B.lips); this.sight(0); this.sight(1); }
}
// A link that is coming or going pulls lightly; only when it is whole does it hold for certain.
const grip = (w) => w * w * w, onLimb = (l) => l.w > 0 && (l.key === "lap" || l.key === "knee" || SPOTS[l.key]?.late), isLap = (l) => l.key === "lap" && l.w > 0, PALM = { shape: "flat" };
// How thick a round-ish part is towards `d`.
const WAYS = new Float64Array(16), COSTS = new Float64Array(16), u1 = v3(), radius = (B, s, d) => { unspin(u1, B.Q[s.bone], d); const x = u1[0] / s.a, y = u1[1] / s.v, z = u1[2] / s.b; return 1 / Math.sqrt(x * x + y * y + z * z); };
const ends = [0, 0], part = (B, k, s, seg, at) => { if (s === 0) { ends[0] = B.hipJ[k]; ends[1] = B.knee[k]; } else if (s === 1) { ends[0] = B.knee[k]; ends[1] = B.ankle[k]; } else { put(seg[at], B.ankle[k]); seg[at][1] -= B.l[k].high * .45; sub(seg[at + 1], B.ball[k], B.ankle[k]); addMul(seg[at + 1], B.ball[k], seg[at + 1], .32); ends[0] = seg[at]; ends[1] = seg[at + 1]; } return [ends[0], ends[1]]; };
const RAD_LEG = ["upperleg01.L", "lowerleg01.L", "lowerleg02.L", "foot.L"].map((n) => N[n]), thick = (B, k, s, t) => (s === 0 ? mix(B.radius[RAD_LEG[0]] * .86, B.radius[RAD_LEG[1]] * .86, t) : s === 1 ? mix(B.radius[RAD_LEG[1]] * .86, B.radius[RAD_LEG[2]] * .9, t) : .04);
const give = (p, s, u, n, d) => { if (s === 0) addMul(p.k, p.k, n, d * u * 1.2); else if (s === 1) { addMul(p.k, p.k, n, d * (1 - u)); addMul(p.f, p.f, n, d * u); } else addMul(p.f, p.f, n, d); };
export { radius, BONES, HANDS, FING, FDIR, FX, FY, FZ, LIFT, qset, cross };
