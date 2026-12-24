// Taking hold of any part of either of them and putting it somewhere. Whatever is dragged goes exactly where it is put; the rest follows as a
// body would: first the arm or the back, then the whole person. The bed is the only thing nobody goes through.
import { LIMBS, PLAIN, REST, solve } from "./body.js"; import { makeRoom, roundArms } from "./apart.js"; import { BONES } from "./people.js";
import { add, back, clamp, deg, dot, len, mix3, mul, norm, spin, sub } from "./math.js";
const N = Object.fromEntries(BONES.map((name, i) => [name, i]));
export const copy = (o) => JSON.parse(JSON.stringify(o)), sideOf = (p) => (Math.sin(p.yaw * Math.PI / 180) < 0 ? -1 : 1), other = (who) => (who === "him" ? "her" : "him");

// A place on somebody that moves with them, kept in the bone's own measure; and back to where it is now.
const inverse = (f, i, p) => { const v = spin(back(f.Q[i]), sub(p, f.P[i])), k = f.K.all; return add(f.data(i), mul(v, 1 / k)); };
export const placeOf = (f, { bone, at }) => { const i = N[bone]; return add(f.P[i], spin(f.Q[i], mul(sub(at, REST[f.who].J[i]), f.K.all))); };
const keepOn = (f, bone, p) => inverse({ ...f, data: (i) => REST[f.who].J[i] }, N[bone], p);

// The solid parts of a body somebody can hold: from one joint to the next, how deep (front to back) and how wide.
export const SOLID = [["head", "head", null, .098, .080], ["neck02", "neck01", "head", .060, .058], ["spine02", "spine03", "neck01", .115, .165], ["spine04", "root", "spine03", .110, .150], ["root", "root", "spine05", .125, .170], ...["L", "R"].flatMap((s) => [["upperarm01", "upperarm01", "lowerarm01", .052, .052], ["lowerarm01", "lowerarm01", "wrist", .040, .040], ["upperleg02", "upperleg01", "lowerleg01", .078, .080], ["lowerleg01", "lowerleg01", "foot", .055, .055]].map(([b, from, to, d, w]) => [`${b}.${s}`, `${from}.${s}`, `${to}.${s}`, d, w]))];
// How much further out than usual a part is: front to back, side to side, and how far forward its middle has gone.
const roundness = (f, bone) => { const g = f.girth, i = bone === "root" ? 0 : bone === "spine04" ? 1 : bone === "spine02" ? 2 : -1; return i >= 0 ? [g.deep[i], g.wide[i], g.off[i]] : /leg/.test(bone) ? [g.leg, g.leg, 0] : /arm/.test(bone) ? [g.arm, g.arm, 0] : [0, 0, 0]; };
export const touching = (two, who, part, [x, y], reach = 1.3, only = /./) => {
  const mine = two[who], z = part === "head" ? 0 : (mine.limbs[part]?.end[2] ?? .15), side = part === "head" ? 0 : Math.sign(mine.limbs[part].from[2]) || 1; let best = null;
  for (const whom of part === "head" ? [other(who)] : [other(who), who]) for (const [bone, from, to, deep, wide] of SOLID) {
    if (!only.test(bone) || (whom === who && !/spine|root|upperleg|head/.test(bone))) continue;
    const f = two[whom], k = f.K.all, [more, side2, fwd] = roundness(f, bone), shift = fwd ? spin(f.Q[N[bone]], [0, 0, fwd]) : [0, 0, 0], a = add(bone === "head" ? add(f.dots.head, [0, -.02, 0]) : f.P[N[from]], shift), b = to ? add(f.P[N[to]], shift) : a, d = [b[0] - a[0], b[1] - a[1]], l = d[0] ** 2 + d[1] ** 2, t = l ? clamp(((x - a[0]) * d[0] + (y - a[1]) * d[1]) / l, 0, 1) : 0, c = mix3(a, b, t), v = [x - c[0], y - c[1]], far = Math.hypot(...v), score = far / ((deep + more) * k) + Math.abs(c[2] - z) * .8 + (whom === who ? .35 : 0) + (/arm/.test(bone) ? .3 : 0);
    if (far < (deep + more) * k * reach && (!best || score < best.score)) best = { score, whom, bone, c, v, far, deep: (deep + more) * k, wide: (wide + side2) * k, f };
  }
  if (!best) return null; const { whom, bone, c, v, far, deep, wide, f } = best;
  if (part === "head") return { who: whom, bone, at: keepOn(f, bone, [x, y, 0]) };
  const k = Math.min(1, deep / (far || 1)) * .999, r = [v[0] * k, v[1] * k], out = wide * Math.sqrt(Math.max(0, 1 - (r[0] ** 2 + r[1] ** 2) / deep ** 2)) * side, n = norm([r[0] / deep ** 2, r[1] / deep ** 2, out / wide ** 2]), p = add(add(c, [r[0], r[1], out]), mul(n, .022));
  return { who: whom, bone, at: keepOn(f, bone, p), palm: spin(back(f.Q[N[bone]]), mul(n, -1)) };
};

