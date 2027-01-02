/*! Open Historia — a gloved human hand in any hold: our own man's hand, its fingers bent at their joints, in a suit's glove © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Pure, but for the shape it gives. Everything is a right hand in millimetres (handCage.js): 0 the wrist, x to the little finger, y out of its back, z to the elbow. A left one is the same, mirrored.
import { BufferAttribute, BufferGeometry } from "three";
import { CAGE } from "./handCage.js";
import { KIND } from "./kit.js";

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = (a) => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, soft = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
// Turns are nine numbers, a row at a time.
const turned = (m, p) => [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]], times = (a, b) => [0, 3, 6].flatMap((r) => [0, 1, 2].map((c) => a[r] * b[c] + a[r + 1] * b[c + 3] + a[r + 2] * b[c + 6]));
const about = ([x, y, z], a) => { const c = Math.cos(a), s = Math.sin(a), t = 1 - c; return [t * x * x + c, t * x * y - s * z, t * x * z + s * y, t * x * y + s * z, t * y * y + c, t * y * z - s * x, t * x * z - s * y, t * y * z + s * x, t * z * z + c]; };
const rad = Math.PI / 180, { joints: REST } = CAGE, boneAt = (f, k) => 2 + (f - 1) * 3 + (k - 1), wayOf = (b) => unit(sub(REST[b][1], REST[b][0]));
// The line each finger bends about, and how far it is bent at each joint as the net has it: what is asked for is counted from straight.
const FINGERS = [1, 2, 3, 4, 5].map((f) => { const [a, b, c] = [1, 2, 3].map((k) => wayOf(boneAt(f, k))), hinge = unit(cross(a, c)), bent = (p, q) => Math.acos(Math.min(1, dot(p, q))) / rad; return { hinge, first: f === 1 ? 0 : Math.asin(-a[1]) / rad, second: bent(a, b), third: bent(b, c) }; });

/** Where its bones are in a hold: for each { m, from, to } (p goes to m * (p - from) + to). `hold`: { at: the wrist, turn: [about x, y, z] in degrees, arm: the way the forearm goes from the wrist, fingers: for the first to the little one [up at the knuckle, aside, second joint, last joint], thumb: [about x, y, z at its root, second joint, last joint] } */
export const bonesOf = ({ at, turn, arm, fingers, thumb }) => {
  const whole = times(times(about([0, 1, 0], turn[1] * rad), about([1, 0, 0], turn[0] * rad)), about([0, 0, 1], turn[2] * rad)), out = Array(CAGE.bones.length), far = unit(arm), rest = turned(whole, [0, 0, 1]), line = cross(rest, far), much = Math.hypot(...line); out[1] = { m: whole, from: [0, 0, 0], to: at }; out[0] = { m: much < 1e-6 ? whole : times(about(line.map((v) => v / much), Math.atan2(much, dot(rest, far))), whole), from: [0, 0, 0], to: at };
  const on = (b, p) => { const { m, from, to } = out[b], q = turned(m, sub(p, from)); return [q[0] + to[0], q[1] + to[1], q[2] + to[2]]; };
  for (let f = 1; f <= 5; f += 1) { const { hinge, first, second, third } = FINGERS[f - 1], a = boneAt(f, 1), bends = f === 1 ? thumb.slice(3) : fingers[f - 2].slice(2); let m = f === 1 ? times(times(about([0, 1, 0], thumb[1] * rad), about([1, 0, 0], thumb[0] * rad)), about([0, 0, 1], thumb[2] * rad)) : times(about([0, 1, 0], fingers[f - 2][1] * rad), about(hinge, (fingers[f - 2][0] - first) * rad)); m = times(whole, m); out[a] = { m, from: REST[a][0], to: on(1, REST[a][0]) }; for (const [k, was] of [[1, second], [2, third]]) { m = times(m, about(hinge, (bends[k - 1] - was) * rad)); out[a + k] = { m, from: REST[a + k][0], to: on(a + k - 1, REST[a + k][0]) }; } }
  return out;
};
const unpack = (Kind, text) => { const bytes = Uint8Array.from(atob(text), (c) => c.charCodeAt(0)); return new Kind(bytes.buffer); };
let kept = null; const cage = () => kept || (kept = { P: Float32Array.from(unpack(Int16Array, CAGE.points), (v) => v / 20), on: unpack(Uint8Array, CAGE.on), much: unpack(Uint8Array, CAGE.much), T: unpack(Uint16Array, CAGE.tris) });
/** Its points in that hold, moved along with the bones. */
export const bentTo = (bones) => { const { P, on, much } = cage(), n = P.length / 3, out = new Float32Array(n * 3); for (let i = 0; i < n; i += 1) for (let k = 0; k < 3; k += 1) { const w = much[i * 3 + k] / 255; if (!w) continue; const { m, from, to } = bones[on[i * 3 + k]], x = P[i * 3] - from[0], y = P[i * 3 + 1] - from[1], z = P[i * 3 + 2] - from[2]; for (let c = 0; c < 3; c += 1) out[i * 3 + c] += w * (m[c * 3] * x + m[c * 3 + 1] * y + m[c * 3 + 2] * z + to[c]); } return out; };

