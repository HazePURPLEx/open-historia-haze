// The moves inside a GLB file he has chosen: read here, on his own computer, and nothing of it is sent anywhere. Only the skeleton and what it does are looked
// at; the body, its skin and its pictures are left alone, so a big file is no slower than a small one.
//   readMoves(ArrayBuffer) -> [{ name, seconds, rest, at(t) }]
//     rest: { P: { hips: [x, y, z], … }, Q: { hips: [x, y, z, w], … } }: the bones as the body was made (standing, facing +z, y up)      at(t): the same at a moment
// What can't be used is thrown as a NotAMove, whose message is for him to read.
import { cross, dist, dot, mul, norm, qback, qmul, qnorm, q4, spin, sub, v3 } from "./math.js";

export class NotAMove extends Error {}
export const BIGGEST = 200e6, SHORTEST = .25;
const PLEASE = "In Meshy, download it as GLB with a move added and Skeleton set to Mixamo.";

// The bones a Mixamo skeleton has, by their own names (with or without "mixamorig:" before them), and what they are called here. Meshy's own skeleton has the same ones.
const FINGERS = ["thumb", "index", "middle", "ring", "pinky"], NEEDED = ["hips", "head", ...["L", "R"].flatMap((s) => ["arm", "fore", "hand", "thigh", "shin", "foot"].map((b) => b + s))];
const NAMES = { hips: "hips", neck: "neck", head: "head" }; for (const [side, s] of [["left", "L"], ["right", "R"]]) { Object.assign(NAMES, { [`${side}shoulder`]: `collar${s}`, [`${side}arm`]: `arm${s}`, [`${side}forearm`]: `fore${s}`, [`${side}hand`]: `hand${s}`, [`${side}upleg`]: `thigh${s}`, [`${side}leg`]: `shin${s}`, [`${side}foot`]: `foot${s}`, [`${side}toebase`]: `toe${s}` }); FINGERS.forEach((f, i) => { for (let j = 1; j < 4; j += 1) NAMES[`${side}hand${f}${j}`] = `f${i + 1}${j}${s}`; }); }
const boneOf = (name) => NAMES[String(name || "").toLowerCase().replace(/^.*[:|]/, "").replace(/^mixamorig\d*/, "").replace(/[\s_.-]/g, "")] || null;

const SIZE = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 }, KINDS = { 5120: [1, "getInt8", 127], 5121: [1, "getUint8", 255], 5122: [2, "getInt16", 32767], 5123: [2, "getUint16", 65535], 5125: [4, "getUint32", 1], 5126: [4, "getFloat32", 1] };
const open = (buffer) => {
  if (!(buffer?.byteLength > 20)) throw new NotAMove("There's nothing in that file."); const view = new DataView(buffer); if (view.getUint32(0, true) !== 0x46546c67 || view.getUint32(4, true) !== 2) throw new NotAMove(`That isn't a GLB file. ${PLEASE}`);
  let json = null, bin = null; for (let at = 12; at + 8 <= buffer.byteLength;) { const long = view.getUint32(at, true), kind = view.getUint32(at + 4, true); if (at + 8 + long > buffer.byteLength) break; if (kind === 0x4e4f534a) json ||= new Uint8Array(buffer, at + 8, long); else if (kind === 0x004e4942) bin ||= [at + 8, long]; at += 8 + long; }
  if (!json || !bin) throw new NotAMove("That file is damaged or only half there. Try downloading it again."); const g = JSON.parse(new TextDecoder().decode(json));
  const numbers = (i) => { const a = g.accessors[i], v = g.bufferViews[a.bufferView], n = SIZE[a.type], [bytes, get, most] = KINDS[a.componentType], step = v.byteStride || n * bytes, from = bin[0] + (v.byteOffset || 0) + (a.byteOffset || 0), out = new Float32Array(a.count * n); if (v.buffer || a.sparse || from + (a.count - 1) * step + n * bytes > bin[0] + bin[1]) throw new Error("out of reach"); for (let c = 0; c < a.count; c += 1) for (let j = 0; j < n; j += 1) { const x = view[get](from + c * step + j * bytes, true); out[c * n + j] = a.normalized ? Math.max(x / most, -1) : x; } return out; };
  return { g, numbers };
};

