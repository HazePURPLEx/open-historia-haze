// Somebody else's move laid on one of our bodies: at every moment, where their hips, back, head, hands and feet are, put into the row of numbers our own bodies move by.
// Then our own bodies do the rest, as always: arms keep out of the body, clothes and hair and what is worn follow. A foot that stands on the floor stays where it is.
//   fitMove(move of glb.js, a person or an entry of skeleton.json, "him" | "her") -> { clip, seconds, cut }      cut: it was longer than can be kept, and only its beginning is
import { DEG, RAD, addMul, axes, clamp, cross, dist, dot, len, mix, mul, nearAngle, norm, q4, qback, qmul, set, soft, spin, square, sub, v3 } from "./math.js";
import { ARM, BEND, Body, CL, CS, CT, ELB, FDIR, FING, FX, FY, FZ, HANDS, HX, HY, HZ, KNEE, LEAN, LEG, LIFT, NK, NN, NT, PALM, SIZE, TILT, WSIDE, YAW } from "./rig.js";
import { Pair } from "./pair.js";
import { LONGEST, RATE, isAngle, packed } from "./own.js";
const SIDES = ["L", "R"], EASY = 9 * RAD;

// A turn as first about y, then x, then z.
const threeOf = (q) => { const [x, y, z, w] = q; return [Math.atan2(2 * (x * z + y * w), 1 - 2 * (x * x + y * y)), Math.asin(clamp(2 * (x * w - y * z), -1, 1)), Math.atan2(2 * (x * y + z * w), 1 - 2 * (x * x + z * z))]; };
// Every such turn can be written two ways; the one nearer to `was` (over the back, it is the other one).
const nearer = (e, was) => { const o = [e[0] + Math.PI, Math.PI - e[1], e[2] + Math.PI], far = (p) => p.reduce((s, v, i) => s + Math.abs(nearAngle(v, was[i]) - was[i]), 0); return (far(o) < far(e) - 1e-6 ? o : e).map((v, i) => nearAngle(v, was[i])); };
const smooth = (X, i, wide, round) => { const n = X.length, was = X.map((x) => x[i]); for (let k = 0; k < n; k += 1) { let s = 0, w = 0; for (let d = -wide * 2; d <= wide * 2; d += 1) { const j = round ? (k + d + n * 4) % n : clamp(k + d, 0, n - 1), g = Math.exp(-d * d / (2 * wide * wide)); s += (isAngle(i) ? nearAngle(was[j], was[k]) : was[j]) * g; w += g; } X[k][i] = s / w; } };

// How they are made, in lengths of their own.
const madeOf = ({ P }) => {
  const long = (a, b, c) => dist(P[a], P[b]) + dist(P[b], P[c]), leg = (long("thighL", "shinL", "footL") + long("thighR", "shinR", "footR")) / 2, tall = P.head[1] - (P.footL[1] + P.footR[1]) / 2, sole = P.footL[1] > 0 && P.footL[1] < tall * .12 ? 0 : P.footL[1] - tall * .06, hip = (P.thighL[1] + P.thighR[1]) / 2, straight = (dist(P.thighL, P.footL) + dist(P.thighR, P.footR)) / 2;
  return { tall, leg, stand: hip - sole - Math.max(0, straight - leg * .9945), sides: SIDES.map((s, k) => {
    const arm = long(`arm${s}`, `fore${s}`, `hand${s}`), has = P[`f31${s}`] && P[`f21${s}`] && P[`f51${s}`], hand = norm(v3(), has ? sub(v3(), P[`f31${s}`], P[`hand${s}`]) : sub(v3(), P[`hand${s}`], P[`fore${s}`])), palm = has ? mul(v3(), cross(v3(), sub(v3(), P[`f21${s}`], P[`hand${s}`]), sub(v3(), P[`f51${s}`], P[`hand${s}`])), k ? 1 : -1) : v3(0, -1, 0); if (!has && Math.abs(hand[1]) > .9) set(palm, k ? 1 : -1, 0, 0); square(palm, palm, hand);
    const toe = P[`toe${s}`] ? sub(v3(), P[`toe${s}`], P[`foot${s}`]) : v3(0, sole - P[`foot${s}`][1], tall * .08), flat = Math.hypot(toe[0], toe[2]); return { arm, hand, palm, toe, flat, slope: Math.atan2(-toe[1], flat), high: P[`foot${s}`][1] - sole }; }) };
};

