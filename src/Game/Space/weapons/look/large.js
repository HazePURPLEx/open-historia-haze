/*! Open Historia — big pieces for the largest superweapons, on top of the forge © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What the Storm Crown, the Knell, the Maw, the Scythe, the Grasp and the Hush share: limbs and rings clad with armour, light in lines, and the shadow each throws on itself. Their bodies are built in kilometres, y up,
// and made as small as every weapon's own lengths at the end (`made`).
import * as THREE from "three";
import { ADDED, plain } from "../../works/real/kit.js";
import { sameDice } from "../../../../runtime/space/age/galaxyShape.js";
import { armour } from "../../made/ships/armour.js";
import { forge, IS, way } from "../../made/ships/forge.js";

export const TURN = Math.PI * 2, CALM = { panes: 0, vents: 0, machines: 0, layers: 0 };
export const TRENCH = { size: 80, long: 2, gap: 5, high: [3, 30], is: IS.works, bare: 0.08, dim: 0.85, what: { panes: 0.16, vents: 0.12, machines: 0.34, layers: 0.1 } };
export const PALE = { size: 560, is: IS.steel, city: 0, gap: 4, high: [5, 9], what: CALM };
/** The light that comes back from the world each hangs over. */
export const OVER_WORLD = [0.03, 0.04, 0.052];
const { add, less, unit, cross } = way;

/** A line through points, as many spots of it as `many`: smooth (Catmull-Rom). Each point may carry more numbers after its three. */
export const line = (points, many) => Array.from({ length: many + 1 }, (_, n) => { const t = (n / many) * (points.length - 1), k = Math.min(points.length - 2, Math.floor(t)), u = t - k, p = [points[Math.max(0, k - 1)], points[k], points[k + 1], points[Math.min(points.length - 1, k + 2)]]; return points[0].map((_v, m) => { const [a, b, c, d] = p.map((one) => one[m]); return 0.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u ** 3); }); });
/** Cross-sections along a line. `rows`: [x, y, z, half as wide, half as high]; `side`: which way its width lies; `cut`: corners, as shares of the two. Gives { rings, ways }. */
export const sections = (rows, side, cut) => { const ways = []; const rings = rows.map((row, n) => { const a = rows[Math.max(0, n - 1)], b = rows[Math.min(rows.length - 1, n + 1)], T = unit(less(b, a)), S = unit(add(side, T, -(side[0] * T[0] + side[1] * T[1] + side[2] * T[2]))), N = cross(S, T); ways.push({ p: row.slice(0, 3), T, S, N, w: row[3], h: row[4] }); return cut.map(([x, y]) => add(add(row, S, x * row[3]), N, y * row[4]).slice(0, 3)); }); return { rings, ways }; };
// A limb's cross-section: a keel, two flanks each with a trench along it, a flat back. (x: across, y: to its outer side.)
export const LIMB = [[-0.42, -1], [0.42, -1], [1, -0.42], [0.74, -0.32], [0.74, 0.2], [1, 0.3], [0.8, 0.72], [0.34, 1], [-0.34, 1], [-0.8, 0.72], [-1, 0.3], [-0.74, 0.2], [-0.74, -0.32], [-1, -0.42]];
export const limbSides = ({ keel = { size: 200, what: { panes: 0.3 } }, low = { size: 260, is: IS.blue, what: { panes: 0.36 } }, trench = TRENCH, high = { size: 300, what: { panes: 0.26 } }, slope = { size: 260, is: IS.blue, what: { panes: 0.2 } }, back = PALE } = {}) => [keel, low, trench, trench, trench, high, slope, back, slope, high, trench, trench, trench, low];
/** Clad right round a middle line (y, at x and z 0): `profile` of [how far out, how high], `sides` how each stretch of it is clad (null: not at all). */
export const round = (F, profile, sides, many, { grow = null } = {}) => { const ring = (a) => profile.map(([r, y]) => { const k = grow ? grow(a) : 1; return [Math.cos(a) * r * k, y, Math.sin(a) * r * k]; }), mid = profile.reduce((sum, [r, y]) => [sum[0] + r / profile.length, sum[1] + y / profile.length], [0, 0]); let last = ring(0); for (let n = 1; n <= many; n += 1) { const next = ring((TURN * n) / many), a = (TURN * (n - 0.5)) / many; for (let k = 0; k < profile.length; k += 1) { const m = (k + 1) % profile.length, own = sides[k]; if (own) F.clad(last[k], next[k], next[m], last[m], { away: [Math.cos(a) * mid[0], mid[1], Math.sin(a) * mid[0]], ...own }); } last = next; } };
export const ringCut = (many, squash = 1) => Array.from({ length: many }, (_, n) => { const a = ((n + 0.5) / many) * TURN; return [Math.cos(a), Math.sin(a) * squash]; });