// Finer, and round: every edge is halved and every point drawn towards the ones beside it (Loop's way). The same for every list of points given, so that each point still knows where it is on a flat hand.
const finer = (T, lists) => {
  const n = lists[0].length / 3, edges = new Map(), beside = Array.from({ length: n }, () => []), ends = Array.from({ length: n }, () => []), rows = []; let next = n;
  const edge = (a, b, o) => { const k = a < b ? a * 65536 + b : b * 65536 + a; let e = edges.get(k); if (!e) { e = { a, b, o: [], id: next++ }; edges.set(k, e); rows.push(e); beside[a].push(b); beside[b].push(a); } e.o.push(o); return e.id; }, out = new Uint32Array(T.length * 4);
  for (let t = 0, o = 0; t < T.length; t += 3) { const a = T[t], b = T[t + 1], c = T[t + 2], x = edge(a, b, c), y = edge(b, c, a), z = edge(c, a, b); for (const v of [a, x, z, x, b, y, z, y, c, x, y, z]) out[o++] = v; }
  for (const e of rows) if (e.o.length < 2) { ends[e.a].push(e.b); ends[e.b].push(e.a); }
  return { T: out, lists: lists.map((P) => { const Q = new Float32Array(next * 3); for (let i = 0; i < n; i += 1) { const l = ends[i].length ? ends[i] : beside[i], k = l.length, w = ends[i].length ? 0.125 : (0.625 - (0.375 + 0.25 * Math.cos((2 * Math.PI) / k)) ** 2) / k; for (let c = 0; c < 3; c += 1) { let s = 0; for (const j of l) s += P[j * 3 + c]; Q[i * 3 + c] = P[i * 3 + c] * (1 - k * w) + s * w; } } for (const { a, b, o, id } of rows) for (let c = 0; c < 3; c += 1) Q[id * 3 + c] = o.length < 2 ? (P[a * 3 + c] + P[b * 3 + c]) / 2 : (P[a * 3 + c] + P[b * 3 + c]) * 0.375 + (P[o[0] * 3 + c] + P[o[1] * 3 + c]) * 0.125; return Q; }) };
};
const normals = (T, P) => { const N = new Float32Array(P.length); for (let t = 0; t < T.length; t += 3) { const [a, b, c] = [T[t] * 3, T[t + 1] * 3, T[t + 2] * 3], ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; for (const o of [a, b, c]) { N[o] += x; N[o + 1] += y; N[o + 2] += z; } } for (let i = 0; i < N.length; i += 3) { const l = Math.hypot(N[i], N[i + 1], N[i + 2]) || 1; N[i] /= l; N[i + 1] /= l; N[i + 2] /= l; } return N; };

