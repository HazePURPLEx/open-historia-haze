// What is saved, and how it becomes the row of numbers a body is worked out from; and back. Anything missing or broken is put right quietly:
// an old animation, or half of one, always opens.
import { DEG, RAD, clamp, dist, lerp, set, sub, v3 } from "./math.js";
import { ACTS, FACES, FINGERS, LINKS, LOOKS } from "./lists.js";
import { ARM, BEND, CL, CS, CT, ELB, FDIR, FING, FX, FY, FZ, HANDS, HX, HY, HZ, KNEE, LEAN, LEG, LIFT, NK, NN, NT, PALM, ROLL, TILT, WSIDE, YAW, AF, AO, AU } from "./rig.js";

const isObject = (o) => o !== null && typeof o === "object" && !Array.isArray(o), num = (v, d, lo = -1e4, hi = 1e4) => (typeof v === "number" && Number.isFinite(v) ? clamp(v, lo, hi) : d), one = (v, list, d) => (list.some((o) => o.key === v) ? v : d), text = (v, d = "") => (typeof v === "string" ? v : d);
export const copyPose = (p) => JSON.parse(JSON.stringify(p));
const HAND = { out: .13, up: -.965, fwd: .1, elbow: 0, turn: 0, bend: 0, side: 0, shape: "relaxed" };
// (`on`: the leg that carries the weight, 0 left or 1 right.)
const person = (x, yaw, feet = .1, on = 0) => { const s = Math.sin(yaw * RAD), left = yaw > 0 ? -1 : 1, d = on ? -1 : 1, foot = (k) => (k === on ? { x: x + s * -.01, z: left * (k ? -1 : 1) * feet * .72, up: 0, turn: k ? -8 : 8, lift: 0, knee: 3 } : { x: x + s * .07, z: left * (k ? -1 : 1) * feet * 1.35, up: 0, turn: k ? -21 : 21, lift: 0, knee: 9 }); return { hips: { x, z: left * d * feet * .22, up: .995, yaw, lean: 0, tilt: d * 3.4, roll: 0 }, chest: { turn: d * 2.5, lean: 1, side: d * -4.6 }, head: { turn: 0, nod: 0, tilt: d * 2.4, look: "eyes" }, handL: { ...HAND }, handR: { ...HAND }, footL: foot(0), footR: foot(1), face: { key: "calm", much: 1 } }; };
// Standing a little apart, looking at each other.
export const blankPose = () => ({ time: 1.4, hold: .6, ease: "smooth", both: { x: 0, z: .1, yaw: 0 }, him: person(-.42, 90, .105, 1), her: person(.42, -90, .085, 1), links: [], act: null });
export const blankAnimation = () => ({ v: 1, name: "", words: [], what: "", place: "living", life: .6, loop: true, poses: [blankPose()], sound: null });