export const fitMove = (move, person, who = "her") => {
  const body = new Body(who).attach(person), { rest } = move, M = madeOf(rest), long = Math.min(move.seconds, LONGEST), n = Math.max(2, Math.round(long * RATE) + 1), scale = body.stand / M.stand, turns = Object.fromEntries(Object.entries(rest.Q).map(([b, q]) => [b, qback(q4(), q)])), X = [];
  const now = (S, b) => qmul(q4(), S.Q[b], turns[b]), a = v3(), b = v3(), c = v3(), qa = q4(); let was = [0, 0, 0], wasC = [0, 0, 0], wasN = [0, 0, 0], first = null, heading = 0; const bent = [];
  for (let i = 0; i < n; i += 1) {
    const S = move.at(Math.min(move.seconds, i / RATE)), x = new Float64Array(SIZE), H = now(S, "hips"), C = now(S, "chest"), D = now(S, "head"), mid = mul(v3(), addMul(v3(), S.P.thighL, S.P.thighR, 1), .5), loose = []; bent.push(loose);
    was = nearer(threeOf(H), was); if (!first) { first = v3(...mid); heading = was[0]; } x[YAW] = was[0] - heading; x[LEAN] = was[1]; x[TILT] = was[2]; const easy = .35 + .65 * soft((Math.cos(x[LEAN]) - .1) / .6);
    wasC = nearer(threeOf(qmul(qa, qback(q4(), H), C)), wasC); x[CT] = wasC[0]; x[CL] = wasC[1] - EASY * easy; x[CS] = wasC[2]; wasN = nearer(threeOf(qmul(qa, qback(q4(), C), D)), wasN); x[NT] = wasN[0]; x[NN] = wasN[1] + EASY * easy; x[NK] = wasN[2];
    // Everything from here on as they stand at first, facing +z with their hips over nought.
    const cs = Math.cos(heading), sn = Math.sin(heading), here = (o, p) => { const px = p[0] - first[0], pz = p[2] - first[2]; return set(o, (px * cs - pz * sn) * scale, p[1] * scale, (px * sn + pz * cs) * scale); }, way = (o, v) => set(o, v[0] * cs - v[2] * sn, v[1], v[0] * sn + v[2] * cs);
    here(a, mid); x[HX] = a[0]; x[HY] = a[1]; x[HZ] = a[2]; body.trunk(x);
    SIDES.forEach((s, k) => {
      const m = M.sides[k], A = body.a[k], at = ARM[k], P = S.P, l = LEG[k];
      // The hand: as far from the shoulder, by how long the arms are, and that way. (Our shoulder goes with the arm: a few times over, till both are right.)
      sub(a, P[`hand${s}`], P[`arm${s}`]); way(a, a); const goal = addMul(v3(), body.sh[k], a, A.len / m.arm); for (let j = 0; j < 4; j += 1) { body.arm(k, goal, null, 0, 0); addMul(goal, body.P[A.ids[2]], a, A.len / m.arm); } body.handBack(x, k, goal); body.arm(k, goal, null, 0, 0);
      sub(a, P[`hand${s}`], P[`arm${s}`]); norm(a, a); sub(b, P[`fore${s}`], P[`arm${s}`]); addMul(b, b, a, -dot(a, b)); loose[k] = len(b) / m.arm; way(b, b); x[at + ELB] = Math.atan2(dot(b, body.circle[k].v), dot(b, body.circle[k].u)); body.arm(k, goal, null, 0, x[at + ELB]);
      const turned = now(S, `hand${s}`); way(a, spin(a, turned, m.hand)); way(b, spin(b, turned, m.palm)); qmul(body.Q[A.ids[6]], axes(qa, a, b), A.bh); Pair.prototype.handTurn.call({ b: [body] }, x, 0, k); fingers(S, s, turned, m, x, at + FING);
      // The foot: which way it points, how far the heel or the toes are up, and where it would be lying flat.
      spin(a, now(S, `foot${s}`), m.toe); way(a, a); const flat = Math.hypot(a[0], a[2]), dir = flat > m.flat * .1 ? Math.atan2(a[0], a[2]) : i ? X[i - 1][l + FDIR] : 0, lift = Math.atan2(-a[1], flat) - m.slope, py = lift > 0 ? m.toe[1] : -m.high, pz = lift > 0 ? m.flat : -m.high * .6, dy = py - (py * Math.cos(lift) - pz * Math.sin(lift)), dz = pz - (py * Math.sin(lift) + pz * Math.cos(lift));
      here(b, P[`foot${s}`]); x[l + FX] = b[0] - Math.sin(dir) * dz * scale; x[l + FZ] = b[2] - Math.cos(dir) * dz * scale; x[l + FY] = b[1] - (dy + m.high) * scale; x[l + FDIR] = dir; x[l + LIFT] = lift; sub(a, P[`foot${s}`], P[`thigh${s}`]); norm(a, a); sub(c, P[`shin${s}`], P[`thigh${s}`]); addMul(c, c, a, -dot(a, c)); loose[2 + k] = [len(c) / M.leg, way(v3(), c)];
    }); X.push(x);
  }
  // The floor is where their feet come down to, wherever the file has it.
  const low = X.map((x) => Math.min(x[LEG[0] + FY], x[LEG[1] + FY])).sort((p, q) => p - q)[Math.floor(n * .05)]; for (const x of X) { x[HY] -= low; for (const l of LEG) x[l + FY] -= low; }
  for (const l of LEG) { const down = X.filter((x) => x[l + FY] < .03).map((x) => x[l + LIFT]).sort((p, q) => p - q), usual = down.length > n * .2 ? down[Math.floor(down.length / 2)] : 0, off = Math.abs(usual) < 14 * RAD ? usual : 0; for (const x of X) x[l + LIFT] -= off; }   // (their foot lies flat where their file says so)
  // Knees: against the way ours bend by themselves. A straight leg or arm points nowhere: there it is the way it was.
  X.forEach((x, i) => { body.trunk(x); for (let k = 0; k < 2; k += 1) { const l = LEG[k], [far, d] = bent[i][2 + k]; body.x.set(x); body.leg(k, 0); const r = body.kneeRing[k]; x[l + KNEE] = clamp(Math.atan2(dot(d, r.v), dot(d, r.u)), -75 * RAD, 85 * RAD) * soft((far - .015) / .05); const e = ARM[k] + ELB, sure = soft((bent[i][k] - .01) / .04); if (i) x[e] = mix(X[i - 1][e], nearAngle(x[e], X[i - 1][e]), sure); } });
  const last = X.at(-1), gone = Math.hypot(last[HX] - X[0][HX], last[HZ] - X[0][HZ]), turned = Math.abs(nearAngle(last[YAW], X[0][YAW]) - X[0][YAW]), round = gone < .35 && turned < 50 * RAD && move.seconds <= LONGEST, seam = round ? close(X) : 0;
  for (const k of [0, 1]) { smooth(X, ARM[k] + ELB, 1.5, round); smooth(X, LEG[k] + KNEE, 1.5, round); stand(X, LEG[k], round, seam); }
  // (A file whose fingers never move has them stretched out as the body was made: they hang easily instead.)
  for (const at of ARM.map((v) => v + FING)) if ([0, 1].every((j) => { const v = X.map((x) => x[at + j]); return Math.max(...v) - Math.min(...v) < 4; }) && X[0][at] + X[0][at + 1] < 40) for (const x of X) HANDS.relaxed.forEach((v, j) => { x[at + j] = v; });
  // (It begins where whoever does it stands.)
  const [hx, hz, hy] = [X[0][HX], X[0][HZ], X[0][YAW]], C = Math.cos(hy), S = Math.sin(hy), from = (x, i, j) => { const u = x[i] - hx, v = x[j] - hz; x[i] = u * C - v * S; x[j] = u * S + v * C; }; for (const x of X) { from(x, HX, HZ); x[YAW] -= hy; for (const l of LEG) { from(x, l + FX, l + FZ); x[l + FDIR] -= hy; } for (const i of [HX, HY, HZ, ...LEG.flatMap((l) => [l + FX, l + FY, l + FZ])]) x[i] /= body.stand; }
  const clip = packed(X, round); return { clip, seconds: (round ? X.length : X.length - 1) / RATE, cut: move.seconds > LONGEST + .05 };
};