const joined = (list) => { const g = new THREE.BufferGeometry(), sum = list.reduce((all, one) => all + one.attributes.position.count, 0), index = new Uint32Array(list.reduce((all, one) => all + one.index.count, 0)); for (const [name, Kind, size, normal] of [["position", Float32Array, 3], ["normal", Int8Array, 3, true], ["spot", Float32Array, 4]]) { const out = new Kind(sum * size); let from = 0; for (const one of list) { out.set(one.attributes[name].array, from); from += one.attributes[name].array.length; } g.setAttribute(name, new THREE.BufferAttribute(out, size, normal)); } let at = 0, base = 0; for (const one of list) { index.set(one.index.array.map((v) => v + base), at); at += one.index.count; base += one.attributes.position.count; } g.setIndex(new THREE.BufferAttribute(index, 1)); return g; };
/** A forge for a body of kilometres. `metre`: how long one of its metres is, in km; `coarse`: how much larger its plates are than the things that stand on it, near by and on the map; `seed`; `long`: how many km one of the weapon's own lengths is; `middle`: what lies at 0 then. Each shape is built once. */
export const built = ({ metre, coarse: [near, far], seed, long, middle = [0, 0, 0] }, build) => {
  const made = new Map();
  return (fine) => {
    if (made.has(fine)) return made.get(fine); const dice = sameDice(seed), list = [];
    const start = () => { const things = forge({ metre, dice, fine, closed: true }), plates = forge({ metre: metre * (fine ? near : far), dice, fine, closed: true }), F = { ...things, clad: plates.clad, loft: plates.loft }; F.done = (from = middle) => { const g = joined([things.done(), plates.done()]), at = g.attributes.position.array; for (let n = 0; n < at.length; n += 1) at[n] = (at[n] - from[n % 3]) / long; list.push(g); return g; }; return F; };
    const shape = build(start, dice, fine); made.set(fine, shape); return shape;
  };
};

// Its fire orange, not blue.
const WARM = "{ float what_ = floor(spot_.z + .001); if (what_ == 3. || what_ == 5. || what_ == 9. || what_ >= 12.) own = own.bgr * vec3(1.15, .8, .5); }";

/** The metal of such a body, with its own shadow on it. `charge`: { value }; `bend`: as its shadow's. */
export const metal = (all, shadow, { pale = 1, warm = false, more = "", head = "", charge, bend = "", uniforms = {} }) => {
  const m = armour(all, { pale, shadow, head: `uniform float charge; ${head}`, more: `${warm ? WARM : ""} ${more}`, uniforms: { charge, ...uniforms } });
  if (bend) m.vertexShader = m.vertexShader.replace("varying vec3 o, p, n, m, heart;", `varying vec3 o, p, n, m, heart; uniform float seconds; ${bend}`).replace("vec4 at = vec4(position, 1.);", "vec4 at = vec4(bent(position), 1.);"); return m;
};
export { shadowed } from "../../made/ships/ownShade.js";