const fill = (o, base) => { const from = isObject(o) ? o : {}, r = {}; for (const [k, d] of Object.entries(base)) r[k] = typeof d === "number" ? num(from[k], d) : isObject(d) ? fill(from[k], d) : text(from[k], d); return r; };
export const mendLink = (l) => {
  if (!isObject(l)) return null; const def = LINKS.find((d) => d.key === l.key); if (!def || !["him", "her"].includes(l.who)) return null; if (def.only && !def.own && l.who === def.only) return null;
  const o = { key: def.key, who: l.who, give: num(l.give, .5, 0, 1) }; if (def.hands) o.part = l.part === "handL" ? "handL" : "handR"; if (def.sides) o.side = l.side === "L" || l.side === "R" ? l.side : def.key === "hold" ? (o.part === "handR" ? "L" : "R") : "L";
  o.at = [num(l.at?.[0], 0, -1, 1), num(l.at?.[1], 0, -1, 1)]; if (def.styles) o.style = one(l.style, def.styles, def.key === "kiss" ? "slow" : def.styles[0].key); if (def.strength) o.strength = num(l.strength, .6, 0, 1); if (def.key === "kiss") o.tilt = num(l.tilt, 1, -1, 1); if ((def.key === "hold" || def.key === "kisshand") && Array.isArray(l.mid)) o.mid = [num(l.mid[0], 0, -2, 2), num(l.mid[1], 0, -2, 2), num(l.mid[2], 0, -2, 2)]; return o;
};
export const mendAct = (a) => { const def = isObject(a) && ACTS.find((d) => d.key === a.key); if (!def) return null; const o = { key: def.key }; for (const p of def.options) o[p.key] = p.type === "slider" ? num(a[p.key], p.start, p.min, p.max) : p.type === "switch" ? (typeof a[p.key] === "boolean" ? a[p.key] : p.start) : one(a[p.key], p.choices, p.start); return o; };
export const mend = (p) => {
  const base = blankPose(), o = isObject(p) ? p : {}, r = { time: num(o.time, base.time, .1, 60), hold: num(o.hold, base.hold, 0, 600), ease: ["smooth", "soft", "quick"].includes(o.ease) ? o.ease : "smooth", both: fill(o.both, base.both) };
  for (const who of ["him", "her"]) { const q = r[who] = fill(o[who], base[who]); q.hips.up = clamp(q.hips.up, 0, 3); q.hips.lean = clamp(q.hips.lean, -110, 110); q.hips.tilt = clamp(q.hips.tilt, -40, 40); for (const [k, lo, hi] of [["turn", -55, 55], ["lean", -40, 72], ["side", -40, 40]]) q.chest[k] = clamp(q.chest[k], lo, hi); for (const [k, m] of [["turn", 88], ["nod", 58], ["tilt", 45]]) q.head[k] = clamp(q.head[k], -m, m); for (const h of ["handL", "handR"]) { const l = Math.hypot(q[h].out, q[h].up, q[h].fwd); if (l > 1.02) for (const k of ["out", "up", "fwd"]) q[h][k] *= 1.02 / l; q[h].elbow = clamp(q[h].elbow, -180, 180); } for (const f of ["footL", "footR"]) { const dx = q[f].x - q.hips.x, dz = q[f].z - q.hips.z, l = Math.hypot(dx, dz); if (l > 1.25) { q[f].x = q.hips.x + dx * 1.25 / l; q[f].z = q.hips.z + dz * 1.25 / l; } q[f].lift = clamp(q[f].lift, -40, 75); q[f].knee = clamp(q[f].knee, -80, 90); } q.head.look = one(q.head.look, LOOKS, "eyes"); q.face.key = one(q.face.key, FACES, "calm"); q.face.much = clamp(q.face.much, 0, 1); for (const h of ["handL", "handR"]) q[h].shape = one(q[h].shape, FINGERS, "relaxed"); for (const f of ["footL", "footR"]) q[f].up = clamp(q[f].up, 0, 2); }
  const seen = new Set(); r.links = (Array.isArray(o.links) ? o.links : []).map(mendLink).filter((l) => { if (!l) return false; const id = l.part ? `${l.who}${l.part}` : l.key; if (seen.has(id)) return false; seen.add(id); return true; }); r.act = mendAct(o.act); return r;
};
export const mendAnimation = (a) => { const o = isObject(a) ? a : {}, r = { ...o, v: 1, name: text(o.name), words: Array.isArray(o.words) ? o.words.filter((w) => typeof w === "string") : [], what: text(o.what), place: text(o.place, "living"), life: num(o.life, .6, 0, 1), loop: o.loop !== false, poses: (Array.isArray(o.poses) ? o.poses : []).filter(isObject).map(mend), sound: o.sound ?? null }; if (!r.poses.length) r.poses = [blankPose()]; return r; };