// Both of them, with heads and hands kept on whatever they have been stuck to.
// `room`: false leaves them inside each other; otherwise how they make way (see apart.js).
export const both = (poses, shapes = {}, room = {}) => {
  let gave = null; const p = { him: poses.him, her: poses.her }, shape = (who) => shapes[who] || PLAIN; const two = { him: solve("him", p.him, shape("him")), her: solve("her", p.her, shape("her")) };
  for (const who of ["him", "her"]) { const s = p[who].stick?.head; if (!s || (who === "her" && p.him.stick?.head)) continue; const to = placeOf(two[s.who], s); p[who] = reachHead(who, copy(p[who]), to, shape(who), .10); two[who] = solve(who, p[who], shape(who)); }
  if (room) { const r = makeRoom(two, p, { him: shape("him"), her: shape("her") }, room); gave = r.gave; if (r.moved) { p.him = r.p.him; p.her = r.p.her; for (const who of ["him", "her"]) two[who] = solve(who, p[who], shape(who)); } }
  // A hand: held out so that the palm, not the wrist, is on the place.
  const hold = { him: {}, her: {} }; let any = false; for (const last of [false, true]) { let now = false; for (const who of ["him", "her"]) for (const part of ["handL", "handR"]) { const s = p[who].stick?.[part]; if (!s || Boolean(s.hand) !== last) continue; any = now = true; const f = two[s.who], me = two[who], spot = s.hand ? add(f.dots[s.hand], [0, 0, Math.sign(me.limbs[part].from[2]) * .012]) : placeOf(f, s), palm = s.hand ? [0, 0, -Math.sign(me.limbs[part].from[2]) || -1] : spin(f.Q[N[s.bone]], s.palm), from = me.limbs[part].mid, way = sub(spot, from), flat = norm(sub(way, mul(palm, dot(way, palm)))); hold[who][part] = { to: add(spot, mul(flat, -.062 * me.K.all)), palm, share: s.share ?? 1 }; } if (now) for (const who of ["him", "her"]) two[who] = solve(who, p[who], shape(who), mixed(p[who], hold[who])); }
  // (Once more, now that the elbows are where they will be.)
  if (any) for (const who of ["him", "her"]) for (const part of ["handL", "handR"]) { const h = hold[who][part], s = p[who].stick?.[part]; if (!h || s.hand) continue; const spot = placeOf(two[s.who], s), way = sub(spot, two[who].limbs[part].mid), flat = norm(sub(way, mul(h.palm, dot(way, h.palm)))); h.to = add(spot, mul(flat, -.062 * two[who].K.all)); }
  if (any) for (const who of ["him", "her"]) two[who] = solve(who, p[who], shape(who), mixed(p[who], hold[who]));
  if (room) { const q = { him: { ...p.him }, her: { ...p.her } }; if (roundArms(two, q, null, hold, room)) for (const who of ["him", "her"]) two[who] = solve(who, q[who], shape(who), mixed(p[who], hold[who])); }
  two.poses = p; two.gave = gave; return two;
};
const mixed = (p, hold) => Object.fromEntries(Object.entries(hold).map(([part, h]) => [part, h.share >= 1 ? h : { palm: h.palm, share: h.share, to: mix3([p[part].x, p[part].y, p[part].z], h.to, h.share) }]));

