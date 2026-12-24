// Two people can't be in the same place. Chests, hips and heads push each other away; legs and arms go round, nearer to whoever is looking or
// further away, so what is seen from the side stays where he put it, and a leg that crosses hers goes between them.
import { bend, solve } from "./body.js"; import { BONES } from "./people.js"; import { add, clamp, cross, mix, mix3, soft, spin, sub } from "./math.js";
const N = Object.fromEntries(BONES.map((name, i) => [name, i])), WHO = ["him", "her"];
// Down the middle of somebody: how deep (front to back) and how wide they are at the hips, the waist, the shoulders and the head.
const DEEP = { him: [.118, .104, .098, .086], her: [.112, .092, .088, .082] }, WIDE = { him: [.165, .15, .185, .075], her: [.17, .13, .16, .072] };
const spineOf = (f) => { const g = f.girth.off, on = (p, q, d) => (d ? add(p, spin(q, [0, 0, d])) : p); return [on(f.dots.hips, f.Q[N.root], g[0]), on(f.P[N.spine03], f.Q[N.spine03], g[1]), on(f.P[N.neck01], f.Q[N.spine01], g[2] * .7), f.inHead([0, f.top - .099, f.skull])]; };
// The same with what they weigh, and have in front and behind, added on.
const deepOf = (f) => DEEP[f.who].map((v, i) => v + (f.girth.deep[i] || 0) * (i === 2 ? .8 : 1)), wideOf = (f) => WIDE[f.who].map((v, i) => v + (f.girth.wide[i] || 0));
// The nearest two points of two lengths.
const nearest = (a, b, c, d) => { const u = sub(b, a), v = sub(d, c), w = sub(a, c), A = u[0] ** 2 + u[1] ** 2 + u[2] ** 2 || 1e-9, B = u[0] * v[0] + u[1] * v[1] + u[2] * v[2], C = v[0] ** 2 + v[1] ** 2 + v[2] ** 2 || 1e-9, D = u[0] * w[0] + u[1] * w[1] + u[2] * w[2], E = v[0] * w[0] + v[1] * w[1] + v[2] * w[2], det = A * C - B * B; let s = det > 1e-9 ? clamp((B * E - C * D) / det, 0, 1) : .5, t = clamp((B * s + E) / C, 0, 1); s = clamp((B * t - D) / A, 0, 1); return [s, t]; };
const across = (deep, wide, flat, z) => 1 / Math.sqrt((flat / deep) ** 2 + (z / wide) ** 2);