// 4 x 4, column by column, as the file has them.
const times = (a, b) => { const o = new Float64Array(16); for (let c = 0; c < 4; c += 1) for (let r = 0; r < 4; r += 1) for (let k = 0; k < 4; k += 1) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k]; return o; };
const matrix = (t, q, s) => { const [x, y, z, w] = q; return Float64Array.of((1 - 2 * (y * y + z * z)) * s[0], 2 * (x * y + z * w) * s[0], 2 * (x * z - y * w) * s[0], 0, 2 * (x * y - z * w) * s[1], (1 - 2 * (x * x + z * z)) * s[1], 2 * (y * z + x * w) * s[1], 0, 2 * (x * z + y * w) * s[2], 2 * (y * z - x * w) * s[2], (1 - 2 * (x * x + y * y)) * s[2], 0, t[0], t[1], t[2], 1); };
const undone = (m) => { const o = new Float64Array(16), a = (r, c) => m[c * 4 + r], c0 = [a(0, 0), a(1, 0), a(2, 0)], c1 = [a(0, 1), a(1, 1), a(2, 1)], c2 = [a(0, 2), a(1, 2), a(2, 2)], r0 = cross(v3(), c1, c2), r1 = cross(v3(), c2, c0), r2 = cross(v3(), c0, c1), d = dot(c0, r0); if (!(Math.abs(d) > 1e-18)) throw new Error("flat"); [r0, r1, r2].forEach((r, i) => { for (let c = 0; c < 3; c += 1) o[c * 4 + i] = r[c] / d; o[12 + i] = -(r[0] * m[12] + r[1] * m[13] + r[2] * m[14]) / d; }); o[15] = 1; return o; };
const turnOf = (m) => { const x = norm(v3(), m.subarray(0, 3)), y = m.subarray(4, 7), z = norm(v3(), cross(v3(), x, y)), y2 = cross(v3(), z, x), tr = x[0] + y2[1] + z[2], q = q4(); if (tr > 0) { const s = Math.sqrt(tr + 1) * 2; q.set([(y2[2] - z[1]) / s, (z[0] - x[2]) / s, (x[1] - y2[0]) / s, s / 4]); } else if (x[0] > y2[1] && x[0] > z[2]) { const s = Math.sqrt(1 + x[0] - y2[1] - z[2]) * 2; q.set([s / 4, (y2[0] + x[1]) / s, (z[0] + x[2]) / s, (y2[2] - z[1]) / s]); } else if (y2[1] > z[2]) { const s = Math.sqrt(1 + y2[1] - x[0] - z[2]) * 2; q.set([(y2[0] + x[1]) / s, s / 4, (z[1] + y2[2]) / s, (z[0] - x[2]) / s]); } else { const s = Math.sqrt(1 + z[2] - x[0] - y2[1]) * 2; q.set([(z[0] + x[2]) / s, (z[1] + y2[2]) / s, s / 4, (x[1] - y2[0]) / s]); } return qnorm(q, q); };

// A line of the file at a moment: its value `n` numbers long, straight or round between two keys.
const line = (times_, values, n, how) => { const cubic = how === "CUBICSPLINE", wide = cubic ? n * 3 : n, skip = cubic ? n : 0, last = times_.length - 1, a = new Float64Array(n), b = new Float64Array(n); return (t, out) => {
  let i = 0, hi = last; while (i < hi) { const c = (i + hi + 1) >> 1; if (times_[c] <= t) i = c; else hi = c - 1; } const j = Math.min(i + 1, last), h = times_[j] - times_[i], u = h > 0 && how !== "STEP" ? Math.min(1, Math.max(0, (t - times_[i]) / h)) : 0; for (let c = 0; c < n; c += 1) { a[c] = values[i * wide + skip + c]; b[c] = values[j * wide + skip + c]; }
  if (n === 4 && !cubic && a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3] < 0) for (let c = 0; c < 4; c += 1) b[c] = -b[c];
  for (let c = 0; c < n; c += 1) { if (cubic) { const u2 = u * u, u3 = u2 * u; out[c] = a[c] * (2 * u3 - 3 * u2 + 1) + values[i * wide + 2 * n + c] * h * (u3 - 2 * u2 + u) + b[c] * (3 * u2 - 2 * u3) + values[j * wide + c] * h * (u3 - u2); } else out[c] = a[c] + (b[c] - a[c]) * u; } return n === 4 ? qnorm(out, out) : out; }; };