const dist2 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), LOW = { hips: .105, chest: .13, head: .105, face: .03, handL: .03, handR: .03, elbowL: .045, elbowR: .045, kneeL: .058, kneeR: .058, footL: .045, footR: .045 };
const carry = (p, dx, dy, hands = true) => { p.x += dx; p.y = Math.max(LOW.hips, p.y + dy); if (hands) for (const h of ["handL", "handR"]) { p[h].x += dx; p[h].y += dy; } };
// Leaning and curling until the head is there; what is left over moves the whole person, by at most `most`.
const reachHead = (who, p, to, shape, most = Infinity, curl = null) => {
  const s = sideOf(p), [lo, hi] = curl === null ? [-28, 100] : [p.bend - curl, p.bend + curl]; for (let i = 0; i < 9; i += 1) { const f = solve(who, p, shape), h = f.dots.head, d = [to[0] - h[0], to[1] - h[1]]; if (Math.hypot(...d) < .0015) return p; const r = [h[0] - p.x, h[1] - p.y], l = Math.hypot(...r) || 1; if (p.bend < 9 && (d[0] * r[0] + d[1] * r[1]) / l < -.012) p.bend = Math.max(p.bend, 9);
    const g = (key) => { const q = { ...p, [key]: p[key] + 1.5 }, e = solve(who, q, shape).dots.head; return [(e[0] - h[0]) / 1.5, (e[1] - h[1]) / 1.5]; }, a = g("lean"), b = g("bend"), w = 2e-7, aa = a[0] ** 2 + a[1] ** 2 + w, bb = b[0] ** 2 + b[1] ** 2 + w * 4, ab = a[0] * b[0] + a[1] * b[1], ad = a[0] * d[0] + a[1] * d[1], bd = b[0] * d[0] + b[1] * d[1], det = aa * bb - ab * ab; p.lean += clamp((bb * ad - ab * bd) / det, -40, 40); p.bend = clamp(p.bend + clamp((aa * bd - ab * ad) / det, -30, 30), lo, hi); }
  void s; const h = solve(who, p, shape).dots.head, d = [to[0] - h[0], to[1] - h[1]], l = Math.hypot(...d), k = l > most ? most / l : 1; carry(p, d[0] * k, d[1] * k); return p;
};
// Feet stay where they stand until the legs run out; then they are pulled along the bed, or up off it.
export const plant = (who, p, shape, not = "") => { const f = solve(who, p, shape); for (const part of ["footL", "footR"]) { if (part === not) continue; const m = f.limbs[part], t = p[part], L = (m.a + m.b) * .997; if (m.reach <= .998) continue; const S = m.from, dy = S[1] - t.y, dz = S[2] - t.z, room = L * L - dy * dy - dz * dz; if (t.y < .14 && room > 0) t.x = S[0] + clamp(t.x - S[0], -Math.sqrt(room), Math.sqrt(room)); else { const v = norm(sub([t.x, t.y, t.z], S)); t.x = S[0] + v[0] * L; t.y = Math.max(LOW[part], S[1] + v[1] * L); t.z = S[2] + v[2] * L; } } return p; };

