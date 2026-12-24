// The muscles under the skin, for the X-ray (inside.js): the big ones that show, from BodyParts3D (CREDITS.md). Brought in only when they are first asked for.
// They are laid on this person's own bones, drawn up or pushed down to lie just under their own skin, and then bend exactly as that skin does.
import { BufferAttribute, BufferGeometry, Vector3 } from "three";
import { openPack } from "./data.js";

export const MUSCLES = {
  forehead: { name: "Forehead muscle", says: "It lifts the eyebrows. Every line on a forehead lies across it." },
  scalp: { name: "Scalp sheet", says: "A flat tendon over the top of the head, between the muscles in front and behind." },
  nape_scalp: { name: "Back of the scalp", says: "It draws the scalp back." },
  temple: { name: "Temple muscle", says: "Put a finger on your temple and bite: this is what moves." },
  eyelids: { name: "Eyelid muscle", says: "It goes right round the eye and shuts it, about fifteen times a minute." },
  nose: { name: "Nose muscles", says: "They wrinkle the nose and widen the nostrils." },
  nose_tip: { name: "Nose cartilage", says: "The end of the nose has no bone in it at all." },
  smile: { name: "Smiling muscles", says: "They run from the cheekbone to the corner of the mouth and lift it." },
  cheek: { name: "Cheek muscle", says: "It keeps food between the teeth, and blows trumpets." },
  lips: { name: "Lip muscle", says: "It goes right round the mouth: for speaking, whistling and kissing." },
  chin: { name: "Chin muscles", says: "They pull the lower lip down and push it out." },
  chewing: { name: "Chewing muscle", says: "For its size, the strongest muscle of the body." },
  sternomastoid: { name: "Neck strap", says: "From behind the ear to the breastbone. It turns the head to the other side." },
  throat: { name: "Throat muscles", says: "Thin straps that move the voice box each time you swallow." },
  neck_deep: { name: "Deep neck muscles", says: "They hold up a head that weighs about five kilograms." },
  trapezius: { name: "Trapezius", says: "From the skull to the middle of the back. It shrugs the shoulders." },
  deltoid: { name: "Deltoid", says: "The round of the shoulder. It lifts the arm out to the side." },
  blade: { name: "Shoulder blade muscles", says: "They hold the arm in its socket and turn it." },
  pectoral: { name: "Chest muscle", says: "It draws the arm across the chest, as in a hug." },
  serratus: { name: "Saw muscle", says: "Its edge along the ribs is toothed like a saw. It pushes the arm forward." },
  latissimus: { name: "Latissimus", says: "The widest muscle of the back. It pulls you up when you climb." },
  erector: { name: "Back straighteners", says: "Two long columns beside the spine that keep you upright." },
  abs: { name: "Belly muscle", says: "One long strap on each side, crossed by tendons. Everyone has them; not everyone sees them." },
  oblique: { name: "Side muscle", says: "It turns and bends the waist." },
  groin_band: { name: "Hip band", says: "A tight cord from the hip bone to the front of the pelvis." },
  biceps: { name: "Biceps", says: "It bends the elbow, and turns the palm up." },
  brachialis: { name: "Brachialis", says: "Under the biceps, and the stronger of the two at bending the elbow." },
  triceps: { name: "Triceps", says: "It straightens the elbow, and makes up most of the upper arm." },
  brachioradialis: { name: "Outer forearm", says: "It lifts a glass." },
  fore_front: { name: "Finger benders", says: "The muscles that close the hand are up here. Only their tendons reach the fingers." },
  fore_back: { name: "Finger straighteners", says: "Their tendons are the cords you see on the back of the hand." },
  thumb_pad: { name: "Hand muscles", says: "Small ones for fine work: the pad of the thumb is the largest." },
  wrist_band: { name: "Wrist band", says: "It holds nine tendons down in the wrist." },
  bottom: { name: "Gluteus maximus", says: "The largest muscle of the body. It stands you up and takes you upstairs." },
  hip_side: { name: "Side of the hip", says: "It keeps the hips level with every step." },
  hip_front: { name: "Front of the hip", says: "It lifts the knee." },
  thigh_band: { name: "Thigh band", says: "A strong strap from the hip to below the knee." },
  rectus_femoris: { name: "Front of the thigh", says: "It straightens the knee and lifts the leg." },
  vastus: { name: "Thigh muscles", says: "One on each side of the thigh. With the front one they kick a ball." },
  sartorius: { name: "Tailor's muscle", says: "The longest muscle there is. It crosses the legs as tailors used to sit." },
  adductors: { name: "Inner thigh", says: "They draw the legs together." },
  hamstrings: { name: "Hamstrings", says: "They bend the knee. Their tendons are the cords behind it." },
  calf: { name: "Calf muscles", says: "They lift you onto your toes." },
  achilles: { name: "Achilles tendon", says: "The thickest tendon of the body. It can carry over ten times your weight when you run." },
  shin: { name: "Shin muscles", says: "They lift the foot, so that you don't trip." },
  calf_side: { name: "Side of the calf", says: "It keeps the ankle from rolling over." },
  foot_small: { name: "Foot muscles", says: "They hold up the arch of the foot." },
};