// Trunks: the smallest shift, lean or step aside that takes them out of each other. `still`: whoever is being held by him doesn't give way.
const trunks = (two, p, still) => {
  const deep = { him: deepOf(two.him), her: deepOf(two.her) }, wide = { him: wideOf(two.him), her: wideOf(two.her) }, leg = { him: two.him.girth.leg, her: two.her.girth.leg };
  const at = Object.fromEntries(WHO.map((w) => { const f = two[w], h = f.dots.hips, k = f.K.all; return [w, { s: Math.sin(p[w].yaw * Math.PI / 180) < 0 ? -1 : 1, hip: [...h], line: spineOf(f).map((v) => sub(v, h)), thighs: ["footL", "footR"].map((l) => [sub(f.limbs[l].from, h), sub(f.limbs[l].mid, h)]), k, d: [0, 0, 0, 0] }]; })), rad = Math.PI / 180, flatness = WHO.map((w) => { const [a, , b] = at[w].line; return Math.abs(b[0] - a[0]) / (Math.hypot(b[0] - a[0], b[1] - a[1]) || 1); }), aside = mix(.0008, .030, soft((Math.min(...flatness) - .35) / .5)); let most = 0;
  const place = (m, v, fixed) => { const a = fixed ? 0 : m.d[3] * rad * m.s, c = Math.cos(a), s = Math.sin(a); return [m.hip[0] + m.d[0] + v[0] * c + v[1] * s, m.hip[1] + m.d[1] - v[0] * s + v[1] * c, m.hip[2] + m.d[2] + v[2]]; };
  const push = (A, B, a, b, need, dist, n, leanA, leanB) => { const C = need - dist; if (C <= 0) return; most = Math.max(most, C); const parts = [[A, a, 1, leanA], [B, b, -1, leanB]].map(([m, q, way, lean]) => { if (m.held) return null; const r = [q[0] - m.hip[0] - m.d[0], q[1] - m.hip[1] - m.d[1]], J = [n[0] * way, n[1] * way, n[2] * way, lean ? (n[0] * r[1] - n[1] * r[0]) * rad * m.s * way : 0], W = [.0025, m.hip[1] + m.d[1] <= .107 && n[1] * way < 0 ? 0 : .0012, aside, 22]; return { m, J, W, sum: J.reduce((x, j, i) => x + W[i] * j * j, 0) }; }), sum = parts.reduce((x, q) => x + (q?.sum || 0), 0); if (sum < 1e-9) return; for (const q of parts) if (q) for (let i = 0; i < 4; i += 1) q.m.d[i] += q.W[i] * q.J[i] * C / sum * .9; };
  if (still) at[still].held = true; const A = at.him, B = at.her;
  for (let i = 0; i < 14; i += 1) {
    const la = A.line.map((v) => place(A, v)), lb = B.line.map((v) => place(B, v)); most = 0;
    for (let x = 0; x < 3; x += 1) for (let y = 0; y < 3; y += 1) { const [s, t] = nearest(la[x], la[x + 1], lb[y], lb[y + 1]), a = mix3(la[x], la[x + 1], s), b = mix3(lb[y], lb[y + 1], t), v = sub(a, b), l = Math.hypot(...v) || 1e-6, flat = Math.hypot(v[0], v[1]) / l, z = Math.abs(v[2]) / l, need = (across(mix(deep.him[x], deep.him[x + 1], s), mix(wide.him[x], wide.him[x + 1], s), flat, z) * A.k + across(mix(deep.her[y], deep.her[y + 1], t), mix(wide.her[y], wide.her[y + 1], t), flat, z) * B.k) * .95; push(A, B, a, b, need, l, [v[0] / l, v[1] / l, v[2] / l], true, true); }
    // And nobody sits in somebody's thighs, only on them.
    for (const [m, o, line, id, way] of [[A, B, la, "him", 1], [B, A, lb, "her", -1]]) if (o.hip[1] < .5) for (const th of o.thighs) { const c = place(o, th[0], true), d = place(o, th[1], true), [s, t] = nearest(line[0], line[1], c, d), a = mix3(line[0], line[1], s), b = mix3(c, d, t), v = sub(a, b), l = Math.hypot(...v) || 1e-6, flat = Math.hypot(v[0], v[1]) / l, z = Math.abs(v[2]) / l, need = (across(deep[id][0], wide[id][0], flat, z) * m.k + (.070 + leg[id === "him" ? "her" : "him"]) * o.k) * .9, n = [v[0] / l, v[1] / l, v[2] / l * .3]; if (way > 0) push(m, o, a, b, need, l, n, true, false); else push(o, m, b, a, need, l, n.map((q) => -q), false, true); }
    for (const m of [A, B]) m.d[1] = Math.max(m.d[1], .105 - m.hip[1] > 0 ? 0 : .105 - m.hip[1]); if (most < .0008) break;
  }
  return Object.fromEntries(WHO.map((w) => [w, at[w].d]));
};