// --- Light in lines ------------------------------------------------------------------------------------------------------------------------------------------
/** Each line always turned to him, and never brighter where two of them meet: `rows` of { a, b, wide, much, tint, when }. `when`: which stroke it belongs to; those with one come and go by themselves, one after another, `strikes` of them in all. */
export const threads = (all, rows, { heart = 60, strikes = 0, on = { value: 1 } } = {}) => {
  const g = new THREE.InstancedBufferGeometry(), flat = new THREE.PlaneGeometry(2, 1); flat.translate(0, 0.5, 0); g.index = flat.index; g.setAttribute("position", flat.attributes.position); const put = (name, n, of) => g.setAttribute(name, new THREE.InstancedBufferAttribute(Float32Array.from(rows.flatMap(of)), n)); put("a", 4, (one) => [...one.a, one.wide]); put("b", 4, (one) => [...one.b, one.when ?? -1]); put("hue", 4, (one) => [...(one.tint || [0.45, 0.7, 1]), one.much]); g.instanceCount = rows.length;
  return plain(g, new THREE.ShaderMaterial({ ...ADDED, blendEquation: THREE.MaxEquation, side: THREE.DoubleSide, uniforms: { ...all, on }, vertexShader: `attribute vec4 a, b, hue; uniform vec3 eye; uniform float much, seconds, on; varying vec3 q; varying vec4 c; void main() { c = hue; c.a *= much * on; ${strikes ? `if (b.w >= 0.) { float t = fract(seconds * .21 + b.w / ${strikes.toFixed(1)}); c.a *= smoothstep(0., .015, t) * exp(-t * 9.) * 1.5; }` : ""} vec3 A = (modelMatrix * vec4(a.xyz, 1.)).xyz, B = (modelMatrix * vec4(b.xyz, 1.)).xyz, T = normalize(B - A), at = mix(A, B, position.y), S = normalize(cross(T, eye - at)); float w = a.w * length(modelMatrix[0].xyz), l = length(B - A), e = (position.y * 2. - 1.) * w; at += T * e + S * position.x * w; q = vec3(position.x, position.y * (l + 2. * w) / w - 1., l / w); gl_Position = projectionMatrix * viewMatrix * vec4(at, 1.); }`,
    fragmentShader: `varying vec3 q; varying vec4 c; void main() { float y = q.y < 0. ? q.y : max(0., q.y - q.z), d = length(vec2(q.x, y)); if (d > 1. || c.a < .004) discard; vec3 l = vec3(1.) * exp(-d * d * ${(heart * 8).toFixed(1)}) * 1.6 + c.rgb * (exp(-d * d * ${heart.toFixed(1)}) * .9 + exp(-d * 6.) * .5) * smoothstep(1., .4, d); gl_FragColor = vec4(1. - exp(-l * c.a * 1.6), 0.); }` }));
};
/** A stroke of lightning from a to b: rows for `threads`, with side strokes that die out. */
export const bolt = (dice, a, b, { wide = 3, much = 1, rough = 0.16, tint = [0.42, 0.66, 1], deep = 6, arms = 0.09, when } = {}) => {
  const rows = [], go = (from, to, level, w, m, arm) => { let pts = [from, to], k = way.size(less(to, from)) * rough; for (let n = 0; n < level; n += 1) { const next = [pts[0]]; for (let i = 1; i < pts.length; i += 1) { const mid = way.mix(pts[i - 1], pts[i], 0.35 + 0.3 * dice()); next.push(mid.map((v) => v + (dice() - 0.5) * k), pts[i]); } pts = next; k *= 0.56; } const long = way.size(less(to, from)); for (let i = 1; i < pts.length; i += 1) { const fade = arm ? 1 - (i / pts.length) * 0.85 : 1; rows.push({ a: pts[i - 1], b: pts[i], wide: w * fade, much: m * fade, tint, when }); if (level > 3 && dice() < arms * (arm ? 0.6 : 1)) { const end = add(add(pts[i], unit(less(to, from)), long * (0.1 + 0.22 * dice())), [dice() - 0.5, dice() * 0.4 - 0.2, dice() - 0.5], long * 0.34); go(pts[i], end, level - 2, w * 0.55, m * 0.5, true); } } }; go(a, b, deep, wide, much, false); return rows;
};