let pack = null;
export const loadMuscles = (base, onBytes) => pack ??= openPack(base.replace(/\/?$/, "/") + "muscles.bin", onBytes).catch((e) => { pack = null; throw e; });

const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), soft = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const CELL = .02, FULL = 9, SPAN = 128, cellOf = (x, y, z) => (Math.floor(x / CELL) + 8) + SPAN * (Math.floor(y / CELL) + 8 + SPAN * (Math.floor(z / CELL) + 32));

/** Their own skin (and what is worn last of all, where the skin stops), the left half of it, in a grid to look things up in. */
const skinOf = (person) => {
  const P = [], N = [], SI = [], SW = [], cells = new Map(), names = person.skeleton.bones.map((b) => b.name), add = (m) => {
    if (!m?.geometry) return; const g = m.geometry.attributes, p = g.position, n = g.normal, si = g.skinIndex, sw = g.skinWeight, to = m.skeleton === person.skeleton ? null : m.skeleton.bones.map((b) => names.indexOf(b.name));
    const hem = m === person.worn?.under?.mesh, hip = person.rest["upperleg01.L"].head;   // (a hem's own edge faces along the skin, not away from it)
    for (let i = 0; i < p.count; i++) { const x = p.getX(i); if (x < -.05) continue; const y = p.getY(i), z = p.getZ(i); if (hem) { const a = y < hip[1] ? x - hip[0] : x, b = z - hip[2]; if (a * n.getX(i) + b * n.getZ(i) < .55 * Math.hypot(a, b)) continue; } const cell = cellOf(x, y, z), l = cells.get(cell); if (l && l.length >= FULL) continue; const k = P.length / 3; P.push(x, y, z); N.push(n.getX(i), n.getY(i), n.getZ(i)); for (let c = 0; c < 4; c++) { const b = si.getComponent(i, c); SI.push(to ? to[b] : b); SW.push(sw.getComponent(i, c)); } if (l) l.push(k); else cells.set(cell, [k]); }
  };
  add(person.body); add(person.head); add(person.worn?.under?.mesh); return { P, N, SI, SW, cells, names };
};