const lin = (hex) => [1, 3, 5].map((k) => (parseInt(hex.slice(k, k + 2), 16) / 255) ** 2.2), mixed = (a, b, t) => a.map((v, k) => v + (b[k] - v) * t);
const BACK = lin("#74726b"), PALM = lin("#3b342d"), GUARD = lin("#2b2d30"), SEAM = lin("#4a4843"), STRAP = lin("#35373a"), CLOTH = [0.9, 0, KIND.cloth, 0], LEATHER = [0.62, 0, KIND.polymer, 0.25], HARD = [0.5, 0, KIND.polymer, 0.35];
/** What is sewn where, from where a point lies on the flat hand `p` and which way it faces there `n`: { off: how far it stands out, tint, stuff }. */
const sewn = (p, n) => {
  const up = n[1]; let off = 1.0, tint = BACK, stuff = CLOTH, f = 0, part = 0, least = 1e9;
  for (let q = 1; q <= 5; q += 1) for (let k = 1; k <= 3; k += 1) { const [a, c] = REST[boneAt(q, k)], d = sub(c, a), t = dot(sub(p, a), d) / dot(d, d), u = Math.max(0, Math.min(1, t)), e = sub(p, a.map((v, i) => v + d[i] * u)), l = Math.hypot(...e); if (l < least) { least = l; f = q; part = k - 1 + t; } }
  const finger = f > 1 ? part > 0.3 && p[2] < -92 : p[2] < -52, side = f === 1 ? n[1] * 0.35 - n[0] * 0.75 + 0.1 : up, wear = (much, colour, feel) => { tint = mixed(tint, colour, much); stuff = stuff.map((v, k) => (k === 2 ? (much > 0.5 ? feel[2] : v) : v + (feel[k] - v) * much)); };
  // Leather inside the hand, cloth outside; the seam between them lies in a small groove.
  const inside = soft(20, 4, p[2]), groove = Math.exp(-(((side + 0.02) * 7) ** 2)) * inside; wear(soft(0.06, -0.18, side) * inside, PALM, LEATHER); tint = mixed(tint, SEAM, groove * 0.5); off -= groove * 0.4;
  // The ends of the fingers have a cap of leather sewn over them, and every bone of a finger a little padding, with a gap for the joint.
  if (finger) { const cap = soft(2.36, 2.52, part); wear(cap, PALM, LEATHER); off += 0.3 * cap - 0.45 * Math.exp(-(((part - 2.42) * 12) ** 2)); if (f > 1) { const pad = Math.max(soft(0.3, 0.45, part) * soft(0.9, 0.75, part), soft(1.12, 1.27, part) * soft(1.9, 1.75, part)) * soft(0.3, 0.7, up); off += pad * 0.9; tint = mixed(tint, SEAM, pad * 0.45); off += 0.22 * Math.sin(part * 44) * soft(0.2, 0.5, up) * soft(0.17, 0.05, Math.min(Math.abs(part - 1.02), Math.abs(part - 2))); } }
  // On the back of the hand one moulded guard lies over the four knuckles.
  if (f > 1 && up > 0) { const along = 1 - Math.abs((p[2] - (-98 + 0.0055 * (p[0] - 3) ** 2)) / 14) ** 4, wide = 1 - Math.abs((p[0] - 9) / 40) ** 6, k = soft(0, 0.6, Math.min(along, wide)) * soft(0.2, 0.5, up), ridge = Math.max(0, Math.cos(((p[0] + 22) / 20.5) * 2 * Math.PI)); wear(k, GUARD, HARD); off += k * (1.7 + 1.5 * ridge * soft(0.1, 0.9, along)); }
  // A strap round the wrist, and soft folds before it.
  const z = p[2], strap = soft(-10, -6, z) * soft(10, 6, z); off += soft(-34, -10, z) * 0.9 + 0.35 * Math.sin(z * 0.75 + p[0] * 0.05) * soft(-30, -16, z) * soft(-9, -14, z) + strap * 1.5; wear(strap, STRAP, [0.7, 0, KIND.polymer, 0.2]);
  return { off, tint, stuff };
};
/** The glove in that hold, as one shape in metres. A piece of work at a time. `left`: a left hand (the hold is still told as a right one's, seen in a mirror: x the other way round). */
export const gloved = function* (hold, { left = false } = {}) {
  const { P, T } = cage(); let work = { T, lists: [bentTo(bonesOf(hold)), P] }; yield; for (let k = 0; k < 2; k += 1) { work = finer(work.T, work.lists); yield; }
  const [at, flat] = work.lists, arm = unit(hold.arm);
  // (Above the wrist it goes into the ring of the sleeve, and is no wider than that.)
  for (let o = 0; o < at.length; o += 3) { const k = soft(6, 20, flat[o + 2]); if (!k) continue; const q = [at[o] - hold.at[0], at[o + 1] - hold.at[1], at[o + 2] - hold.at[2]], t = dot(q, arm), e = q.map((v, c) => v - arm[c] * t), l = Math.hypot(...e) || 1, r = Math.min(l, 24); for (let c = 0; c < 3; c += 1) at[o + c] += e[c] * (r / l - 1) * k; }
  const N = normals(work.T, at); yield; const F = normals(work.T, flat), n = at.length / 3, tint = new Float32Array(n * 3), stuff = new Float32Array(n * 4); yield;
  for (let i = 0; i < n; i += 1) { const o = i * 3, row = sewn([flat[o], flat[o + 1], flat[o + 2]], [F[o], F[o + 1], F[o + 2]]); for (let c = 0; c < 3; c += 1) at[o + c] = (at[o + c] + N[o + c] * row.off) * 0.001; tint.set(row.tint, o); stuff.set(row.stuff, i * 4); if (i % 6000 === 5999) yield; }
  const index = work.T; if (left) { for (let o = 0; o < at.length; o += 3) at[o] = -at[o]; for (let t = 0; t < index.length; t += 3) { const k = index[t]; index[t] = index[t + 1]; index[t + 1] = k; } }
  const shape = new BufferGeometry(); shape.setAttribute("position", new BufferAttribute(at, 3)); shape.setAttribute("normal", new BufferAttribute(normals(index, at), 3)); shape.setAttribute("tint", new BufferAttribute(tint, 3)); shape.setAttribute("stuff", new BufferAttribute(stuff, 4)); shape.setIndex(new BufferAttribute(n > 65535 ? index : Uint16Array.from(index), 1)); shape.computeBoundingSphere(); return shape;
};