// Legs: each goes past the others at its own depth. Hips stay where they are; knees and feet give.
const THICK = { him: [.074, .058, .052, .046], her: [.072, .054, .048, .042] };
const limbOf = (grip) => (grip ? grip.who + grip.part.replace("elbow", "hand").replace("knee", "foot") : "");
const legs = (two, held) => {
  const all = WHO.flatMap((w) => ["footL", "footR"].map((k) => { const m = two[w].limbs[k], toe = two[w].P[N[k === "footL" ? "toe.L" : "toe.R"]], way = sub(toe, m.end); return { w, k, m, p: [[...m.from], [...m.mid], [...m.end], [m.end[0] + way[0] * 1.45, m.end[1] + way[1] * 1.45, m.end[2] + way[2]]], d: [0, 0, 0], r: THICK[w].map((x, i) => (x + two[w].girth.leg * (1 - i * .3)) * two[w].K.all) }; })), z = (l, i) => l.p[i][2] + (i === 0 ? 0 : l.d[i === 1 ? 1 : 2]);
  let any = false; for (let n = 0; n < 12; n += 1) { let most = 0; for (const a of all.slice(0, 2)) for (const b of all.slice(2)) for (let i = 0; i < 3; i += 1) for (let j = 0; j < 3; j += 1) {
    const A = [0, 1].map((k) => [a.p[i + k][0], a.p[i + k][1], z(a, i + k)]), B = [0, 1].map((k) => [b.p[j + k][0], b.p[j + k][1], z(b, j + k)]), flat = (v) => [v[0], v[1], v[2] * .35], [s, t] = nearest(flat(A[0]), flat(A[1]), flat(B[0]), flat(B[1])), q = mix3(A[0], A[1], s), o = mix3(B[0], B[1], t), need = mix(a.r[i], a.r[i + 1], s) + mix(b.r[j], b.r[j + 1], t), side = Math.hypot(q[0] - o[0], q[1] - o[1]); if (side >= need) continue;
    // (Side by side, his goes to the front and hers behind, so that they end up one between the other.)
    const dz = q[2] - o[2] + (Math.abs(q[2] - o[2]) < .045 ? .045 : 0), way = dz >= 0 ? 1 : -1, short = Math.sqrt(need * need - side * side) - Math.abs(q[2] - o[2]) * (q[2] - o[2] >= 0 === way > 0 ? 1 : -1); if (short <= .001) continue; most = Math.max(most, short); any = true;
    const wa = a.w + a.k === held ? [0, 0] : [i === 0 ? 0 : 1 - s, s], wb = b.w + b.k === held ? [0, 0] : [j === 0 ? 0 : 1 - t, t], sum = wa[0] ** 2 + wa[1] ** 2 + wb[0] ** 2 + wb[1] ** 2; if (sum < .02) continue; const step = Math.min(short, .06) / Math.max(sum, .25) * .7; for (const [l, w, k, sg] of [[a, wa, i, 1], [b, wb, j, -1]]) for (const e of [0, 1]) { const at = k + e; if (at > 0) { const slot = at === 1 ? 1 : 2; l.d[slot] = clamp(l.d[slot] + w[e] * step * way * sg, -.26, .26); } }
  } if (most < .003) break; }
  return any ? all : null;
};

// How far a length of arm is inside somebody.
const within = (points, line, f, ease = 1) => { const k = f.K.all, D = deepOf(f), W = wideOf(f); let sum = 0; for (const q of points) for (let i = 0; i < 3; i += 1) { const a = line[i], b = line[i + 1], u = sub(b, a), v = sub(q, a), t = clamp((u[0] * v[0] + u[1] * v[1] + u[2] * v[2]) / (u[0] ** 2 + u[1] ** 2 + u[2] ** 2 || 1), 0, 1), c = mix3(a, b, t), e = sub(q, c), l = Math.hypot(...e) || 1e-6, r = (across(mix(D[i], D[i + 1], t), mix(W[i], W[i + 1], t), Math.hypot(e[0], e[1]) / l, Math.abs(e[2]) / l) * k) * ease + .040, over = r - l; if (over > 0) sum += over * over; } return sum; };