// ── to and from the row of numbers ──
const t = v3(), PEOPLE = ["him", "her"];
export const worldOf = (both, x, z) => { const c = Math.cos(both.yaw * RAD), s = Math.sin(both.yaw * RAD); return [both.x + x * c + z * s, both.z - x * s + z * c]; };
export const coupleOf = (both, x, z) => { const c = Math.cos(both.yaw * RAD), s = Math.sin(both.yaw * RAD), a = x - both.x, b = z - both.z; return [a * c - b * s, a * s + b * c]; };
// Somebody sitting keeps their feet over the edge of the seat, not up on it, if the edge is right there.
const offEdge = (ground, hx, hz, f) => { const h = ground(hx, hz); if (h < .2 || Math.abs(ground(f[0], f[1]) - h) > .1) return; const dx = f[0] - hx, dz = f[1] - hz, l = Math.hypot(dx, dz); if (l < .15) return; for (let d = .02; d <= .26; d += .02) { const x = f[0] + dx / l * d, z = f[1] + dz / l * d; if (ground(x, z) < h - .1) { f[0] = x + dx / l * .06; f[1] = z + dz / l * .06; return; } } };
export const toRow = (pose, b, body, ground, x) => {
  const p = pose[PEOPLE[b]], h = p.hips, [hx, hz] = worldOf(pose.both, h.x, h.z), yaw = h.yaw + pose.both.yaw; x[HX] = hx; x[HZ] = hz; x[YAW] = yaw * RAD; x[LEAN] = h.lean * RAD; x[TILT] = h.tilt * RAD; x[ROLL] = h.roll * RAD;
  x[CT] = p.chest.turn * RAD; x[CL] = p.chest.lean * RAD; x[CS] = p.chest.side * RAD; x[NT] = p.head.turn * RAD; x[NN] = p.head.nod * RAD; x[NK] = p.head.tilt * RAD; let floor = 0;
  for (let k = 0; k < 2; k += 1) { const f = p[k ? "footR" : "footL"], i = LEG[k], at = worldOf(pose.both, f.x, f.z); if (h.up < .3 && Math.abs(h.lean) < 50 && f.up < .08 && Math.abs(f.knee) < 45) offEdge(ground, hx, hz, at); const [fx, fz] = at, g = ground(fx, fz); x[i + FX] = fx; x[i + FZ] = fz; x[i + FY] = g + f.up; x[i + FDIR] = (yaw + f.turn) * RAD; x[i + LIFT] = f.lift * RAD; x[i + KNEE] = f.knee * RAD; floor += g / 2; }
  const low = ground(hx, hz) + body.rest(x), high = floor + body.stand; x[HY] = low + (Math.max(high, low + .2) - low) * h.up;
  for (let k = 0; k < 2; k += 1) { const a = p[k ? "handR" : "handL"], i = ARM[k], s = HANDS[a.shape] || HANDS.relaxed; x[i + AO] = a.out; x[i + AU] = a.up; x[i + AF] = a.fwd; x[i + ELB] = a.elbow * RAD; x[i + PALM] = a.turn * RAD; x[i + BEND] = a.bend * RAD; x[i + WSIDE] = a.side * RAD; for (let j = 0; j < 5; j += 1) x[i + FING + j] = s[j]; } return x;
};
const r1 = (v) => Math.round(v * 100) / 100, r4 = (v) => Math.round(v * 10000) / 10000;
export const fromRow = (pose, b, body, ground, x) => {
  const p = pose[PEOPLE[b]], h = p.hips, B = pose.both, [hx, hz] = coupleOf(B, x[HX], x[HZ]), yaw = x[YAW] * DEG; h.x = r4(hx); h.z = r4(hz); h.yaw = r1(yaw - B.yaw); h.lean = r1(x[LEAN] * DEG); h.tilt = r1(x[TILT] * DEG); h.roll = r1(x[ROLL] * DEG); p.chest.turn = r1(x[CT] * DEG); p.chest.lean = r1(x[CL] * DEG); p.chest.side = r1(x[CS] * DEG); p.head.turn = r1(x[NT] * DEG); p.head.nod = r1(x[NN] * DEG); p.head.tilt = r1(x[NK] * DEG); let floor = 0;
  for (let k = 0; k < 2; k += 1) { const f = p[k ? "footR" : "footL"], i = LEG[k], [fx, fz] = coupleOf(B, x[i + FX], x[i + FZ]), g = ground(x[i + FX], x[i + FZ]); f.x = r4(fx); f.z = r4(fz); f.up = r4(Math.max(0, x[i + FY] - g)); f.turn = r1(x[i + FDIR] * DEG - yaw); f.lift = r1(x[i + LIFT] * DEG); f.knee = r1(x[i + KNEE] * DEG); floor += g / 2; }
  const low = ground(x[HX], x[HZ]) + body.rest(x), high = Math.max(floor + body.stand, low + .2); h.up = r4(clamp((x[HY] - low) / (high - low), 0, 3));
  for (let k = 0; k < 2; k += 1) { const a = p[k ? "handR" : "handL"], i = ARM[k]; a.out = r4(x[i + AO]); a.up = r4(x[i + AU]); a.fwd = r4(x[i + AF]); a.elbow = r1(x[i + ELB] * DEG); a.turn = r1(x[i + PALM] * DEG); a.bend = r1(x[i + BEND] * DEG); a.side = r1(x[i + WSIDE] * DEG); } return pose;
};
// The middle of the two of them, and the way from him to her: what joined hands are kept against.
export const frameOf = (A, B, o, u) => { lerp(o, A.P[5], B.P[5], .5); sub(u, B.P[5], A.P[5]); u[1] = 0; const l = Math.hypot(u[0], u[2]); if (l < .02) set(u, 1, 0, 0); else { u[0] /= l; u[2] /= l; } return o; };
// Whoever carries has one arm under the back, the other under the knees.
const carryArms = (l) => { const you = l.who === "her" ? 0 : 1, k = l.side === "R" ? 1 : 0, arm = (key, k2, side) => ({ key, who: you, own: false, k: k2, side, other: 0, u: 0, v: 0, w: 1, give: .5, keep: null, mid: null, arms: null }); return [arm("back", k, 1), arm("kneepit", 1 - k, k ? 1 : -1)]; };
export const newLink = (l, pose = null) => ({ keep: pose ? [pose[l.who]?.[l.part]?.shape !== "relaxed", l.key === "hold" && pose[l.who === "her" ? "him" : "her"]?.[l.side === "R" ? "handR" : "handL"]?.shape !== "relaxed"] : null, key: l.key, who: l.who === "her" ? 1 : 0, own: Boolean(LINKS.find((d) => d.key === l.key)?.own), k: l.part === "handL" ? 0 : 1, side: l.side === "R" ? -1 : 1, other: l.side === "R" ? 1 : 0, u: l.at?.[0] || 0, v: l.at?.[1] || 0, w: 1, give: l.give ?? .5, style: l.style, str: l.strength ?? .6, tilt: l.tilt ?? 1, mid: l.mid ? Float64Array.from(l.mid) : null, gap: 0, arms: l.key === "carry" ? carryArms(l) : null });
void t; void dist;