/** Everything of the muscles as they are on this person at rest: arrays for both sides, bound to the person's own skeleton. */
export const fitMuscles = (data, F, person, airOf) => {
  const { pos, nor, strand, goes, much, open, tendon, tri, meta } = data, n = open.length, S = skinOf(person), her = person.who === "her", v = new Vector3(), w = new Vector3(), P = new Float32Array(n * 3), N = new Float32Array(n * 3), A = new Float32Array(n * 3), J = new Float32Array(n), ways = meta.maps.map((k) => F.out[k === "trunk" ? "windpipe" : k === "hand.L" ? "carpals.L" : k === "patella.L" ? "patella.L" : /^finger\d\.L$/.test(k) ? k.replace(".", "-1.") : k].to), trunk = meta.maps.indexOf("trunk"), jaw = meta.maps.indexOf("jaw");
  for (let i = 0; i < n; i++) { // on the bones
    const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2], nx = nor[i * 3] / 127 * .003, ny = nor[i * 3 + 1] / 127 * .003, nz = nor[i * 3 + 2] / 127 * .003; let a = 0, b = 0, c = 0, d = 0, e = 0, f = 0;
    for (let h = 0; h < 3; h++) { const m = much[i * 3 + h] / 255; if (!m) continue; const k = goes[i * 3 + h], to = ways[k]; to(x, y, z, v); to(x + nx, y + ny, z + nz, w); a += v.x * m; b += v.y * m; c += v.z * m; d += w.x * m; e += w.y * m; f += w.z * m; if (k === trunk) { airOf("rib", x, y, z, F.k, A, i * 3); A[i * 3] *= m; A[i * 3 + 1] *= m; A[i * 3 + 2] *= m; } if (k === jaw) J[i] = m; }
    P[i * 3] = Math.max(0, a); P[i * 3 + 1] = b; P[i * 3 + 2] = c; const l = 1 / (Math.hypot(d - a, e - b, f - c) || 1); N[i * 3] = (d - a) * l; N[i * 3 + 1] = (e - b) * l; N[i * 3 + 2] = (f - c) * l;
  }
  // under the skin: how deep each point lies, and how deep the outermost one near it
  const known = new Map(), look = (x, y, z) => { // the points of the skin about a place; the same for all in one cell
    const cx = Math.floor(x / CELL), cy = Math.floor(y / CELL), cz = Math.floor(z / CELL), at = (cx + 8) + SPAN * (cy + 8 + SPAN * (cz + 32)); let out = known.get(at); if (out) return out; out = [];
    for (let r = 1; r <= 5; r++) { for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) for (let c = -r; c <= r; c++) { if (r > 1 && Math.max(Math.abs(a), Math.abs(b), Math.abs(c)) < r) continue; const l = S.cells.get(at + a + SPAN * (b + SPAN * c)); if (l) for (const k of l) out.push(k); } if (out.length > 5) break; }
    known.set(at, out = Int32Array.from(out)); return out;
  };
  const s = S.P.length / 3, least = new Float32Array(s).fill(9), D = new Float32Array(n), M = new Float32Array(n * 3), one = new Int32Array(n), SI = new Uint16Array(n * 4), SW = new Float32Array(n * 4), sum = new Float32Array(S.names.length), used = [];
  for (let i = 0; i < n; i++) {
    const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2]; const near = look(x, y, z); let best = 9, at = 0; for (const k of near) { const d = (S.P[k * 3] - x) ** 2 + (S.P[k * 3 + 1] - y) ** 2 + (S.P[k * 3 + 2] - z) ** 2; if (d < best) { best = d; at = k; } }
    const wide = 1 / (2 * (.007 + .35 * Math.sqrt(best)) ** 2); let px = 0, py = 0, pz = 0, mx = 0, my = 0, mz = 0, t = 0; used.length = 0;
    for (const k of near) { const d = (S.P[k * 3] - x) ** 2 + (S.P[k * 3 + 1] - y) ** 2 + (S.P[k * 3 + 2] - z) ** 2, g = Math.exp((best - d) * wide); if (g < .02) continue; px += S.P[k * 3] * g; py += S.P[k * 3 + 1] * g; pz += S.P[k * 3 + 2] * g; mx += S.N[k * 3] * g; my += S.N[k * 3 + 1] * g; mz += S.N[k * 3 + 2] * g; t += g; for (let c = 0; c < 4; c++) { const e = S.SW[k * 4 + c] * g; if (!e) continue; const b = S.SI[k * 4 + c]; if (!sum[b]) used.push(b); sum[b] += e; } }
    const l = 1 / (Math.hypot(mx, my, mz) || 1); mx *= l; my *= l; mz *= l; M[i * 3] = mx; M[i * 3 + 1] = my; M[i * 3 + 2] = mz; one[i] = at; D[i] = (px / t - x) * mx + (py / t - y) * my + (pz / t - z) * mz; if (D[i] < least[at]) least[at] = D[i];
    used.sort((a, b) => sum[b] - sum[a]); let all = 0; for (let c = 0; c < Math.min(4, used.length); c++) all += sum[used[c]]; for (let c = 0; c < Math.min(4, used.length); c++) { SI[i * 4 + c] = used[c]; SW[i * 4 + c] = sum[used[c]] / all; } for (const b of used) sum[b] = 0;
  }
  const low = new Float32Array(s).fill(9); for (let k = 0; k < s; k++) { const near = look(S.P[k * 3], S.P[k * 3 + 1], S.P[k * 3 + 2]); let m = 9; for (const j of near) if (least[j] < m && (S.P[k * 3] - S.P[j * 3]) ** 2 + (S.P[k * 3 + 1] - S.P[j * 3 + 1]) ** 2 + (S.P[k * 3 + 2] - S.P[j * 3 + 2]) ** 2 < .016 ** 2 && S.N[k * 3] * S.N[j * 3] + S.N[k * 3 + 1] * S.N[j * 3 + 1] + S.N[k * 3 + 2] * S.N[j * 3 + 2] > .2) m = least[j]; low[k] = m; }
  const shape = person.shape || {}, heavy = clamp(shape.weight || 0, -1, 1), strong = clamp(shape.muscle || 0, -1, 1), face = (y) => soft(1.42 * F.k, 1.47 * F.k, y), rest = person.rest, chestY = rest["spine01"].head[1];
  for (let i = 0; i < n; i++) {
    const k0 = one[i], near = look(S.P[k0 * 3], S.P[k0 * 3 + 1], S.P[k0 * 3 + 2]); let e = 0, t = 0; const x = P[i * 3] + M[i * 3] * D[i], y = P[i * 3 + 1] + M[i * 3 + 1] * D[i], z = P[i * 3 + 2] + M[i * 3 + 2] * D[i]; for (const k of near) { if (low[k] > 8) continue; const d = (S.P[k * 3] - x) ** 2 + (S.P[k * 3 + 1] - y) ** 2 + (S.P[k * 3 + 2] - z) ** 2, g = Math.exp(-d / (2 * .013 ** 2)); e += low[k] * g; t += g; }
    const E = t > 1e-6 ? e / t : D[i], f = face(P[i * 3 + 1]), bust = her ? soft(.16, .05, Math.abs(y - chestY)) * soft(.02, .07, z) * (1 - f) : 0, fat = (.0035 + (her ? .0025 : 0) + Math.max(0, heavy) * .007 - Math.max(0, strong) * .0012) * (1 - f) + .0022 * f, belly = soft(.02, .06, z) * soft(chestY - .02, chestY - .14, y) * soft(rest["upperleg01.L"].head[1] - .06, rest["upperleg01.L"].head[1] + .02, y), most = ((her ? .016 : .026) + (Math.max(0, heavy) + Math.max(0, shape.stomach || 0)) * .045 * belly) * (1 - f) * (1 - bust * .8) + .004 * f + Math.max(0, strong) * .008;
    const by = clamp(E - fat, -.045, most), deep = Math.max(.03, 1.3 * Math.abs(by)), go = by * Math.exp(-Math.max(0, D[i] - E) / deep); P[i * 3] = Math.max(0, P[i * 3] + M[i * 3] * go * soft(0, .03, P[i * 3])); P[i * 3 + 1] += M[i * 3 + 1] * go; P[i * 3 + 2] += M[i * 3 + 2] * go; D[i] -= go;
  }
  // how deep the outermost muscle lies under each point of the skin, for the flesh behind it all; -1 where there is none
  least.fill(9); for (let i = 0; i < n; i++) if (D[i] < least[one[i]]) least[one[i]] = D[i]; const q = person.body.geometry.attributes.position, under_ = new Float32Array(q.count); for (let i = 0; i < q.count; i++) { const x = Math.abs(q.getX(i)), y = q.getY(i), z = q.getZ(i); const near = look(x, y, z); let e = 0, t = 0; for (const j of near) { if (least[j] > 8) continue; const g = Math.exp(-((S.P[j * 3] - x) ** 2 + (S.P[j * 3 + 1] - y) ** 2 + (S.P[j * 3 + 2] - z) ** 2) / (2 * .014 ** 2)); e += least[j] * g; t += g; } under_[i] = t > .15 ? Math.max(0, e / t) + .012 : -1; }
  return { under_, n, P, N, A, J, SI, SW, tri, strand, open, tendon, parts: meta.parts, names: S.names, swap: S.names.map((m) => { const o = S.names.indexOf(m.replace(/\.(L|R)$/, (q) => (q === ".L" ? ".R" : ".L"))); return o < 0 ? S.names.indexOf(m) : o; }) };
};