const read = (buffer) => {
  const { g, numbers } = open(buffer), nodes = g.nodes || [], made = g.animations || []; if (!made.length) throw new NotAMove(`There's no move in that file, only a body. ${PLEASE}`);
  const up = new Int32Array(nodes.length).fill(-1); nodes.forEach((n, i) => { for (const c of n.children || []) up[c] = i; });
  // Which of its bones are which: those of the skin that has most of them, or else of all that is in the file.
  const known = (list) => { const got = {}; for (const i of list) { const b = boneOf(nodes[i]?.name); if (b && !(b in got)) got[b] = i; } return got; }, sets = [...(g.skins || []).map((skin) => ({ skin, got: known(skin.joints) })), { skin: null, got: known(nodes.keys()) }], best = sets.find(({ got }) => NEEDED.every((b) => b in got));
  if (!best) throw new NotAMove(`The skeleton in that file isn't one the game can read. ${PLEASE}`); const { skin, got } = best;
  // The chest is where the arms and the neck come together, whatever it is called and however many bones are in the back.
  const above = (i) => { const r = []; for (let n = i, k = 0; n >= 0 && k < 200; n = up[n], k += 1) r.push(n); return r; }, arm = above(got.armL), chest = above(got.head).slice(1).find((i) => arm.includes(i)); if (chest === undefined || chest === got.hips) throw new NotAMove(`The skeleton in that file isn't one the game can read. ${PLEASE}`); got.chest = chest;
  const bones = Object.entries(got), own = nodes.map((n) => { if (!n.matrix) return { t: n.translation || [0, 0, 0], q: n.rotation || [0, 0, 0, 1], s: n.scale || [1, 1, 1] }; const m = Float64Array.from(n.matrix); return { t: m.slice(12, 15), q: turnOf(m), s: [0, 4, 8].map((c) => Math.hypot(m[c], m[c + 1], m[c + 2])) }; });
  const chain = [...new Set(bones.flatMap(([, i]) => above(i).reverse()))].sort((a, b) => above(a).length - above(b).length);
  const everywhere = (of) => { const W = new Map(); for (const i of chain) { const { t, q, s } = of(i), m = matrix(t, q, s); W.set(i, up[i] >= 0 ? times(W.get(up[i]), m) : m); } return W; }, seen = (W) => { const P = {}, Q = {}; for (const [b, i] of bones) { const m = W.get(i); P[b] = v3(m[12], m[13], m[14]); Q[b] = turnOf(m); } return { P, Q }; };
  // How the body was made: from the skin, as the file may have it standing in the middle of something.
  let rest = null; if (skin?.inverseBindMatrices !== undefined) { const all = numbers(skin.inverseBindMatrices); if (bones.every(([, i]) => skin.joints.includes(i))) rest = seen(new Map(bones.map(([, i]) => { const k = skin.joints.indexOf(i); return [i, undone(Float64Array.from(all.subarray(k * 16, k * 16 + 16)))]; }))); } rest ||= seen(everywhere((i) => own[i]));
  // It may lie on its back in there, or face another way: it is stood up, by the nearest quarter turns.
  { const mid = v3(), up_ = v3(), side = v3(), P = rest.P; for (let c = 0; c < 3; c += 1) mid[c] = (P.footL[c] + P.footR[c]) / 2; sub(up_, P.head, mid); sub(side, P.thighL, P.thighR); const near = (v) => { const k = [0, 1, 2].reduce((a, c) => (Math.abs(v[c]) > Math.abs(v[a]) ? c : a), 0), o = v3(); o[k] = Math.sign(v[k]) || 1; return o; }, y = near(up_), x = near(side); if (Math.abs(dot(x, y)) > .5) throw new Error("no way up"); const z = cross(v3(), x, y), q = turnOf(Float64Array.of(...x, 0, ...y, 0, ...z, 0, 0, 0, 0, 1)), back = qback(q4(), q); for (const [b] of bones) { spin(P[b], back, P[b]); qmul(rest.Q[b], back, rest.Q[b]); }
    // (And made in centimetres while it moves in metres, it comes out as big as it moves.)
    const now = seen(everywhere((i) => own[i])).P, k = dist(now.thighL, now.shinL) / dist(P.thighL, P.shinL); if (!(k > 1e-6 && k < 1e6)) throw new Error("no size"); for (const [b] of bones) mul(P[b], P[b], k); }
  const used = new Set(chain), names = new Set(bones.map(([, i]) => i)), moves = []; for (const [k, a] of made.entries()) {
    let seconds = 0, begins = Infinity, turns = 0; const lines = new Map(); for (const c of a.channels || []) { const i = c.target?.node, what = { translation: "t", rotation: "q", scale: "s" }[c.target?.path]; if (!what || !used.has(i)) continue; const s = a.samplers[c.sampler], when = numbers(s.input); if (!when.length) continue; if (what === "q" && names.has(i) && when.length > 1) turns += 1; seconds = Math.max(seconds, when.at(-1)); begins = Math.min(begins, when[0]); if (!lines.has(i)) lines.set(i, {}); lines.get(i)[what] = line(when, numbers(s.output), what === "q" ? 4 : 3, s.interpolation); }
    seconds -= begins; if (turns < 4 || !(seconds >= SHORTEST)) continue; const room = { t: v3(), q: q4(), s: v3() };
    moves.push({ name: String(a.name || "").replace(/^.*\|(?=[^|]*[^|\s])/, "").replace(/[_\s]+/g, " ").trim().slice(0, 60) || `Move ${k + 1}`, seconds, rest, at: (t) => seen(everywhere((i) => { const l = lines.get(i), o = own[i]; return l ? { t: l.t ? l.t(t + begins, room.t) : o.t, q: l.q ? l.q(t + begins, room.q) : o.q, s: l.s ? l.s(t + begins, room.s) : o.s } : o; })) });
  }
  if (!moves.length) throw new NotAMove(`There's no move in that file, only a body. ${PLEASE}`); return moves;
};
export const readMoves = (buffer) => { try { return read(buffer); } catch (e) { if (e instanceof NotAMove) throw e; throw new NotAMove("That file couldn't be read. It may be damaged. Try downloading it again."); } };