// How bent the fingers are, all four much alike as ours are; the thumb goes with them.
const fingers = (S, s, turned, m, x, at) => {
  const P = S.P, h = v3(), p = v3(), d = v3(); if (![2, 3, 4, 5].every((f) => [1, 2, 3].every((j) => P[`f${f}${j}${s}`]))) { HANDS.relaxed.forEach((v, j) => { x[at + j] = v; }); return; }
  spin(h, turned, m.hand); spin(p, turned, m.palm); const bend = (f, j) => { sub(d, P[`f${f}${j + 1}${s}`], P[`f${f}${j}${s}`]); return Math.atan2(dot(d, p), dot(d, h)) * DEG; }, one = [2, 3, 4, 5].map((f) => bend(f, 1)), two = [2, 3, 4, 5].map((f, i) => nearAngle((bend(f, 2) - one[i]) * RAD, 0) * DEG), mean = (l) => l.reduce((q, v) => q + v, 0) / l.length, rest = mean(one.slice(1)), next = mean(two.slice(1)), all = Math.max(1, rest + next);
  x[at] = clamp(rest, -8, 95); x[at + 1] = clamp(next, 0, 100); x[at + 2] = all > 30 ? clamp(1 - (one[0] + two[0]) / all, 0, 1) : 0; x[at + 3] = HANDS.relaxed[3]; x[at + 4] = clamp(all * .22 - 6, -6, 36);
};