/** Its geometry, both sides: all of it but what is gone, cut clean, or only what is in a part (`part`: { has, size, move, index }). `line` is how far inside
 *  the cut through a neck a point is, if there is one. */
export const muscleGeometry = (fit, there, part = null, line = null) => {
  const { n, P, N, A, J, SI, SW, tri, strand, open, tendon, parts, names, swap } = fit, keep = [], to = new Map(), ix = [], keys = [], ok = [names.map((b) => (there(b) ? 1 : 0)), swap.map((b) => (there(names[b]) ? 1 : 0))], whole = !line && ok[0].every(Boolean), v = new Vector3();
  const is = (i, q) => { let s = -.5; for (let c = 0; c < 4; c++) s += ok[q][SI[i * 4 + c]] * SW[i * 4 + c]; return line ? Math.min(s, line(v.set(P[i * 3] * (q ? -1 : 1), P[i * 3 + 1], P[i * 3 + 2])) * 30) : s; }, on = [0, 1].map((q) => { const a = new Float32Array(n).fill(1); if (!whole) for (let i = 0; i < n; i++) a[i] = is(i, q); return a; });
  const point = (a, b, t, q) => { const k = q * 4e9 + a * 65536 + b; let e = to.get(k); if (e === undefined) { to.set(k, e = keep.length); keep.push([a, b, t, q]); } return e; }, cut = (a, b, q) => (a > b ? cut(b, a, q) : point(a, b, on[q][a] / (on[q][a] - on[q][b]), q));
  for (const [key, , , from, count] of parts) for (let q = 0; q < 2; q++) { let first = true; for (let t = from * 3; t < (from + count) * 3; t += 3) {
    const f = [tri[t], tri[q ? t + 2 : t + 1], tri[q ? t + 1 : t + 2]], w = f.map((i) => on[q][i] > 0), c = w[0] + w[1] + w[2]; if (!c) continue; if (first) { keys.push([ix.length / 3, key]); first = false; } const own = (i) => point(i, i, 0, q);
    if (c === 3) { ix.push(own(f[0]), own(f[1]), own(f[2])); continue; } const at = c === 1 ? w.indexOf(true) : w.indexOf(false), x = f[at], y = f[(at + 1) % 3], z = f[(at + 2) % 3]; if (c === 1) ix.push(own(x), cut(x, y, q), cut(x, z, q)); else { const g = cut(x, y, q), h = cut(x, z, q); ix.push(g, own(y), own(z), g, own(z), h); }
  } }
  const m = keep.length, p = new Float32Array(m * 3), no = new Float32Array(m * 3), a = new Float32Array(m * 3), s = new Float32Array(m * 3), looks = new Uint8Array(m * 4), si = new Uint16Array(m * 4), sw = new Float32Array(m * 4);
  keep.forEach(([i, j, t, q], o) => {
    const x = q ? -1 : 1, near = t > .5 ? j : i, get = (L, k, c) => L[i * k + c] * (1 - t) + L[j * k + c] * t; for (let c = 0; c < 3; c++) { const g = c ? 1 : x; p[o * 3 + c] = get(P, 3, c) * g; no[o * 3 + c] = get(N, 3, c) * g; a[o * 3 + c] = part ? 0 : get(A, 3, c) * g; s[o * 3 + c] = get(strand, 3, c); if (part) p[o * 3 + c] = p[o * 3 + c] * part.size + part.move.getComponent(c); }
    looks[o * 4] = get(open, 1, 0); looks[o * 4 + 1] = get(tendon, 1, 0); looks[o * 4 + 2] = get(J, 1, 0) * 255; let left = 0; for (let c = 0; c < 4; c++) { const b = q ? swap[SI[near * 4 + c]] : SI[near * 4 + c], k = part ? part.index[names[b]] : b; if (k === undefined) continue; si[o * 4 + c] = k; left += sw[o * 4 + c] = SW[near * 4 + c]; } for (let c = 0; c < 4; c++) sw[o * 4 + c] /= left || 1;
  });
  const g = new BufferGeometry(), put = (k, arr, w, norm) => g.setAttribute(k, new BufferAttribute(arr, w, norm)); put("position", p, 3); put("normal", no, 3); put("air", a, 3); put("strand", s, 3); put("looks", looks, 4, true); put("skinIndex", si, 4); put("skinWeight", sw, 4); g.setIndex(new BufferAttribute(m < 65536 ? Uint16Array.from(ix) : Uint32Array.from(ix), 1)); g.userData = { keys }; return g;
};