// Everything together. The poses that come back are the ones given, moved only as much as they have to be. `memory` keeps it from ever
// jumping while they are moving: { him: {...}, her: {...} } between one picture and the next, and `dt` since the last.
export const makeRoom = (two, poses, shapes, { still = null, grip = null, memory = null, dt = 0 } = {}) => {
  const p = { him: { ...poses.him }, her: { ...poses.her } }, ease = memory && dt ? 1 - Math.exp(-dt * 16) : 1, keep = (key, v) => { if (!memory) return v; const was = memory[key]; memory[key] = was === undefined ? v : was + (v - was) * ease; return memory[key]; };
  const gap = Math.hypot(two.him.dots.chest[0] - two.her.dots.chest[0], two.him.dots.chest[1] - two.her.dots.chest[1]), far = gap > 1.7; let now = two;
  const d = far ? { him: [0, 0, 0, 0], her: [0, 0, 0, 0] } : trunks(two, p, still); let moved = false;
  for (const w of WHO) { const [x, y, z, lean] = d[w].map((v, i) => keep(`${w}${i}`, v)); if (Math.abs(x) + Math.abs(y) + Math.abs(z) + Math.abs(lean) * .01 < .0004) continue; moved = true; const q = p[w]; q.x += x; q.y += y; q.z = (q.z || 0) + z; q.lean += lean; for (const h of ["handL", "handR"]) q[h] = { ...q[h], x: q[h].x + x, y: q[h].y + y, z: q[h].z + z }; if (q.y < .4) for (const l of ["footL", "footR"]) q[l] = { ...q[l], z: q[l].z + z * .6 }; }
  if (moved) now = { him: solve("him", p.him, shapes.him), her: solve("her", p.her, shapes.her) };
  const l = far ? null : legs(now, limbOf(grip)); for (const w of WHO) for (const k of ["footL", "footR"]) { const m = l?.find((o) => o.w === w && o.k === k), foot = keep(`${w}${k}z`, m ? m.d[2] : 0), knee = keep(`${w}${k}k`, m ? m.d[1] : 0); if (Math.abs(foot) + Math.abs(knee) < .001) continue; const f = p[w][k], limb = now[w].limbs[k], goal = [f.x, f.y, f.z + foot], want = limb.mid[2] + knee, o0 = f.o ?? 6, [z0, z1, z2] = [0, 180, 90].map((o) => bend(limb, goal, o, true)[2]), mid = (z0 + z1) / 2, B = z2 - mid, turn = Math.abs(B) > .004 ? Math.asin(clamp((want - mid) / B, -.94, .94)) * 180 / Math.PI : o0, o1 = clamp(mix(o0, turn, soft(Math.abs(B) / .05)), o0 - 38, o0 + 38); p[w][k] = { ...f, z: goal[2], o: o1 }; moved = true; }
  // Close enough to kiss, they tilt their heads, each to their own right.
  const lips = Math.hypot(now.him.lips[0] - now.her.lips[0], now.him.lips[1] - now.her.lips[1]), facing = Math.sin(p.him.yaw * Math.PI / 180) * Math.sin(p.her.yaw * Math.PI / 180) < 0, tilt = keep("tilt", facing ? 15 * soft((.115 - lips) / .085) : 0); if (tilt > .2) { p.him.tilt = tilt; p.her.tilt = tilt; moved = true; }
  return { p, moved, gave: d };
};
// Arms, last of all, once it is known where the hands are: elbows swing out just far enough to go round both bodies.
export const roundArms = (two, p, shapes, hold, { grip = null, memory = null, dt = 0 } = {}) => {
  const ease = memory && dt ? 1 - Math.exp(-dt * 14) : 1, line = { him: spineOf(two.him), her: spineOf(two.her) }; let any = false;
  for (const w of WHO) for (const k of ["handL", "handR"]) { if (w + k === limbOf(grip)) continue; const m = two[w].limbs[k], o = p[w][k].o ?? 22, other = w === "him" ? "her" : "him", at = (v) => { const e = bend(m, m.end, v, false), pts = [.55, 1].map((t) => mix3(m.from, e, t)).concat([.3, .6].map((t) => mix3(e, m.end, t))); return within(pts, line[other], two[other]) * 900 + within(pts, line[w], two[w], .72) * 350 + ((v - o) / 60) ** 2 * .22; };
    const base = at(o); let best = o; if (base > .004) { let low = base; for (const way of [1, -1]) { let v = o, c = base; for (let step = 14; step > 1;) { const n = clamp(v + way * step, -60, 120), e = n === v ? 1e9 : at(n); if (e < c) { c = e; v = n; } else step /= 2; } if (c < low * .9) { low = c; best = v; } } }
    const key = `${w}${k}o`, was = memory?.[key], v = memory ? (memory[key] = was === undefined ? best - o : was + (best - o - was) * ease) : best - o; if (Math.abs(v) > .5) { p[w][k] = { ...p[w][k], o: o + v }; any = true; } }
  void cross; void hold; void shapes; return any;
};