// The end of it run into its beginning, so that it can go round and round: over the last half second it turns into how it began. How many moments that took.
const close = (X) => {
  const n = X.length, far = X[0].reduce((s, v, i) => Math.max(s, isAngle(i) ? Math.abs(nearAngle(X[n - 1][i], v) - v) / (4 * RAD) : i < 3 || i >= LEG[0] ? Math.abs(X[n - 1][i] - v) / .012 : 0), 0); if (far < 1) { X.pop(); return 0; }
  const over = Math.min(Math.round(.5 * RATE), Math.floor(n / 4)), tail = X.splice(n - over, over); for (let i = 0; i < over; i += 1) { const u = soft((i + .5) / over), x = X[i], y = tail[i]; for (let j = 0; j < SIZE; j += 1) x[j] = mix(y[j], isAngle(j) ? nearAngle(x[j], y[j]) : x[j], u); } return over;
};

// Feet that stand: while one is down and as good as still it stays exactly where it is, and what that takes is made up for while it is off the floor.
const stand = (X, l, round, seam) => {
  const n = X.length, at = (i) => (round ? (i + n * 4) % n : clamp(i, 0, n - 1)), fast = X.map((_, i) => { const p = X[at(i - 1)], q = X[at(i + 1)]; return Math.hypot(q[l + FX] - p[l + FX], q[l + FY] - p[l + FY], q[l + FZ] - p[l + FZ]) * RATE / 2; }), slow = fast.map((_, i) => (fast[at(i - 1)] + fast[i] * 2 + fast[at(i + 1)]) / 4), down = X.map((x, i) => x[l + FY] < .045 && slow[i] < .2);
  const runs = []; { let from = 0; if (round && down.every(Boolean)) runs.push([0, n - 1]); else { if (round) while (down[from] && from < n) from += 1; for (let i = 0, run = null; i <= n; i += 1) { const on = i < n && down[at(from + i)]; if (on) { if (run) run[1] = from + i; else run = [from + i, from + i]; } else { if (run && run[1] - run[0] >= 3) runs.push(run); run = null; } } } } if (!runs.length) return;
  const held = runs.map(([p, q]) => { const o = [0, 0, 0]; let w = 0, d0 = X[at(p)][l + FDIR]; for (let i = p; i <= q; i += 1) { const x = X[at(i)], g = 1 / (.03 + slow[at(i)]); o[0] += x[l + FX] * g; o[1] += x[l + FZ] * g; o[2] += nearAngle(x[l + FDIR], d0) * g; w += g; } return o.map((v) => v / w); });
  // Two stands that are as good as the same place are one; over the seam a foot that has to come back lifts for it.
  const was = X.map((x) => [x[l + FX], x[l + FZ], x[l + FDIR], x[l + FY]]), off = (r, i) => { const p = was[at(i)]; return [held[r][0] - p[0], held[r][1] - p[1], nearAngle(held[r][2], p[2]) - p[2]]; };
  const lay = (i, d, y) => { const x = X[at(i)], p = was[at(i)]; x[l + FX] = p[0] + d[0]; x[l + FZ] = p[1] + d[1]; x[l + FDIR] = p[2] + d[2]; x[l + FY] = Math.max(0, y); };
  runs.forEach(([p, q], r) => { for (let i = p; i <= q; i += 1) lay(i, off(r, i), 0); const next = r + 1 < runs.length ? r + 1 : round ? 0 : -1, to = next < 0 ? n - 1 : next === 0 && r + 1 >= runs.length ? runs[0][0] + n - 1 : runs[next][0] - 1, gap = to - q; if (gap <= 0) return; const a = off(r, q), b = next < 0 ? a : off(next, to + 1), step = next < 0 ? 0 : Math.hypot(held[next][0] - held[r][0], held[next][1] - held[r][1]); let high = 0; for (let i = q + 1; i <= to; i += 1) high = Math.max(high, was[at(i)][3]); const inSeam = seam > 0 && [...Array(gap)].some((_, i) => at(q + 1 + i) < seam);
    for (let i = q + 1; i <= to; i += 1) { const u = (i - q) / (gap + 1), s = soft(u), up = inSeam && high < .03 && step > .015 ? Math.sin(Math.PI * u) * Math.min(.05, .015 + step * .3) : 0; lay(i, a.map((v, j) => mix(v, b[j], s)), was[at(i)][3] * Math.min(1, u * 6, (1 - u) * 6) + up); } });
  if (!round) { const [p] = runs[0], a = off(0, p); for (let i = 0; i < p; i += 1) lay(i, a, was[i][3]); }
};