/** Deep flesh, well inside the skin of the trunk, the upper arms and the thighs, so that nobody sees through a gap between two muscles. */
export const CORE = { vertex: /* glsl */`
#include <common>
#include <skinning_pars_vertex>
attribute float lies;
void main() {
  #include <skinbase_vertex>
  vec3 objectNormal = normal;
  #include <skinnormal_vertex>
  vec3 transformed = position - normalize(normal) * lies;
  #include <skinning_vertex>
  vec4 at = modelViewMatrix * vec4(transformed, 1.), far; gl_Position = projectionMatrix * at; far = projectionMatrix * vec4(at.xyz * (1. + .030 / length(at.xyz)), 1.); gl_Position.z = far.z / far.w * gl_Position.w;
}`, fragment: /* glsl */`
uniform float show, amount; void main() { gl_FragColor = vec4(.050, .009, .007, show * amount); 
  #include <colorspace_fragment>
}`, bone: /^(root|pelvis|spine|breast|clavicle|shoulder|upperarm|upperleg|hip|glut|lap)/ };

export const MUSCLEV = /* glsl */`
#include <common>
#include <skinning_pars_vertex>
attribute vec3 air, strand; attribute vec4 looks; uniform float breath, gape; uniform vec3 hinge; varying vec3 vN, vV, vS; varying vec4 vL;
void main() {
  #include <skinbase_vertex>
  vec3 objectNormal = normal;
  #include <skinnormal_vertex>
  vec3 transformed = position + air * breath; float g = gape * looks.z; vec2 r = transformed.yz - hinge.yz; transformed.yz = hinge.yz + vec2(r.x * cos(g) - r.y * sin(g), r.x * sin(g) + r.y * cos(g));
  #include <skinning_vertex>
  vec4 at = modelViewMatrix * vec4(transformed, 1.); vV = -at.xyz; vN = normalMatrix * objectNormal; vS = strand; vL = looks; gl_Position = projectionMatrix * at;
}`;
export const MUSCLEF = /* glsl */`
#include <common>
uniform float show, amount; varying vec3 vN, vV, vS; varying vec4 vL;
float h3(vec3 p) { p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
float n3(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(mix(h3(i), h3(i + vec3(1, 0, 0)), f.x), mix(h3(i + vec3(0, 1, 0)), h3(i + vec3(1, 1, 0)), f.x), f.y), mix(mix(h3(i + vec3(0, 0, 1)), h3(i + vec3(1, 0, 1)), f.x), mix(h3(i + vec3(0, 1, 1)), h3(i + vec3(1)), f.x), f.y), f.z); }
void main() {
  vec3 n = normalize(vN), v = normalize(vV); if (!gl_FrontFacing) n = -n; float o = vL.x, t = vL.y;
  float px = length(fwidth(vS.xy)), fine = 1. - smoothstep(.0005, .0014, px), mid = 1. - smoothstep(.0014, .0045, px);
  float a = n3(vec3(vS.xy * 820., vS.z * 9.)), b = n3(vec3(vS.xy * 300. + 9., vS.z * 3.5)), c = n3(vec3(vS.xy * 95. + 31., vS.z * 2.)), h = (a - .5) * .5 * fine + (b - .5) * .8 * mid + (c - .5) * .35;
  vec3 px3 = dFdx(-vV), py3 = dFdy(-vV); float hx = dFdx(h), hy = dFdy(h); vec3 r1 = cross(py3, n), r2 = cross(n, px3); float det = dot(px3, r1); n = normalize(abs(det) * n - .0011 * mix(1., .45, t) * sign(det) * (hx * r1 + hy * r2));
  t = smoothstep(.12, .88, t + h * .34); vec3 red = mix(vec3(.105, .014, .011), vec3(.385, .070, .046), clamp(.52 + h * .95, 0., 1.)), pale = mix(vec3(.46, .36, .24), vec3(.80, .71, .56), clamp(.58 + h * .8, 0., 1.)), base = mix(red, pale, t);
  float f = 1. - abs(dot(normalize(vN), v)), key = max(0., dot(n, normalize(vec3(-.45, .62, .64)))), low = max(0., dot(n, normalize(vec3(.75, -.1, .35)))), sky = .5 + .5 * n.y;
  key = smoothstep(-.05, 1.05, key * .92 + .08 * n.z); vec3 lit = base * (vec3(1.06, 1., .93) * (.12 + 1.10 * key) * mix(.10, 1., o) + vec3(.62, .78, 1.) * (.18 * low + .16 * sky) * o * o) + base * base * .25 * (1. - o);
  vec3 half_ = normalize(normalize(vec3(-.45, .62, .64)) + v); lit += (.10 * pow(max(0., dot(n, half_)), 26.) + .035 * pow(max(0., dot(n, half_)), 7.)) * o * mix(vec3(1., .86, .80), vec3(1.), t);
  lit += mix(base * 1.3, vec3(.60, .74, .90), .35) * pow(f, 3.) * .28 * (.3 + .7 * o); gl_FragColor = vec4(lit, show * amount);
  #include <colorspace_fragment>
}`;