// `start`: the pose when it was taken hold of, so that dragging there and back again changes nothing.
export const drag = (who, start, part, to, shape = PLAIN, curl = null) => {
  const p = copy(start), goal = [to[0], Math.max(LOW[part] ?? 0, to[1])], side = sideOf(p), was = solve(who, start, shape); if (p.stick) delete p.stick[part];
  const angle = (r, d) => deg((r[1] * d[0] - r[0] * d[1]) / (r[0] ** 2 + r[1] ** 2)) * side;
  if (part === "hips") { carry(p, goal[0] - p.x, goal[1] - p.y); return plant(who, p, shape); }
  if (part === "body") { const dx = to[0], dy = Math.max(to[1], -Math.min(...["footL", "footR"].map((k) => p[k].y - LOW[k]), p.y - LOW.hips)); carry(p, dx, dy); for (const k of ["footL", "footR"]) { p[k].x += dx; p[k].y += dy; } return p; }
  if (part === "face") { const f = was, h = f.dots.head, a = [f.dots.face[0] - h[0], f.dots.face[1] - h[1]], b = [goal[0] - h[0], goal[1] - h[1]]; let d = Math.atan2(a[1] * b[0] - a[0] * b[1], a[0] * b[0] + a[1] * b[1]); p.nod = clamp(p.nod + deg(d) * side, -80, 80); return p; }
  if (part === "head" || part === "chest") {
    if (part === "head") for (let i = 0; i < 5; i += 1) { reachHead(who, p, goal, shape, Infinity, curl); const h = solve(who, p, shape).dots.head, d = [goal[0] - h[0], goal[1] - h[1]]; if (Math.hypot(...d) < .002) break; p.x += d[0]; p.lean += clamp(angle([h[0] + d[0] - p.x, h[1] - p.y], [0, d[1]]), -30, 30); } else for (let i = 0; i < 6; i += 1) { const c = solve(who, p, shape).dots.chest, d = [goal[0] - c[0], goal[1] - c[1]], r = [c[0] - p.x, c[1] - p.y], l = Math.hypot(...r); if (Math.hypot(...d) < .001) break; p.lean += clamp(angle(r, d), -50, 50); const radial = (Math.hypot(goal[0] - p.x, goal[1] - p.y) - l) / Math.hypot(goal[0] - p.x, goal[1] - p.y); carry(p, (goal[0] - p.x) * radial, (goal[1] - p.y) * radial, false); }
    // Arms that hold nothing go with the chest.
    const now = solve(who, p, shape), a = was.dots.chest, b = now.dots.chest, qa = was.chest, qb = now.chest; for (const h of ["handL", "handR"]) { const v = [start[h].x - a[0], start[h].y - a[1], start[h].z], w = spin(qb, spin(back(qa), v)); p[h].x = b[0] + w[0]; p[h].y = Math.max(LOW[h], b[1] + w[1]); } return plant(who, p, shape);
  }
  const limb = part.startsWith("elbow") ? `hand${part.slice(-1)}` : part.startsWith("knee") ? `foot${part.slice(-1)}` : part, arm = limb.startsWith("hand");
  if (p.stick) delete p.stick[limb];
  for (let i = 0; i < 12; i += 1) {
    let f = solve(who, p, shape); const m = f.limbs[limb], far = part === limb ? m.a + m.b : m.a, here = f.dots[part], S = m.from, over = Math.hypot(goal[0] - S[0], goal[1] - S[1]) - (far + (part === limb && arm ? .07 : 0)) * .985;
    // Out of reach: half of it is leaning, for an arm; the rest is the whole of them coming along.
    if (over > .0005) { const v = norm([goal[0] - S[0], goal[1] - S[1], 0]), e = [v[0] * over, v[1] * over]; if (arm && i < 4) { const r = [S[0] - p.x, S[1] - p.y]; p.lean += clamp(angle(r, e) * .55, -14, 14); } else { p.x += e[0]; p.y = Math.max(LOW.hips, p.y + e[1]); } continue; }
    const d = [goal[0] - here[0], goal[1] - here[1]]; if (Math.hypot(...d) < .0012) break; const t = p[limb];
    if (part === limb) { t.x += d[0]; t.y += d[1]; continue; }
    // An elbow or a knee swings round first, with the hand or foot where it is; if that isn't enough, they come too.
    let best = null; const [lo, hi] = arm ? [-70, 200] : [-40, 170]; for (let o = lo; o <= hi; o += 9) { const e = solve(who, { ...p, [limb]: { ...t, o } }, shape).dots[part], c = dist2(e, goal) + Math.abs(o - (start[limb].o ?? 10)) * .00012; if (!best || c < best.c) best = { c, o, e }; } t.o = best.o; const r = [goal[0] - best.e[0], goal[1] - best.e[1]]; if (Math.hypot(...r) < .004) break; t.x += r[0] * 1.25; t.y = Math.max(LOW[limb], t.y + r[1] * 1.25);
  }
  // Whatever is still left over: they come with it, all of them, and lean down to it where the bed stops them.
  for (let i = 0; i < 10; i += 1) { const here = solve(who, p, shape).dots[part], d = [goal[0] - here[0], goal[1] - here[1]]; if (Math.hypot(...d) < .002) break; const y = Math.max(LOW.hips, p.y + d[1]), left = d[1] - (y - p.y); p.x += d[0]; p.y = y; p[limb].x += d[0]; p[limb].y = Math.max(LOW[limb], p[limb].y + d[1]); if (Math.abs(left) > .002) p.lean += clamp(angle([here[0] - p.x + d[0], here[1] - p.y], [0, left]), -12, 12); }
  for (const h of LIMBS) if (h !== limb && h.startsWith("hand") && !p.stick?.[h]) { p[h].x += p.x - start.x; p[h].y += p.y - start.y; }
  return plant(who, p, shape, limb.startsWith("foot") ? limb : "");
};
// Round to face the other way.
export const turnRound = (p) => { const q = copy(p); q.yaw = -p.yaw; for (const k of LIMBS) { q[k].x = 2 * p.x - p[k].x; q[k].z = -p[k].z; } delete q.stick; return q; };
void len;

// Pushed by somebody he has hold of: how the other one ends up, from how they were (`was`). They keep their feet if they can.
export const shoved = (poses, who, was, shapes = {}) => { const o = other(who), d = both({ ...poses, [o]: was }, shapes, { still: who }).gave?.[o]; if (!d || Math.abs(d[0]) + Math.abs(d[1]) + Math.abs(d[2]) + Math.abs(d[3]) * .01 < .0006) return was; const p = copy(was); p.x += d[0]; p.y += d[1]; p.z = (p.z || 0) + d[2]; p.lean += d[3]; for (const h of ["handL", "handR"]) { p[h].x += d[0]; p[h].y += d[1]; p[h].z += d[2]; } return plant(o, p, shapes[o] || PLAIN); };
