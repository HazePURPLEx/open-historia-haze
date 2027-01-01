// EXTRAS: horns, ears, tails, wings and anything he draws himself, worn by either of them, so that he can make whoever or whatever he likes.
// Each is a small record kept with the person (look.extras); this makes it, puts it on, and lets what is soft swing.
//
//   const extras = createExtras(person); extras.set(list) ; extras.update(dt) -> true while something still swings ; extras.dispose()
//   record: { id, kind, place, both, size, long, wide, curve, lean, turn, up, round, colour, inner, shine, shape }
//     to: where he put it, in place of `place` (soundTo; on another part: on-part.js).
//     kind: of KINDS. place: of SPOTS. both: one on each side. `pair`: he chose so himself, which goes at any place. size .1..10 (all of it), long / wide .1..10, curve -1..1, lean and turn in degrees,
//     up / round: moved along the place, -1..1. colour: "skin", "hair" or "#rrggbb"; inner: the inside of an ear, the skin of a wing.
//     shape: for `drawn`, [[x, y] …], -1..1 each way, as he drew it.
//     path, thick, taper, tip: for `free`, a part drawn on the body by hand (the Shape tool): [[x, y, z] ...] in metres from where it stands, in the space of the
//     bone it stands on, drawn as it is on her left (on the right it is turned over); how thick, -1 (wider) .. 1 (thinner) to its end, "round" or "point".
//   mend(record) makes a sound one of anything, or null. It never throws. (No three.js in the lists, so the page can show them at once.)
import { keptOf } from "../../../runtime/rules/numbers.js";
import * as THREE from "three"; import { endFor, endSkin, keptOn, leftOn, restingOn, seatOn, skinBy, soundOn } from "./on-part.js"; import { bent, partMaterial, raise, skinNear, sunk, surface, PER } from "./real.js";

// `real`: cut off a finished model and fetched when somebody wears it (real.js). `late`: not among those the AI is told of when it describes somebody (page/describe.js).
export const KINDS = [
  { key: "horn", label: "Horn", place: "temples", both: true, colour: "#4a3b32" }, { key: "ram", label: "Curled horn", place: "temples", both: true, colour: "#5b4a3c" }, { key: "unicorn", label: "Twisted horn", place: "forehead", both: false, colour: "#e8dcc4" },
  { key: "ridged", label: "Ridged horn", place: "temples", both: true, colour: "#2b2a29", real: true, late: true },
  { key: "elf", label: "Pointed ear", place: "ears", both: true, colour: "skin" }, { key: "cat", label: "Cat ear", place: "crown", both: true, colour: "hair" }, { key: "bunny", label: "Bunny ear", place: "crown", both: true, colour: "#d9c9b8" },
  { key: "antenna", label: "Antenna", place: "forehead", both: true, colour: "skin" }, { key: "fin", label: "Fin", place: "crown", both: false, colour: "#4c8a86" }, { key: "spikes", label: "Row of spikes", place: "spine", both: false, colour: "#54443a" },
  { key: "tail", label: "Tail", place: "lowerback", both: false, colour: "skin" }, { key: "fluffy", label: "Bushy tail", place: "lowerback", both: false, colour: "hair" }, { key: "devil", label: "Pointed tail", place: "lowerback", both: false, colour: "#8a2f2a" },
  { key: "bat", label: "Bat wing", place: "upperback", both: true, colour: "#3a2a2a" }, { key: "feather", label: "Feathered wing", place: "upperback", both: true, colour: "#e9e4da" },
  { key: "tentacle", label: "Tentacle", place: "upperback", both: true, colour: "skin" }, { key: "listener", label: "Listening ear", place: "ears", both: true, colour: "skin" },
  { key: "gem", label: "Gem", place: "forehead", both: false, colour: "#58c7b8" }, { key: "drawn", label: "Draw your own", place: "crown", both: false, colour: "skin" },
  { key: "free", label: "Drawn part", place: "chest", both: false, colour: "skin" },
];
// Where one can be: [bone, label, sides]. `sides`: it can be one on each side.
export const SPOTS = [["crown", "Top of the head", true], ["forehead", "Forehead", true], ["temples", "Temples", true], ["ears", "Ears", true], ["cheeks", "Cheeks", true], ["chin", "Chin", false], ["nape", "Back of the neck", false], ["shoulders", "Shoulders", true], ["upperback", "Upper back", true], ["spine", "Down the back", false], ["lowerback", "Base of the back", false], ["chest", "Chest", true], ["belly", "Belly", true], ["hips", "Hips", true], ["thighs", "Thighs", true], ["knees", "Knees", true], ["upperarms", "Upper arms", true], ["forearms", "Forearms", true], ["hands", "Backs of the hands", true], ["shins", "Shins", true], ["heels", "Heels", true]].map(([key, label, sides]) => ({ key, label, sides }));
export const SLIDERS = [["size", "Size", .1, 10, 1], ["long", "Length", .1, 10, 1], ["wide", "Width", .1, 10, 1], ["curve", "Curve", -1, 1, 0], ["lean", "Lean", -90, 90, 0], ["turn", "Turn", -180, 180, 0], ["up", "Up and down", -1, 1, 0], ["round", "Round", -1, 1, 0]].map(([key, label, min, max, start]) => ({ key, label, min, max, default: start }));
export const FAR = 5;   // (how far from where it stands a drawn one can reach, in metres)

const BACK = Object.fromEntries(["crown", "forehead", "ears", "cheeks", "chin", "nape", "upperback"].map((k) => [k, -110]));   // (a horn cut to stand on the temples curls to the side: here it is turned to curl back or up, or a pair would cross, before the eyes or in the skull)
const REAL = new Set(KINDS.filter((k) => k.real).map((k) => k.key));
const num = (v, lo, hi, or) => (typeof v === "number" && Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : or), hex = (v, or) => (v === "skin" || v === "hair" || /^#[0-9a-f]{6}$/i.test(v || "") ? v : or);
// Where he pressed: a point of the skin (`mesh`, `v`); or of a limb that was put on (`on`: which, `m`: which of its skins, `p`: the point), and then `mesh`
// and `v` are where that limb itself stands, for when it is gone. Or of another part, or of the round end of what was taken off (on-part.js).
export const soundTo = (t) => ({ mesh: t.mesh === "head" ? "head" : "body", v: t.v, ...(typeof t.on === "string" && t.on && Number.isInteger(t.p) && t.p >= 0 ? { on: t.on.slice(0, 20), m: Number.isInteger(t.m) && t.m > 0 ? t.m : 0, p: t.p } : soundOn(t)) });
/** Whether there is one on each side: as the usual for that kind and place, or as he chose himself (`pair`), which goes everywhere. */
export const isPair = (r) => (r?.to?.on ? r.pair === true : r?.both === true);
export const mend = (r) => {
  const kind = KINDS.find((k) => k.key === r?.kind); if (!kind) return null; const spot = SPOTS.find((s) => s.key === r.place) || SPOTS.find((s) => s.key === kind.place);
  const shape = (Array.isArray(r.shape) ? r.shape : []).filter((p) => Array.isArray(p) && p.length > 1 && p.every(Number.isFinite)).slice(0, 160).map(([x, y]) => [num(x, -1.5, 1.5, 0), num(y, -1.5, 1.5, 0)]);
  return { id: String(r.id || Math.random().toString(36).slice(2, 9)).slice(0, 20), kind: kind.key, place: spot.key, ...(typeof r.name === "string" && r.name ? { name: r.name.slice(0, 40) } : {}), both: r.pair === true || ((spot.sides || Boolean(r.to)) && (r.both ?? kind.both) === true), ...(r.pair === true ? { pair: true } : {}), ...Object.fromEntries(SLIDERS.map((s) => [s.key, num(r[s.key], s.min, s.max, s.default)])), colour: hex(r.colour, kind.colour), ...(r.joins === false ? { joins: false } : {}), ...(r.to && Number.isInteger(r.to.v) && r.to.v >= 0 ? { to: soundTo(r.to) } : {}), ...(r.inner ? { inner: hex(r.inner, "#d9a08c") } : {}), shine: num(r.shine, 0, 1, kind.key === "gem" ? 1 : .35), ...(kind.key === "drawn" ? { shape } : {}), ...(kind.key === "free" ? { path: soundPath(r.path), thick: num(r.thick, .002, .2, .02), taper: num(r.taper, -1, 1, .5), tip: r.tip === "point" ? "point" : "round" } : {}) };
};
const soundPath = (path) => { const l = (Array.isArray(path) ? path : []).filter((p) => Array.isArray(p) && p.length > 2 && p.slice(0, 3).every((v) => Number.isFinite(v) && Math.abs(v) <= FAR)).slice(0, 160).map((p) => p.slice(0, 3).map((v) => Math.round(v * 1e4) / 1e4)); return l.length > 1 ? l : [[0, 0, 0], [0, .03, .08], [0, .1, .13]]; };
export const mendAll = (list) => { let ready = 0, free = 0; return (Array.isArray(list) ? list : []).map(mend).filter((r) => r && (r.kind === "free" ? (free += 1) <= keptOf("m-drawn") : (ready += 1) <= keptOf("m-parts"))); };

// --- Making them ----------------------------------------------------------------------------------------------------------------------------
const V = (x, y, z) => new THREE.Vector3(x, y, z), rad = Math.PI / 180, mix = (a, b, t) => a + (b - a) * t;
// A tube along `path` (points), as thick as `thick(t)`; `flat` squashes it, `ridge` rings it. Written into the same numbers each time, for what swings.
const tube = (rows, sides) => { const g = new THREE.BufferGeometry(), n = (rows + 1) * (sides + 1), ix = []; g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute("normal", new THREE.BufferAttribute(new Float32Array(n * 3), 3)); for (let r = 0; r < rows; r += 1) for (let s = 0; s < sides; s += 1) { const a = r * (sides + 1) + s, b = a + sides + 1; ix.push(a, a + 1, b, a + 1, b + 1, b); } g.setIndex(ix); g.userData = { rows, sides }; const w = new Float32Array(n * 2); for (let i = 0; i < n; i += 1) { w[i * 2] = Math.floor(i / (sides + 1)) / rows; w[i * 2 + 1] = i % (sides + 1) / sides; } g.setAttribute("along", new THREE.BufferAttribute(w, 2)); return g; };
const T = V(0, 0, 0), N = V(0, 0, 0), B = V(0, 0, 0), was = V(0, 0, 0), q = new THREE.Quaternion();
const along = (g, path, thick, { flat = 1, twist = 0, ridge = null } = {}) => {
  const { rows, sides } = g.userData, P = g.attributes.position.array, M = g.attributes.normal.array, at = (t) => { const f = t * (path.length - 1), i = Math.min(path.length - 2, Math.floor(f)), u = f - i, p = path[Math.max(0, i - 1)], a = path[i], b = path[i + 1], d = path[Math.min(path.length - 1, i + 2)], u2 = u * u, u3 = u2 * u; for (const k of ["x", "y", "z"]) was[k] = .5 * (2 * a[k] + (b[k] - p[k]) * u + (2 * p[k] - 5 * a[k] + 4 * b[k] - d[k]) * u2 + (3 * a[k] - p[k] - 3 * b[k] + d[k]) * u3); return was; }; let k = 0; N.set(1, 0, 0);
  for (let r = 0; r <= rows; r += 1) {
    const t = r / rows, c = at(t).clone(); T.copy(at(Math.min(1, t + .02))).sub(at(Math.max(0, t - .02)).clone()).normalize(); N.addScaledVector(T, -N.dot(T)); if (N.lengthSq() < 1e-6) N.set(0, 0, 1).addScaledVector(T, -T.z); N.normalize(); B.crossVectors(T, N); const w = thick(t) * (ridge ? ridge(t) : 1), slope = (thick(Math.min(1, t + .03)) - thick(Math.max(0, t - .03))) / .06;
    for (let s = 0; s <= sides; s += 1) { const a = s / sides * Math.PI * 2 + twist * t, x = Math.cos(a), y = Math.sin(a) * flat; P[k] = c.x + (N.x * x + B.x * y) * w; P[k + 1] = c.y + (N.y * x + B.y * y) * w; P[k + 2] = c.z + (N.z * x + B.z * y) * w; const y2 = Math.sin(a) / flat, l = Math.hypot(x, y2) || 1; M[k] = (N.x * x + B.x * y2) / l - T.x * slope; M[k + 1] = (N.y * x + B.y * y2) / l - T.y * slope; M[k + 2] = (N.z * x + B.z * y2) / l - T.z * slope; k += 3; }
  }
  g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true; return g;
};
const arc = (len, bend, n = 12, side = 0) => { const p = [V(0, 0, 0)]; let a = 0, x = 0, y = 0, z = 0; for (let i = 1; i <= n; i += 1) { a += bend / n; y += Math.cos(a) * len / n; z -= Math.sin(a) * len / n; x += side * len / n * (i / n); p.push(V(x, y, z)); } return p; };
// What he drew: round all along the line, closed at both ends, its rings closer together where it ends.
const sweep = ({ path, thick, taper, tip }) => {
  let pts = path.map((p) => V(...p)).filter((p, i, l) => !i || p.distanceTo(l[i - 1]) > 1e-4); if (pts.length < 2) pts = [pts[0], pts[0].clone().add(V(0, 0, .01))]; const line = pts.length > 2 ? new THREE.CatmullRomCurve3(pts, false, "centripetal") : new THREE.LineCurve3(...pts); line.arcLengthDivisions = Math.max(60, pts.length * 6); const L = line.getLength(), wide = (u) => thick * (taper < 0 ? 1 - taper * 1.5 * u : 1 - taper * .92 * u), a = Math.min(wide(0), L * .45), b = Math.min(wide(1) * (tip === "point" ? 6 : 1), L * .5), at = [];
  for (let k = 0; k <= 6; k += 1) at.push(a * (1 - Math.cos(k / 6 * Math.PI / 2))); const mid = L - a - b, n = Math.max(2, Math.min(120, Math.ceil(mid / Math.max(.004, thick * .5)))); for (let k = 1; k < n; k += 1) at.push(a + mid * k / n); for (let k = 0; k <= 8; k += 1) at.push(L - b * (tip === "point" ? 1 - k / 8 : 1 - Math.sin(k / 8 * Math.PI / 2)));
  const round = (s) => { const r = wide(s / L); let k = 1; if (s < a) k = Math.sqrt(Math.max(0, 1 - (1 - s / a) ** 2)); if (L - s < b) { const e = Math.max(0, (L - s) / b); k = Math.min(k, tip === "point" ? e * (1.5 - .5 * e) : Math.sqrt(Math.max(0, 1 - (1 - e) ** 2))); } return r * k; };
  const sides = 20, P = [], ix = [], q0 = new THREE.Quaternion(), X = V(1, 0, 0), t0 = V(0, 0, 0), t1 = V(0, 0, 0), c = V(0, 0, 0), e = V(0, 0, 0); line.getTangentAt(0, t0); X.addScaledVector(t0, -t0.x); if (X.lengthSq() < 1e-3) X.set(0, 1, 0).addScaledVector(t0, -t0.y); X.normalize();
  at.forEach((s, r) => { const u = Math.min(1, Math.max(0, s / L)); line.getPointAt(u, c); line.getTangentAt(u, t1); X.applyQuaternion(q0.setFromUnitVectors(t0, t1)).addScaledVector(t1, -X.dot(t1)).normalize(); t0.copy(t1); e.crossVectors(t1, X); const w = round(s); for (let k = 0; k < sides; k += 1) { const v = k / sides * Math.PI * 2, x = Math.cos(v) * w, y = Math.sin(v) * w; P.push(c.x + X.x * x + e.x * y, c.y + X.y * x + e.y * y, c.z + X.z * x + e.z * y); } if (r) for (let k = 0; k < sides; k += 1) { const i = (r - 1) * sides + k, j = (r - 1) * sides + (k + 1) % sides; ix.push(i, j, i + sides, j, j + sides, i + sides); } });
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setIndex(ix); g.computeVertexNormals(); const N = g.attributes.normal, end = at.length - 1; for (const [r, way] of [[0, -1], [end, 1]]) { line.getTangentAt(r ? 1 : 0, t1).multiplyScalar(way); for (let k = 0; k < sides; k += 1) N.setXYZ(r * sides + k, t1.x, t1.y, t1.z); } return g;
};
// A shell with a hollow: ears, fins. `edge(t)`: half as wide, from the bottom to the tip; it cups forwards.
const shell = (len, wide, edge, cup, bend) => { const rows = 16, cols = 10, P = [], U = [], ix = [], n = cols + 1; for (const side of [0, 1]) for (let r = 0; r <= rows; r += 1) { const t = r / rows, w = edge(t) * wide; for (let c = 0; c <= cols; c += 1) { const u = c / cols * 2 - 1, thick = .10 * wide * (1 - u * u) * Math.sqrt(Math.max(0, 1 - t * .9)); P.push(u * w, t * len, -cup * wide * (1 - u * u) * Math.sin(Math.PI * Math.min(1, t * .9 + .1)) - bend * len * t * t + (side ? -thick - .004 * wide : 0)); U.push(side, u); } } const base = n * (rows + 1); for (const side of [0, 1]) for (let r = 0; r < rows; r += 1) for (let c = 0; c < cols; c += 1) { const a = side * base + r * n + c, b = a + n; if (side) ix.push(a, b, a + 1, a + 1, b, b + 1); else ix.push(a, a + 1, b, a + 1, b + 1, b); } for (let r = 0; r < rows; r += 1) for (const c of [0, cols]) { const a = r * n + c, b = a + n; if (c) ix.push(a, a + base, b, b, a + base, b + base); else ix.push(a, b, a + base, b, b + base, a + base); } const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(U, 2)); g.setIndex(ix); g.computeVertexNormals(); return g; };
const joined = (list) => { const P = [], ix = []; for (const g of list) { const at = P.length / 3; P.push(...g.attributes.position.array); for (const i of g.index.array) ix.push(i + at); g.dispose(); } const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setIndex(ix); g.computeVertexNormals(); return g; };
const wingOf = (r) => {   // its bones, and the skin or feathers between them; lies flat, opening to +X
  const L = .78 * r.long, W = r.wide, arm = [V(0, 0, 0), V(.20 * L, .30 * L, -.10 * L), V(.52 * L, .56 * L, -.12 * L)], tips = [[1.18, .42], [1.10, -.08], [.82, -.46], [.42, -.62]].map(([x, y]) => V(x * L, y * L * W, -.10 * L)), bones = [];
  if (r.kind === "bat") {
    const g1 = along(tube(14, 8), arm, (t) => .022 * L * mix(1.3, .8, t)); bones.push(g1); for (const t of tips) { const m = arm[2].clone().lerp(t, .5).add(V(0, .05 * L, 0)); bones.push(along(tube(10, 6), [arm[2], m, t], (u) => .013 * L * mix(1.1, .25, u))); }
    const root = V(.06 * L, -.42 * L * W, -.06 * L), P = [], ix = [], fan = [tips[0], tips[1], tips[2], tips[3], root], n = 9; for (let f = 0; f < fan.length - 1; f += 1) { const A = fan[f], C = fan[f + 1], O = f === 3 ? arm[1] : arm[2], O2 = f === 3 ? arm[2] : arm[2], at = P.length / 3; for (let i = 0; i <= n; i += 1) for (let j = 0; j <= n; j += 1) { const u = i / n, v = j / n, o = O2.clone().lerp(O, v), e = A.clone().lerp(C, v), p = o.lerp(e, u * (1 - .20 * Math.sin(Math.PI * v))); p.z -= Math.sin(Math.PI * v) * Math.sin(Math.PI * u * .8) * .07 * L; P.push(p.x, p.y, p.z); } for (let i = 0; i < n; i += 1) for (let j = 0; j < n; j += 1) { const a = at + i * (n + 1) + j, b = a + n + 1; ix.push(a, b, a + 1, a + 1, b, b + 1); } }
    const skin = new THREE.BufferGeometry(); skin.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); skin.setIndex(ix); skin.computeVertexNormals(); return [joined(bones), skin];
  }
  const line = new THREE.CatmullRomCurve3([arm[0], arm[1], arm[2], V(.95 * L, .62 * L, -.12 * L), V(1.12 * L, .46 * L, -.11 * L)]), feathers = [along(tube(18, 8), line.getPoints(18), (t) => .032 * L * mix(1.2, .5, t))];
  const vane = (at, angle, len, wide, z) => { const g = shell(len, wide, (t) => Math.pow(Math.sin(Math.PI * Math.min(1, t * .86 + .14)), .55) * (1 - t * .25), .10, .02); g.rotateZ(angle); g.translate(at.x, at.y, at.z + z); return g; };
  [[22, .62, .070, 0], [18, .40, .064, .014], [14, .22, .058, .026]].forEach(([count, len, wide, z], layer) => { for (let i = 0; i < count; i += 1) { const t = i / (count - 1), p = line.getPoint(.06 + .94 * t), a = Math.PI - mix(-.18, 1.72, t ** 1.25) * (1 - layer * .06), l = len * L * W * mix(.62, 1.12, Math.sin(Math.PI * Math.min(1, t * .72 + .18))); feathers.push(vane(p, a, l, wide * L * mix(.9, 1.15, t), z + i * .0006)); } });
  return [joined(feathers), null];
};
// One of a row of spikes, the small ones at both ends; how many there are, and how far down the row goes.
const ROW = 9, DOWN = .40, spike = (r, i) => { const t = i / (ROW - 1), k = .4 + .6 * Math.sin(Math.PI * (t * .8 + .12)); return along(tube(10, 10), arc(.075 * r.long * k, .8 + r.curve * 1.6, 8), (u) => .016 * r.wide * k * (1 - u) ** .8 + .001).rotateX(-1.25); };
const make = (r) => {
  const L = r.long, W = r.wide, c = r.curve;
  switch (r.kind) {
    case "horn": return [along(tube(30, 14), arc(.165 * L, 1.05 + c * 2.4), (t) => .021 * W * (1 - t) ** .72 + .001, { ridge: (t) => 1 + .06 * Math.sin(t * 60) * (1 - t) })];
    case "ram": return [along(tube(56, 16), Array.from({ length: 40 }, (_, i) => { const t = i / 39, a = t * (5.2 + c * 2.5), s = .060 * L * (1 - t * .62); return V(.012 * L + t * .055 * L, Math.sin(a) * s * .95 + .012, -.06 * L * (1 - Math.cos(a)) * (1 - t * .4)); }), (t) => .021 * W * (1 - t) ** .6 + .0015, { ridge: (t) => 1 + .09 * Math.max(0, Math.sin(t * 95)) * (1 - t) })];
    case "unicorn": { const len = .20 * L, g = tube(70, 18); along(g, arc(len, c * 1.2, 20), (t) => .013 * W * (1 - t) ** .85 + .0008, { twist: 26, ridge: null }); const P = g.attributes.position.array, side = 19; for (let i = 0; i < P.length / 3; i += 1) { const s = i % side, k = 1 + .17 * Math.cos(s / 18 * Math.PI * 4); const row = Math.floor(i / side), at = row * side * 3; if (s === 0) { let x = 0, y = 0, z = 0; for (let j = 0; j < 18; j += 1) { x += P[at + j * 3]; y += P[at + j * 3 + 1]; z += P[at + j * 3 + 2]; } g.userData.c = [x / 18, y / 18, z / 18]; } const m = g.userData.c; for (let d = 0; d < 3; d += 1) P[i * 3 + d] = m[d] + (P[i * 3 + d] - m[d]) * k; } g.computeVertexNormals(); return [g]; }
    case "elf": return [shell(.105 * L, .030 * W, (t) => Math.sin(Math.PI * Math.min(1, .28 + t * .72)) ** .8 * (1 - t) ** .35, .30, -.12 + c * .5)];
    case "cat": return [shell(.085 * L, .042 * W, (t) => (1 - t) ** .75 * (1 + .25 * t), .55, .12 + c * .5)];
    case "bunny": return [shell(.24 * L, .036 * W, (t) => Math.sin(Math.PI * Math.min(1, .16 + t * .84)) ** .7, .55, .16 + c * .8)];
    case "fin": return [shell(.13 * L, .012 * W, (t) => Math.max(.15, 1 - t), 0, .5 + c * .8)];
    case "spikes": return [joined(Array.from({ length: ROW }, (_, i) => spike(r, i).translate(0, -i / (ROW - 1) * DOWN, 0)))];
    case "gem": { const g = new THREE.OctahedronGeometry(.013 * r.wide, 0); g.scale(1, 1.25 * L, .55); return [g]; }
    case "drawn": { const pts = (r.shape?.length > 2 ? r.shape : [[-.5, 0], [-.35, .6], [0, 1], [.35, .6], [.5, 0]]).map(([x, y]) => new THREE.Vector2(x * .06 * W, y * .06 * L)); if (THREE.ShapeUtils.area(pts) < 0) pts.reverse(); const b = Math.min(.011, .16 * Math.min(.12 * W, .12 * L)); const g = new THREE.ExtrudeGeometry(new THREE.Shape(pts), { depth: .004, bevelEnabled: true, bevelThickness: b, bevelSize: b * .8, bevelOffset: -b * .8, bevelSegments: 5, curveSegments: 6 }); g.translate(0, 0, -.002); const bend = c * 6; if (bend) { const p = g.attributes.position; for (let i = 0; i < p.count; i += 1) p.setZ(i, p.getZ(i) - bend * p.getY(i) ** 2 * 1.5); } g.computeVertexNormals(); return [g]; }
    case "free": return [sweep(r)];
    case "bat": case "feather": return wingOf(r);
    default: return [];
  }
};
const ease3 = (t) => { const u = Math.min(1, Math.max(0, t)); return u * u * (3 - 2 * u); };
// Which way a tail points at `t` along it: up or down in degrees, through four of them smoothly; `sway` to the side.
const bow = (t, turns, c, sway = 0) => { const f = Math.min(2.9999, t * 3), i = Math.floor(f), u = f - i, e = u * u * (3 - 2 * u), a = (mix(turns[i], turns[i + 1], e) + c * 70 * t) * rad; return [Math.sin(t * 5) * sway * .5, Math.sin(a), -Math.cos(a)]; };
// What swings: tails and antennae, a chain that follows and settles.
const SWING = {
  tail: { n: 16, len: .86, thick: (t) => .031 * (1 - t) ** .8 + .0035, rest: (t, c) => bow(t, [-38, -70, -20, 45], c), stiff: 24 },
  fluffy: { n: 14, len: .66, thick: (t) => (.030 + .060 * Math.sin(Math.PI * Math.min(1, t * .92 + .04)) ** .9) * Math.sqrt(Math.max(0, 1 - Math.max(0, (t - .72) / .28) ** 2.4)), rest: (t, c) => bow(t, [-20, 25, 70, 95], c), stiff: 34 },
  devil: { n: 18, len: 1.0, thick: (t) => (t < .84 ? .0135 * (1 - t * .45) : .036 * Math.max(0, 1 - (t - .84) / .16) ** .9 + .0008), rest: (t, c) => bow(t, [-30, -75, -5, 80], c, .5), stiff: 22 },
  // These reach for the other one's, wind round them and light up: how some of them talk.
  tentacle: { n: 24, len: 1.05, sides: 18, thick: (t) => .029 * (1 - t) ** .7 + .0045, rest: (t, c, o, s) => { const e = ease3(t * 1.5), k = ease3((t - .62) / .38); return [o.x * (1 - e * .55) + s * .25 * k, o.y * (1 - e) - e * .95 + 2.1 * k, o.z * (1 - e * .6) - .55 * k * Math.sign(o.z || 1) + c * e]; }, stiff: 20, reach: true, live: .30 },
  listener: { n: 18, len: .62, sides: 14, flat: .5, thick: (t) => .0075 + .0125 * Math.sin(Math.PI * Math.min(1, t * .92 + .06)) ** 1.2 * (1 - .35 * t) - .006 * Math.max(0, (t - .85) / .15) ** 2, rest: (t, c, o, s) => { const e = ease3(t * 1.7); return [s * (1 - e * .72), .35 * (1 - e) - e * .92, -.42 * (1 - e) + (.10 + c) * e]; }, stiff: 26, reach: true, live: .16 },
  antenna: { n: 7, len: .17, thick: (t) => (t > .86 ? .0095 * Math.sqrt(Math.max(0, 1 - ((t - .93) / .075) ** 2)) + .001 : .0024), rest: (t, c) => [.25 * t, 1, .25 + .6 * t + c], stiff: 60 },
};

// The point of a limb that was put on (pieces.js `grown`), in the space of the bone of it that is nearest: { hold, at, out }, or null where there is no such limb.
// `across`: on the other side of it (of a head, left for right; of an arm or a leg, straight through it).
const across = (x, P, N, v) => { const h = x.heads[0], own = (A, o) => V(A[v * 3] - o[0], A[v * 3 + 1] - o[1], A[v * 3 + 2] - o[2]), at = own(P, h), n = own(N, [0, 0, 0]).normalize(); if (x.root === "head" || x.root === "neck03") { at.x *= -1; n.x *= -1; } else { const e = x.heads[Math.min(3, x.heads.length - 1)], a = V(...e).sub(V(...h)); if (a.lengthSq() > 1e-8) { a.normalize(); for (const q of [at, n]) q.multiplyScalar(-1).addScaledVector(a, -2 * q.dot(a)); } } at.add(V(...h)); let best = v, near = 1e9; for (let i = 0; i < P.length / 3; i += 1) { const d = (P[i * 3] - at.x) ** 2 + (P[i * 3 + 1] - at.y) ** 2 + (P[i * 3 + 2] - at.z) ** 2; if (d < near) { near = d; best = i; } } return best; };
export const onLimb = (person, { on, m, p }, side = 0) => {
  const x = person.grown?.find((g) => g.r.id === on), g = x?.meshes[m]?.geometry; if (!g?.attributes.skinIndex) return null; const P = g.attributes.position.array, v0 = Math.min(p, P.length / 3 - 1), v = side < 0 ? across(x, P, g.attributes.normal.array, v0) : v0, I = g.attributes.skinIndex.array, W = g.attributes.skinWeight.array; let c = 0; for (let k = 1; k < 4; k += 1) if (W[v * 4 + k] > W[v * 4 + c]) c = k;
  const i = I[v * 4 + c], h = x.heads[i], out = V().fromBufferAttribute(g.attributes.normal, v).normalize(); return { hold: x.bones[i], at: [0, 1, 2].map((k) => P[v * 3 + k] - h[k] - out.getComponent(k) * .006), out: out.toArray() };
};
// Between the legs, low on the front: anything can be put there, but what reaches for somebody else's doesn't link up from there.
const LOW = (person, bone, at, out) => { const hip = person.rest?.["upperleg01.L"]?.head; return Boolean(hip) && /^(root|pelvis|spine0[45]|upperleg)/.test(bone) && out.z > -.5 && Math.abs(at[0]) < .075 && at[1] < hip[1] + .055 && at[1] > hip[1] - .13; };
export const staysApart = (person, r) => { const g = r?.to && !r.to.on && person[r.to.mesh]?.geometry; return Boolean(g) && Boolean(onSkin(person, r.to, 0).low); };
// The nearest point of the bare body to a place, of those that face the right way.
const nearestSkin = (person, far, faces) => {
  const g = person.body?.geometry, N = g?.attributes.normal, P = g?.attributes.position.array, names = person.figure?.data?.meta?.bones; if (!N || !P?.length || !names) return null; const I = g.attributes.skinIndex.array, W = g.attributes.skinWeight.array; let best = -1, near = 1e9;
  for (let v = 0; v < P.length / 3; v += 1) { if (!faces(N.getX(v), N.getY(v), N.getZ(v))) continue; const d = far(P[v * 3], P[v * 3 + 1], P[v * 3 + 2]); if (d >= near) continue; let c = 0; for (let k = 1; k < 4; k += 1) if (W[v * 4 + k] > W[v * 4 + c]) c = k; if (/arm|wrist|finger|hand|metacarpal/.test(names[I[v * 4 + c]])) continue; near = d; best = v; }
  return best < 0 ? null : onSkin(person, { mesh: "body", v: best }, 0);
};
// What is outermost on the trunk along an upright line down it, looked at from the way `a, b` (level, in the room): height => { p, out, bones, by } (a point, which way it faces, the bones it goes with and how much with each), or null where there is nothing. What they wear counts too, so nothing stands in the air behind a back or is lost in a wide shirt.
const upright = (person, x, z, a, b) => {
  const names = person.figure?.data?.meta?.bones, found = []; if (!names || !person.body?.geometry.index) return () => null;
  const worn = ["under", "bottom", "top", "onepiece", "over"].map((k) => person.worn?.[k]).filter((w) => w?.mesh?.visible && w.mesh.geometry.attributes.skinIndex).map((w) => [w.mesh.geometry, w.mat?.userData.u?.cutY?.value ?? -9]);
  for (const [g, cut] of [[person.body.geometry, -9], ...worn]) {
    const { position: { array: P }, normal: { array: N }, skinIndex: { array: S }, skinWeight: { array: W } } = g.attributes, I = g.index.array, off = (v) => (P[v * 3] - x) * b - (P[v * 3 + 2] - z) * a;
    for (let f = 0; f < I.length; f += 3) {
      const t = [I[f], I[f + 1], I[f + 2]], o = t.map(off); if (Math.min(...o) > 0 || Math.max(...o) <= 0 || t.reduce((n, v) => n + N[v * 3] * a + N[v * 3 + 2] * b, 0) < .3) continue;
      const cross = []; for (let k = 0; k < 3; k += 1) { const l = (k + 1) % 3; if ((o[k] > 0) !== (o[l] > 0)) { const s = o[k] / (o[k] - o[l]), of = (Q, c) => mix(Q[t[k] * 3 + c], Q[t[l] * 3 + c], s); cross.push({ v: [t[k], t[l], s], p: [0, 1, 2].map((c) => of(P, c)), n: [0, 1, 2].map((c) => of(N, c)) }); } }
      if (/arm|wrist|finger|hand|metacarpal/.test(names[S[t[0] * 4 + [0, 1, 2, 3].reduce((m, k) => (W[t[0] * 4 + k] > W[t[0] * 4 + m] ? k : m), 0)]])) continue;
      if (cross[0].p[1] > cross[1].p[1]) cross.reverse(); if (cross[1].p[1] >= cut) found.push({ S, W, cut, cross });
    }
  }
  return (y) => {
    let best = null, far = -9; for (const { S, W, cut, cross: [k, l] } of found) { if (y < k.p[1] || y > l.p[1] || y < cut) continue; const s = (y - k.p[1]) / Math.max(1e-6, l.p[1] - k.p[1]), p = k.p.map((v, c) => mix(v, l.p[c], s)), d = p[0] * a + p[2] * b; if (d > far) { far = d; best = { S, W, k, l, s, p, out: V(...k.n.map((v, c) => mix(v, l.n[c], s))).normalize() }; } }
    if (!best) return null; const { S, W, k, l, s, p, out } = best, on = new Map(), add = (v, f) => { for (let c = 0; c < 4; c += 1) { const i = S[v * 4 + c]; on.set(i, (on.get(i) || 0) + W[v * 4 + c] * f); } }; for (const [{ v: [v, w, f] }, share] of [[k, 1 - s], [l, s]]) { add(v, share * (1 - f)); add(w, share * f); }
    const most = [...on].sort((x, y) => y[1] - x[1]).slice(0, 4), sum = most.reduce((n, x) => n + x[1], 0) || 1; return { p, out, bones: [0, 1, 2, 3].map((c) => most[c]?.[0] ?? 0), by: [0, 1, 2, 3].map((c) => (most[c]?.[1] ?? 0) / sum) };
  };
};
// A row of spikes on the trunk: each one stands on what is there at its own height and moves with it, as a back is not straight and bends. A row too long for the trunk ends where that ends. Null where the row is on something else.
const rowOn = (person, r, side, spot) => {
  const head = !spot.hold && /^(spine|neck|pelvis|root)/.test(spot.bone) && person.rest?.[spot.bone]?.head; if (!head) return null; const [x, y, z] = head.map((v, c) => v + spot.at[c]), o = r.place === "spine" && !r.to ? [0, 0, -1] : spot.out, l = Math.hypot(o[0], o[2]); if (l < .3) return null;
  const on = upright(person, x, z, o[0] / l, o[2] / l), all = (long) => Array.from({ length: ROW }, (_, i) => on(y - i / (ROW - 1) * long)); for (let long = DOWN * r.size; long > .05; long *= .94) { const row = all(long); if (!row[0]) return null; if (row.every(Boolean)) return standingRow(r, side, row); } return null;
};
// The same on top of a head: from its place back over the skull, as a crest does, as far as the skull goes. (Straight down, as on a back, it went in through the head.)
const rowOver = (person, r, side, spot) => {
  const head = !spot.hold && spot.bone === "head" && spot.out[1] > .3 && person.rest?.head?.head, g = head && (person.whole?.mesh || person.head)?.geometry, n = person.figure?.data?.meta?.bones.indexOf("head"); if (!g?.index || !g.attributes.normal || !(n >= 0)) return null;
  const x = head[0] + spot.at[0], P = g.attributes.position.array, I = g.index.array, eye = person.eyes?.left || person.eyes?.L || [0, .075, .085], y0 = head[1] + eye[1] + .015, z0 = head[2] + (person.mouth?.crown || [0, .19, .01])[2], cut = [];
  for (let f = 0; f < I.length; f += 3) {
    const t = [I[f] * 3, I[f + 1] * 3, I[f + 2] * 3], o = t.map((v) => P[v] - x); if (Math.min(...o) > 0 || Math.max(...o) <= 0) continue;
    const two = []; for (let k = 0; k < 3; k += 1) { const l = (k + 1) % 3; if ((o[k] > 0) !== (o[l] > 0)) { const m = o[k] / (o[k] - o[l]); two.push([1, 2].map((c) => mix(P[t[k] + c], P[t[l] + c], m) - (c > 1 ? z0 : y0))); } } cut.push(two);
  }
  // how far out the skull is, seen from its middle, every degree and a half from the place back to where the neck begins
  const from = Math.atan2(head[1] + spot.at[1] - y0, head[2] + spot.at[2] - z0), line = []; if (from < -.3) return null; for (let a = from; a < 3.3; a += .026) { const c = Math.cos(a), q = Math.sin(a); let far = 0; for (const [[ay, az], [by, bz]] of cut) { const d = ay * c - az * q, e = by * c - bz * q; if ((d > 0) === (e > 0)) continue; const m = d / (d - e); far = Math.max(far, mix(ay, by, m) * q + mix(az, bz, m) * c); } if (!far) break; line.push([y0 + q * far, z0 + c * far]); } if (line.length < 12 || Math.hypot(line[0][0] - head[1] - spot.at[1], line[0][1] - head[2] - spot.at[2]) > .03) return null;
  const long = [0]; for (let i = 1; i < line.length; i += 1) long.push(long[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1])); const all = Math.min(DOWN * r.size, long.at(-1)), at = (d) => { let i = 1; while (i < long.length - 1 && long[i] < d) i += 1; const m = Math.min(1, Math.max(0, (d - long[i - 1]) / Math.max(1e-6, long[i] - long[i - 1]))); return [0, 1].map((c) => mix(line[i - 1][c], line[i][c], m)); };
  return standingRow(r, side, Array.from({ length: ROW }, (_, i) => { const d = i / (ROW - 1) * all, p = at(d), a = at(Math.max(0, d - .012)), b = at(Math.min(long.at(-1), d + .012)), on = V(0, b[0] - a[0], b[1] - a[1]).normalize(); return { p: [x, ...p], out: V(0, -on.z, on.y), on, bones: [n, 0, 0, 0], by: [1, 0, 0, 0] }; }));
};
const standingRow = (r, side, row) => {
  const turn = new THREE.Object3D(), g = joined(row.map(({ p, out, on }, i) => { turn.position.set(...p).addScaledVector(out, -.006); if (on) turn.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(V().crossVectors(on, out), on.clone().negate(), out.clone().negate())); else turn.rotation.set(Math.asin(Math.max(-1, Math.min(1, out.y))), Math.atan2(-out.x, -out.z), 0, "YXZ"); turn.rotateY(r.turn * rad * (side || 1)); turn.rotateX(r.lean * rad); turn.scale.setScalar(r.size); turn.updateMatrix(); return spike(r, i).applyMatrix4(turn.matrix); })), n = g.attributes.position.count / row.length, each = (k) => row.flatMap((x) => Array.from({ length: n }, () => x[k]).flat());
  g.setAttribute("skinIndex", new THREE.Uint16BufferAttribute(each("bones"), 4)); g.setAttribute("skinWeight", new THREE.Float32BufferAttribute(each("by"), 4)); return g;
};
const rowUpon = (...a) => rowOn(...a) || rowOver(...a);
// On the very point of the skin that he pressed; the one for the other side is on the point across from it.
const MIDDLE = .02;   // (a pair that he wants right in the middle stands this far to each side of it)
const onSkin = (person, { mesh, v, c: end }, side, pair = false) => {
  if (end && person.off) { const on = endFor(person, side && Math.sign(end[0]) !== side ? [-end[0], end[1], end[2]] : end, true); if (on) return on; }
  const g = person[mesh].geometry, P = g.attributes.position.array, n = P.length / 3; let at = Math.min(v, n - 1); const mid = pair && side && Math.abs(P[at * 3]) < MIDDLE; if (mid || (side && Math.sign(P[at * 3]) !== side)) { const [x, y, z] = [mid ? MIDDLE * side : -P[at * 3], P[at * 3 + 1], P[at * 3 + 2]]; let near = 9; for (let i = 0; i < n; i += 1) { const d = Math.hypot(P[i * 3] - x, P[i * 3 + 1] - y, P[i * 3 + 2] - z); if (d < near) { near = d; at = i; } } }
  if (person.off?.[mesh]?.[at]) { const on = endFor(person, [P[at * 3], P[at * 3 + 1], P[at * 3 + 2]]); if (on) return on; }   // (nothing is there any more)
  const I = g.attributes.skinIndex.array, W = g.attributes.skinWeight.array; let c = 0; for (let k = 1; k < 4; k += 1) if (W[at * 4 + k] > W[at * 4 + c]) c = k; const bone = person.figure.data.meta.bones[I[at * 4 + c]], h = person.rest[bone].head, N = g.attributes.normal.array, out = V(N[at * 3], N[at * 3 + 1], N[at * 3 + 2]).normalize();
  const own = person.figure.data.pos, p = person[mesh].V?.[at]; return { bone, right: (own && p !== undefined ? own[p * 3] : P[at * 3]) < -1e-4, at: [0, 1, 2].map((k) => P[at * 3 + k] - h[k] - out.getComponent(k) * .006), out: out.toArray(), low: mesh === "body" && LOW(person, bone, [P[at * 3], P[at * 3 + 1], P[at * 3 + 2]], out) };
};
// Where each place is on this very body: { bone, at, out (which way it stands), side }. In the bone's own space, which at rest is the room's.
const placeOf = (person, r, side) => { const at = spotOf(person, r, side), b = at.bone && person.off?.bones?.has(at.bone) && person.rest?.[at.bone]?.head; return (b && endFor(person, at.at.map((v, c) => v + b[c]))) || at; };
const spotOf = (person, r, side) => {
  const m = person.mouth || {}, e = person.eyes || {}, crown = m.crown || e.crown || [0, .19, .01], R = (b) => person.radii?.[b] || .06, brow = m.forehead || [0, .12, .09], eye = e.left || e.L || e["left"] || [.032, .075, .085], chin = m.chin || [0, -.015, .085], s = side || 1, half = Math.abs(crown[1] - eye[1]), mid = [0, eye[1] + half * .2, crown[2]];
  const head = (at, out) => ({ bone: "head", at, out }), rest = (b) => person.rest?.[b], span = (b) => { const j = rest(b); return j ? [j.tail[0] - j.head[0], j.tail[1] - j.head[1], j.tail[2] - j.head[2]] : [0, .1, 0]; }, k = r.up, w = r.round;
  const limb = (b, f, out) => { const d = span(b), t = f + k * .35, a = w * 1.6, o = [out[0] * Math.cos(a) - out[2] * Math.sin(a), out[1], out[0] * Math.sin(a) + out[2] * Math.cos(a)]; return { bone: b, at: [d[0] * t + o[0] * R(b) * .94, d[1] * t + o[1] * R(b) * .94, d[2] * t + o[2] * R(b) * .94], out: o }; }, S = side < 0 ? ".R" : ".L";
  if (r.to?.on) { const at = onLimb(person, r.to, side); if (at) return at; }
  if (r.to && person[r.to.mesh]?.geometry) return onSkin(person, r.to, side, r.pair);
  const skinAt = (x, y, faces) => nearestSkin(person, (a, b) => (a - x) ** 2 + (b - y) ** 2, faces), high = (b, or) => rest(b)?.head[1] ?? or, front = (nx, ny, nz) => nz > .35;
  switch (r.place) {
    case "forehead": { const cut = REAL.has(r.kind), x = side ? ((cut ? .034 : .026) + w * .022) * s : w * .05; return head([x, brow[1] + (cut ? .016 : 0) + k * .035, brow[2] - Math.abs(x) * .35 - .004], [x * 3, .75, .75]); }
    case "temples": { const a = .95 + w * .5; return head([Math.sin(a) * .066 * s, mid[1] + half * ((REAL.has(r.kind) ? .41 : .55) + k * .3), mid[2] + Math.cos(a) * .052], [.72 * s, .72, .12]); }
    case "ears": return head([.070 * s, eye[1] - .012 + k * .03, eye[2] - .088 + w * .03], [.62 * s, .62, -.42]);
    case "cheeks": return head([(.048 + w * .012) * s, mix(eye[1], chin[1], .45 - k * .25), eye[2] - .012], [.55 * s, .1, .8]);
    case "chin": return head([side ? (.024 + w * .02) * s : w * .03, chin[1] + k * .02, chin[2] - .004], [0, -.55, .8]);
    case "nape": { const z = -(R("neck03") * .92); return { bone: "neck03", at: [side ? (.03 + w * .02) * s : w * .04, k * .04, side ? z * .9 : z], out: [side ? .45 * s : w * .4, .35, -1] }; }
    case "shoulders": { const d = span(`shoulder01${S}`); return { bone: `shoulder01${S}`, at: [d[0] * (.8 + w * .4), R(`shoulder01${S}`) * .72, k * .05], out: [.35 * s, 1, 0] }; }
    case "upperback": return { bone: "spine01", at: [(.062 + w * .05) * (side ? s : w), k * .09 + .02, -R("spine01") * .90], out: [.35 * (side ? s : 0), .15, -1] };
    case "spine": return { bone: "spine01", at: [side ? (.045 + w * .03) * s : w * .03, .10 + k * .1, -R("spine01") * .60], out: REAL.has(r.kind) ? [0, .3, -1] : [0, 1, 0] };
    case "lowerback": return { bone: "spine05", at: [side ? (.05 + w * .04) * s : w * .05, .02 + k * .05, -R("spine05") * .90], out: [0, 0, -1] };
    case "chest": return skinAt(side ? (.085 + w * .05) * s : w * .09, mix(high("spine02", 1.2), high("neck01", 1.45), .5) + k * .07, front) || { bone: "spine01", at: [side ? .08 * s : 0, .05, R("spine01") * .9], out: [0, 0, 1] };
    case "belly": return skinAt(side ? (.055 + w * .05) * s : w * .10, mix(high("spine05", 1), high("spine02", 1.2), .45) + k * .08, front) || { bone: "spine04", at: [0, 0, R("spine04") * .9], out: [0, 0, 1] };
    case "hips": { const y = high("upperleg01.L", .9) + .02 + k * .07, z = (rest("upperleg01.L")?.head[2] ?? 0) + w * .07, q_ = side || (w < 0 ? -1 : 1); return nearestSkin(person, (a, b, c) => (b - y) ** 2 + (c - z) ** 2, (nx) => nx * q_ > .7) || { bone: `upperleg01${S}`, at: [R(`upperleg01${S}`) * s, 0, 0], out: [s, 0, 0] }; }
    case "thighs": { const b = `upperleg01${S}`, h = rest(b)?.head || [.09 * s, .9, 0], t = rest(`lowerleg01${S}`)?.head || [.1 * s, .5, 0], f = .5 - k * .32; return skinAt(mix(h[0], t[0], f) + w * .045, mix(h[1], t[1], f), front) || limb(b, .6, [0, .05, 1]); }
    case "knees": { const h = rest(`lowerleg01${S}`)?.head || [.1 * s, .5, 0]; return skinAt(h[0] + w * .03, h[1] + k * .04, front) || limb(`lowerleg01${S}`, .02, [0, .05, 1]); }
    case "upperarms": return limb(`upperarm02${S}`, .2, [.85 * s, .15, 0]); case "forearms": return limb(`lowerarm01${S}`, .55, [.6 * s, .1, -.7]);
    case "hands": return { bone: `wrist${S}`, at: [span(`wrist${S}`)[0] * (.75 + k * .4), span(`wrist${S}`)[1] * (.75 + k * .4) + .012, span(`wrist${S}`)[2] * .75 + w * .02], out: [.5 * s, .75, 0] };
    case "shins": return limb(`lowerleg01${S}`, .5, [0, .05, 1]); case "heels": return { bone: `foot${S}`, at: [0, -.03 + k * .03, -.045 + w * .01], out: [0, .35, -1] };
    default: { const x = side ? (.044 + w * .028) * s : w * .07; return head([x, crown[1] - x * x * 5.5 - .004, crown[2] + k * .065 - .004], [x * 7, 1, k * .8]); }
  }
};

export const createExtras = (person, { skin: skin_ = () => "#c99b7d", hair = () => "#4a3022" } = {}) => {
  let list = [], pieces = [], version = -1, grown = null, nudged = 0, raised = [], lifted = "", gone = false, stood = new Map(), offNow = null; const at = V(0, 0, 0), want = V(0, 0, 0), up = V(0, 1, 0), look = V(0, 0, 0);
  const colour = (c) => (c === "skin" ? skin_() : c === "hair" ? hair() : c), drop = (l) => { for (const p of l) { p.group.removeFromParent(); p.mesh.forEach((m) => { m.geometry.dispose(); m.material.dispose(); }); } }, flat = () => { while (raised.length) raised.pop()(); lifted = ""; }, clear = () => { drop(pieces); pieces = []; };
  // Whether a drawn part is turned over there.
  const over = (spot, side) => (side ? side < 0 : Boolean(spot.right));
  const material = (r, inside) => { const soft = ["feather", "fluffy", "cat", "bunny"].includes(r.kind), gem = r.kind === "gem"; const m = new THREE.MeshStandardMaterial({ color: colour(inside ? r.inner || r.colour : r.colour), roughness: gem ? .08 : soft ? .92 : mix(.75, .22, r.shine), metalness: gem ? .15 : 0, side: ["bat", "elf", "cat", "bunny", "fin"].includes(r.kind) ? THREE.DoubleSide : THREE.FrontSide, flatShading: gem }); if (inside && r.kind === "bat") { m.transparent = true; m.opacity = .94; } if (["elf", "cat", "bunny"].includes(r.kind)) { m.color.set("#ffffff"); const a = new THREE.Color(colour(r.colour)), b = new THREE.Color(r.inner ? colour(r.inner) : r.kind === "elf" ? colour(r.colour) : "#d9a493"); m.onBeforeCompile = (s) => { s.uniforms.outer = { value: a }; s.uniforms.inner = { value: b }; s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec2 vPart;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvPart = uv;"); s.vertexShader = s.vertexShader.replace("#include <uv_pars_vertex>", "#include <uv_pars_vertex>\n#ifndef USE_UV\nattribute vec2 partUv;\n#endif"); s.vertexShader = s.vertexShader.replace("vPart = uv;", "vPart = partUv;"); s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec2 vPart; uniform vec3 outer, inner;").replace("#include <color_fragment>", "float isIn = (1. - vPart.x) * smoothstep(1., .55, abs(vPart.y)); diffuseColor.rgb = mix(outer, inner, isIn);").replace("smoothstep(1., .55, abs(vPart.y))", "(1. - smoothstep(.55, .98, abs(vPart.y)))"); }; m.customProgramCacheKey = () => "ear"; }
    if (SWING[r.kind]?.reach) { const u = m.userData.u = { talk: { value: 0 }, now: { value: 0 }, light: { value: new THREE.Color(colour(r.inner || "#7fe3ff")) }, cups: { value: r.kind === "tentacle" ? 1 : 0 } }; m.onBeforeCompile = (s) => { Object.assign(s.uniforms, u); s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute vec2 along; varying vec2 vAlong;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvAlong = along;");
      s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec2 vAlong; uniform float talk, now, cups; uniform vec3 light;").replace("#include <color_fragment>", `#include <color_fragment>
        float under_ = smoothstep(.16, .30, vAlong.y) * smoothstep(.84, .70, vAlong.y) , row_ = pow(vAlong.x, .82) * 30.; vec2 cup_ = vec2(fract(row_) - .5, (abs(vAlong.y - .5) - .085) * 6.2); float ring_ = length(cup_), lip_ = smoothstep(.46, .40, ring_) * smoothstep(.22, .30, ring_), well_ = smoothstep(.26, .18, ring_);
        diffuseColor.rgb = mix(diffuseColor.rgb, mix(diffuseColor.rgb, vec3(1.), .30), under_ * cups * .8); diffuseColor.rgb *= 1. + cups * under_ * (lip_ * .22 - well_ * .55); diffuseColor.rgb *= mix(1., .82, smoothstep(.0, 1., vAlong.x) * (1. - cups));`).replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
        float run_ = .5 + .5 * sin(vAlong.x * 26. - now * 5.), spot_ = smoothstep(.62, .95, run_); totalEmissiveRadiance += light * talk * smoothstep(.30, .85, vAlong.x) * (.22 + 1.5 * spot_);`); }; m.customProgramCacheKey = () => "reach"; }
    return m; };
  // One cut off a finished model: set on the skin where it stands, as deep in it as its whole foot needs. (On a limb that was put on, or where there is no skin to ask, it stands at the place itself.)
  const real = (r, side, spot, group, hinge, out) => {
    const got = person.lib?.partNow?.(r.kind); if (!got) return null; const { data } = got, { up } = data.meta, flip = over(spot, side), usual = r.place === "temples" && !r.to; q.setFromUnitVectors(V(0, 1, 0), out); hinge.quaternion.copy(q); if (!usual) hinge.quaternion.multiply(q.setFromUnitVectors(V(flip ? -up[0] : up[0], up[1], up[2]), V(0, 1, 0))); hinge.rotateY((r.turn + (!r.to && BACK[r.place] || 0)) * rad * (flip ? -1 : 1)); hinge.rotateX(r.lean * rad);
    // (another colour alone, or being put on once more, changes nothing of how it stands)
    const id = JSON.stringify([r.id, r.kind, r.place, r.to, side, ...SLIDERS.map((x) => r[x.key]), person.version, person.nudged, person.whole?.mesh.uuid, Boolean(person.worn?.hair), spot.end || spot.seat ? [spot.at, spot.out] : 0]), set = stood.get(id) ?? standing(r, spot, hinge, data, flip, usual); stood.set(id, set); if (stood.size > 24) stood.delete(stood.keys().next().value);
    group.position.set(...set.at); const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(set.pos, 3)); g.setAttribute("normal", new THREE.BufferAttribute(set.nor, 3)); g.setAttribute("uv", new THREE.BufferAttribute(set.uv, 2)); g.setAttribute("over", new THREE.BufferAttribute(set.high, 1)); g.setIndex(new THREE.BufferAttribute(data.I, 1));
    const mesh = new THREE.Mesh(g, partMaterial(got, { colour: colour(r.colour), skin: skin_(), rough: mix(.75, .22, r.shine) })); if (flip) mesh.scale.x = -1; mesh.userData.round = set.round; mesh.userData.id = id; mesh.userData.shift = set.at.map((v, c) => v - spot.at[c]); return mesh;
  };
  const standing = (r, spot, hinge, data, flip, usual) => {
    flat();   // (on the skin as it is by itself)
    const { up, rim } = data.meta, { pos, nor } = bent(data, r), n = pos.length / 3, by = r.size * r.wide, hair_ = person.whole && spot.bone === "head" && Boolean(person.worn?.hair) && spot.at[1] > (person.eyes?.left?.[1] ?? 0) + .04, bare = person.whole && spot.bone === "head" ? (hair_ ? .15 : 0) : .2, stand = new THREE.Matrix4().compose(V(0, 0, 0), hinge.quaternion, V(r.size, r.size, r.size)).multiply(new THREE.Matrix4().makeScale(flip ? -1 : 1, 1, 1)), there = new Float32Array(pos.length), p = V(0, 0, 0), rise = V(...up).transformDirection(stand).toArray(); for (let i = 0; i < n; i += 1) p.fromArray(pos, i * 3).applyMatrix4(stand).toArray(there, i * 3);
    const off = !spot.hold && person.rest?.[spot.bone]?.head, skins = spot.end && off ? [endSkin(spot.end)] : [person.whole?.mesh ?? person.head, person.body].filter((m) => off && m?.geometry).map((m) => ({ pos: m.geometry.attributes.position.array, nor: m.geometry.attributes.normal.array })), skin = skins.length ? skinNear(skins, off, spot.at, .06 + .05 * r.size * Math.max(1, r.wide)) : null, foot = rim.map((i) => [0, 1, 2].map((c) => there[i * 3 + c]));
    let at = spot.at, deep = 0; if (skin?.many) { at = surface(skin, at, usual ? [flip ? -1 : 1, 0, 0] : spot.out); deep = sunk(skin, foot.map((f) => f.map((v, c) => v + at[c])), rise, Math.min(1.5 * by, 2.2) / PER); } at = at.map((v, c) => v - rise[c] * deep);
    const high = new Float32Array(n), near = [], floor = Math.min(...foot.map((f) => f[0] * rise[0] + f[1] * rise[1] + f[2] * rise[2])) + deep; for (let i = 0; i < n; i += 1) { const h = there[i * 3] * rise[0] + there[i * 3 + 1] * rise[1] + there[i * 3 + 2] * rise[2]; if (h > floor + 1.4 / PER || data.along[i] > 14000) { high[i] = 9; continue; } if (h < floor - 1 / PER) { high[i] = -1; continue; } const w = [0, 1, 2].map((c) => there[i * 3 + c] + at[c]); high[i] = (skin?.over(w, 6) ?? h - deep) * PER; if (high[i] > -.5) near.push(...w); high[i] = high[i] / Math.min(1, by) + bare; }
    return { at, pos, nor, high, uv: Float32Array.from(data.uv, (v) => v / 32767), round: spot.bone === "head" && off && near.length ? { off, near: Float32Array.from(near), by, much: hair_ ? .25 : 1 } : null };
  };
  // (`bare`: where the skin does not rise, less of the foot is skin.) The skin of a whole head rises a little round what stands in it; under hair hardly at all (`much`), or it would come through between the strands.
  const round = () => { const as = pieces.map((p) => p.mesh[0].userData.id || "").join(""); if (as === lifted) return; flat(); lifted = as; const g = person.whole?.mesh.geometry, { left, right } = person.eyes || {}, { lips, earL, earR } = person.mouth || {}, still = [...[left, right].filter(Boolean).map((e) => [...e, .020, .040]), ...(lips ? [[...lips, .026, .044]] : []), ...[earL, earR].filter(Boolean).map((e) => [...e, .035, .055])]; if (g) for (const p of pieces) { const w = p.mesh[0].userData.round; if (w) raised.push(raise(g, w.off, w.near, w.by, still, w.much)); } };
  // What isn't here yet is fetched, and put on when it comes.
  const fetched = () => { const late = [...new Set(list.map((r) => r.kind))].filter((k) => REAL.has(k) && person.lib?.part && !person.lib.partNow(k)); return late.length ? Promise.all(late.map((k) => person.lib.part(k).catch((e) => console.warn("extras:", k, e.message)))).then(() => { if (gone || !late.some((k) => person.lib.partNow(k))) return; build(); person.lib.woke?.(); }) : null; };
  // (What another stands on is made before it. A ring of parts that stand on each other has one of them on the skin.)
  const inOrder = (of) => { const out = [], put = (r, way) => { if (out.includes(r) || way.includes(r)) return; const on = r.to?.ex && of.find((x) => x.id === r.to.ex); if (on) put(on, [...way, r]); if (!out.includes(r)) out.push(r); }; for (const r of of) put(r, []); return out; };
  const build = () => { clear(); for (const r of inOrder(list)) add(r); round(); version = person.version; grown = person.grown; nudged = person.nudged || 0; offNow = person.off || null; person.partsMoved?.(); };
  // Which of them there are, and what each stands on: [side, the part it is on, whether on that one's other side].
  const each = (r) => {
    const on = r.to?.ex ? pieces.filter((p) => p.r.id === r.to.ex && !p.row) : [], s = r.to?.s || 1; if (!on.length) return isPair(r) ? [[1], [-1]] : [[0]];
    if (on.length > 1) return on.filter((p) => r.both || p.side === s).map((p) => [r.both ? p.side : 0, p, p.side !== s]); return r.both ? [1, -1].map((side) => [side, on[0], (side > 0) !== leftOn(on[0], r.to)]) : [[0, on[0], false]];
  };
  const spotFor = (r, side, on, turned) => { if (!on) return placeOf(person, r, side); const seat = seatOn(on, r.to, turned); return { hold: seat.hold, seat, at: seat.out.map((v) => v * -.006), out: seat.out, right: seat.body ? seat.body[0] < -1e-4 : on.side < 0, low: on.low }; };
  const rowOf = (r, side, g) => {
    const group = new THREE.Group(), m = new THREE.SkinnedMesh(g, material(r)); m.bind(person.skeleton, new THREE.Matrix4()); m.userData.extra = r.id; m.castShadow = m.receiveShadow = true; m.frustumCulled = false; group.add(m); person.root.add(group);
    pieces.push({ r, side, group, hinge: group, mesh: [m], row: true, swing: null, person, low: false, stir: 0, chain: null, home: group.quaternion.clone() });
  };
  const add = (r) => {
    for (const [side, on, turned] of each(r)) {
      const spot = spotFor(r, side, on, turned); if (spot.end && r.kind === "spikes" && Math.abs(spot.out[1]) > .6) { spot.out = [0, 0, -1]; spot.at[1] -= .03; }   // (down the back from there)
      const row = r.kind === "spikes" ? rowUpon(person, r, side, spot) : null; if (row) { rowOf(r, side, row); continue; }
      const bone = spot.hold || person.bones?.[spot.bone]; if (!bone) continue; const group = new THREE.Group(), hinge = new THREE.Group(), swing = SWING[r.kind], out = V(...spot.out).normalize(); group.position.set(...spot.at); group.add(hinge); let mesh;
      if (swing) { const g = tube(swing.n * 3, r.kind === "antenna" ? 8 : swing.sides || 12); mesh = [new THREE.Mesh(g, material(r))]; }
      else if (REAL.has(r.kind)) { const m = real(r, side, spot, group, hinge, out); if (!m) continue; mesh = [m]; }
      else if (r.kind === "free") { const flip = over(spot, side); mesh = [new THREE.Mesh(sweep(flip ? { ...r, path: r.path.map(([x, y, z]) => [-x, y, z]) } : r), material(r))]; hinge.rotateY(r.turn * rad * (flip ? -1 : 1)); hinge.rotateX(r.lean * rad); }
      else {
        const [a, b] = make(r); for (const g of [a, b]) if (g?.attributes.uv && ["elf", "cat", "bunny", "fin"].includes(r.kind)) g.setAttribute("partUv", g.attributes.uv); mesh = [new THREE.Mesh(a, material(r))]; if (b) mesh.push(new THREE.Mesh(b, material(r, true))); if (b) mesh[1].material.side = THREE.DoubleSide;
        // It grows along its own +Y, leaning out the way the place faces, and its front stays towards the person's front.
        const wing = r.kind === "bat" || r.kind === "feather"; if (wing) { hinge.rotation.set(0, (side || 1) < 0 ? Math.PI : 0, 0); hinge.rotation.y += -(side || 1) * .55; if ((side || 1) < 0) mesh.forEach((m) => { m.scale.z = -1; m.material.side = THREE.DoubleSide; }); } else if (r.kind === "spikes" || r.kind === "gem") { if (r.kind === "gem") { q.setFromUnitVectors(V(0, 0, 1), V(out.x, out.y * .2, Math.max(.05, out.z)).normalize()); hinge.quaternion.copy(q); } } else { q.setFromUnitVectors(V(0, 1, 0), out); hinge.quaternion.copy(q); if (r.kind === "fin") hinge.rotateY(Math.PI / 2); if (r.kind === "ram" && side < 0) mesh.forEach((m) => { m.scale.x = -1; m.material.side = THREE.DoubleSide; }); }
        hinge.rotateY(r.turn * rad * (side || 1)); if (wing) hinge.rotateZ(r.lean * rad); else { hinge.rotateX(r.lean * rad); }
      }
      hinge.scale.setScalar(r.size); mesh.forEach((m) => { m.userData.extra = r.id; m.castShadow = m.receiveShadow = true; m.frustumCulled = false; hinge.add(m); }); bone.add(group); const p = { r, side, group, hinge, mesh, swing, out, person, low: spot.low, stir: 0, chain: null, home: hinge.quaternion.clone(), body: spot.seat ? spot.seat.body : !spot.hold && person.rest?.[spot.bone] ? group.position.toArray().map((v, c) => v + person.rest[spot.bone].head[c]) : null, on }; if (swing) swingOf(p, 0, true); pieces.push(p);
    }
  };
  // The chain in the room's space, pulled to where it would hang by itself; drawn back in its own place.
  const swingOf = (p, dt, fresh, alive = false) => {
    const { swing, r } = p, n = swing.n, len = swing.len * r.long * r.size, seg = len / n; p.group.updateWorldMatrix(true, false); const M = p.group.matrixWorld, back = (p.back ||= new THREE.Matrix4()).copy(M).invert(), turn = (p.turn ||= new THREE.Quaternion()).setFromRotationMatrix(M); at.setFromMatrixPosition(M);
    if (!p.chain || fresh || p.chain[0].distanceTo(at) > .8) p.chain = null; const C = p.chain || (p.chain = Array.from({ length: n + 1 }, () => at.clone())), old = p.old && p.old.length === n + 1 && !fresh ? p.old : null; let moved = 0; C[0].copy(at); const keep = (p.keep ||= Array.from({ length: n + 1 }, () => V(0, 0, 0)));
    for (let i = 1; i <= n; i += 1) { const [x, y, z] = swing.rest(i / n, r.curve, p.out, p.side || (p.out.x < -.05 ? -1 : 1)); look.set((x + (p.side || 0) * (r.kind === "antenna" ? .18 : 0)), y, z); if (r.lean) look.applyAxisAngle(T.set(1, 0, 0), r.lean * rad); if (r.turn) look.applyAxisAngle(T.set(0, 1, 0), r.turn * rad); look.normalize(); if (swing.live) { const f = i / n * swing.live * p.stir, a = clock * 1.15 + (p.side || 0) * 1.7 + i * .34; look.x += Math.sin(a) * f; look.y += Math.sin(a * .83 + 2) * f * .8; look.z += Math.cos(a * .91) * f; look.normalize(); } look.applyQuaternion(turn); want.copy(C[i - 1]).addScaledVector(look, seg); if (!old || !dt) C[i].copy(want); else { const vx = (C[i].x - old[i].x) * .90, vy = (C[i].y - old[i].y) * .90, vz = (C[i].z - old[i].z) * .90; keep[i].copy(C[i]); const k = 1 - Math.exp(-dt * swing.stiff * (1 - i / n * .55) * .55); C[i].x += Math.max(-.08, Math.min(.08, vx)); C[i].y += Math.max(-.08, Math.min(.08, vy)); C[i].z += Math.max(-.08, Math.min(.08, vz)); C[i].lerp(want, k); look.copy(C[i]).sub(C[i - 1]).setLength(seg); C[i].copy(C[i - 1]).add(look); moved = Math.max(moved, C[i].distanceTo(keep[i])); } }
    if (old && dt) for (let i = 1; i <= n; i += 1) old[i].copy(keep[i]); else p.old = C.map((c) => c.clone()); if (p.with) moved = Math.max(moved, reachOut(p, dt, alive)); const D = p.drawn || C, path = (p.path ||= C.map(() => V(0, 0, 0))); D.forEach((c, i) => path[i].copy(c).applyMatrix4(back).divideScalar(r.size)); along(p.mesh[0].geometry, path, (t) => swing.thick(t) * r.wide * (p.thin || 1), { flat: swing.flat ? mix(swing.flat, .85, p.link || 0) : 1 }); return moved > .0004;
  };
  // Wound round its partner's: one line runs from root to root, and each follows it past the middle, turning round the other.
  const reachOut = (p, dt, alive) => {
    const { swing, r } = p, n = swing.n, o = p.with, near = p.close, k0 = p.link || 0, goal = near ? 1 : 0; p.link = dt ? k0 + Math.sign(goal - k0) * Math.min(Math.abs(goal - k0), dt * 1.1) : goal; const u_ = p.mesh[0].material.userData.u; u_.now.value = clock; u_.talk.value = ease3((p.link - .6) / .4) * (.75 + .25 * Math.sin(clock * 2.1)); if (!p.link) { p.drawn = null; p.thin = 1; return goal === k0 ? 0 : 1; }
    const D = (p.drawn ||= p.chain.map(() => V(0, 0, 0))), e = ease3(p.link), L = p.pair; let long = 0; for (let i = 0; i <= n; i += 1) { L.at(p, i / n * .66, D[i]); D[i].lerpVectors(p.chain[i], look.copy(D[i]), i ? e : 0); if (i) long += D[i].distanceTo(D[i - 1]); }
    p.thin = Math.min(1.12, Math.max(.62, Math.sqrt(swing.len * r.long * r.size / Math.max(.05, long)))); return alive || goal !== p.link ? 1 : 0;
  };
  let clock = 0;
  // For a limb that stands on one of them (pieces.js): { hold, out, free }, or null.
  person.onPart = (to) => { const on = pieces.filter((p) => p.r.id === to.ex && !p.row), p = on.length > 1 ? on.find((x) => x.side === (to.s || 1)) : on[0]; return p ? seatOn(p, to) : null; };
  // Something was taken off them or put back (pieces.js): what stood there finds its new place at once.
  person.standAgain = () => { if (!gone && list.length && offNow !== (person.off || null)) build(); };
  return {
    /** (A promise, where some of them have to be fetched first: once they are on.) */
    set(next) { list = mendAll(next); build(); return fetched(); }, get list() { return list; }, get reaching() { return pieces.filter((p) => p.swing?.reach && p.r.joins !== false && !p.low); },
    recolour() { build(); },
    // One of them changed, while a hand is still drawing it or carrying it (`light`: the skin rises round its foot once it is put down); the others go on as they are.
    one(record, light = false) { const r = mend(record); if (!r) return; list = [...list.filter((x) => x.id !== r.id), r]; const ids = restingOn(r.id, list); drop(pieces.filter((p) => ids.has(p.r.id))); pieces = pieces.filter((p) => !ids.has(p.r.id)); for (const x of inOrder(list)) if (ids.has(x.id)) add(x); if (light) flat(); else round(); person.partsMoved?.(); },
    // Where one like this stands, for whoever draws it: the way from the room into its own space, and whether it is turned over there.
    frame(r, side = 0) { const spot = spotFor(r, ...(each(r).find(([s]) => s === side) || [side])), bone = spot.hold || person.bones?.[spot.bone]; if (!bone) return null; bone.updateWorldMatrix(true, false); const into = new THREE.Matrix4().makeTranslation(...spot.at).premultiply(bone.matrixWorld).invert(); spot.seat?.free(); return { into, over: over(spot, side) }; },
    // What of them is under a line into the room: { far, point, r, side } or null. `skip`: ids to look past; `carry`: only what another part can stand on, and then
    // with `to`, where that one would stand on it (on-part.js).
    at(line, { skip = null, carry = false } = {}) {
      const caster = new THREE.Raycaster(line.origin, line.direction); let best = null; for (const p of pieces) { if (skip?.has(p.r.id) || (carry && p.row)) continue; for (const m of p.mesh) { m.updateWorldMatrix(true, false); const [h] = caster.intersectObject(m, false); if (h && (!best || h.distance < best.far)) best = { far: h.distance, point: h.point.toArray(), r: p.r, side: p.side, p, h }; } }
      if (!best) return null; const { p, h, ...hit } = best; if (carry) hit.to = { ...(p.r.to?.v >= 0 ? { mesh: p.r.to.mesh, v: p.r.to.v } : skinBy(person, p.body)), ex: p.r.id, s: p.side, m: Math.max(0, p.mesh.indexOf(h.object)), ...keptOn(h.object, h.faceIndex, h.point, line.direction) }; return hit;
    },
    update(dt = 0, alive = false) { if (list.length && nudged !== (person.nudged || 0) && version === person.version) { nudged = person.nudged; for (const p of pieces) if (p.row) { const g = rowUpon(person, p.r, p.side, placeOf(person, p.r, p.side)); if (g) { p.mesh[0].geometry.dispose(); p.mesh[0].geometry = g; } } else if (!p.r.to?.on && !p.on) { const by = p.mesh[0].userData.shift; p.group.position.set(...placeOf(person, p.r, p.side).at.map((v, c) => v + (by?.[c] ?? 0))); } }   // (the skin is being shaped under them)
      if (list.length && (version !== person.version || (grown !== person.grown && list.some((r) => r.to?.on)))) build(); let on = false; clock += dt; for (const p of pieces) { if (p.swing) { p.stir = Math.min(1, Math.max(0, (p.stir || 0) + (alive ? dt : -dt) * .8)); on = swingOf(p, dt, false, alive) || (alive && Boolean(p.swing.live)) || on; p.seats?.forEach((x) => x.set()); } else if (alive && ["bat", "feather", "cat", "bunny"].includes(p.r.kind)) { const wing = /bat|feather/.test(p.r.kind), a = wing ? Math.sin(clock * 1.3) * .05 : Math.max(0, Math.sin(clock * .9 + (p.side || 0)) - .96) * 4; p.hinge.quaternion.copy(p.home); if (wing) p.hinge.rotateY(a * (p.side || 1)); else p.hinge.rotateZ(a * .4); } } void up; return on; },
    dispose() { gone = true; person.onPart = person.standAgain = undefined; clear(); flat(); list = []; },
  };
};

// The two of them: what reaches on one is given the nearest that reaches on the other, and told whether they are close enough. Called before their updates.
const torso = [["spine05", "neck01", .150], ["head", null, .115]], c0 = V(0, 0, 0), c1 = V(0, 0, 0), c2 = V(0, 0, 0), qa = new THREE.Quaternion();
export const joinExtras = (a, b) => {
  const A = a.reaching, B = [...b.reaching]; for (const p of [...A, ...B]) { p.group.updateWorldMatrix(true, false); (p.root ||= V(0, 0, 0)).setFromMatrixPosition(p.group.matrixWorld); p.group.getWorldQuaternion(qa); (p.dir ||= V(0, 0, 0)).copy(p.out).applyQuaternion(qa); if (p.with && ![...A, ...B].includes(p.with)) { p.with = null; p.link = 0; p.drawn = null; } }
  const all = []; for (const p of A) for (const o of B) all.push([p.root.distanceTo(o.root) + (p.r.kind === o.r.kind ? 0 : .6), p, o]); all.sort((x, y) => x[0] - y[0]); const used = new Set();
  for (const [, p, o] of all) { if (used.has(p) || used.has(o)) continue; used.add(p); used.add(o); const far = p.root.distanceTo(o.root), len = (q) => q.swing.len * q.r.long * q.r.size, close = far < (len(p) + len(o)) * (p.close ? 1.2 : 1.1);
    if (p.with !== o) { const L = lineOf(p, o); p.with = o; o.with = p; p.pair = o.pair = L; } p.close = o.close = close; p.pair.renew(); }
  for (const p of [...A, ...B]) if (!used.has(p) && p.with) { p.close = false; }
};
const lineOf = (a, b) => {
  const rows = 40, mid = Array.from({ length: rows + 1 }, () => V(0, 0, 0)), next = mid.map(() => V(0, 0, 0)), X = V(0, 0, 0), Y = V(0, 0, 0), Z = V(0, 0, 0), body = [];
  const wide = (q, t) => q.swing.thick(Math.min(1, Math.max(0, t))) * q.r.wide * q.r.size * (q.thin || 1);
  return {
    renew() {
      const D = a.root.distanceTo(b.root), k = Math.min(.5, Math.max(.16, D * .5)); c1.copy(a.root).addScaledVector(a.dir, k); c2.copy(b.root).addScaledVector(b.dir, k); mid.forEach((m, i) => { const t = i / rows, s = 1 - t; m.set(0, 0, 0).addScaledVector(a.root, s * s * s).addScaledVector(c1, 3 * s * s * t).addScaledVector(c2, 3 * s * t * t).addScaledVector(b.root, t * t * t); });
      body.length = 0; for (const q of [a, b]) for (const [from, to, r] of torso) { const f = q.person.bones?.[from], t = to && q.person.bones?.[to]; if (!f) continue; const p = V(0, 0, 0).setFromMatrixPosition(f.matrixWorld), e = t ? V(0, 0, 0).setFromMatrixPosition(t.matrixWorld) : V(0, .09, .015).applyMatrix4(f.matrixWorld); body.push([p, e, r]); }
      for (let go = 0; go < 6; go += 1) { for (let i = 1; i < rows; i += 1) for (const [p, e, r] of body) { X.copy(e).sub(p); const l = X.lengthSq(), t = l < 1e-5 ? 1 : Math.min(1, Math.max(0, c0.copy(mid[i]).sub(p).dot(X) / l)); X.multiplyScalar(t).add(p); c0.copy(mid[i]).sub(X); const d = c0.length(), soft = r * Math.min(1, Math.min(i, rows - i) / 4 + .3); if (d < soft) { if (d < 1e-4) c0.set(0, 1, 0); mid[i].copy(X).addScaledVector(c0.normalize(), soft); } } for (let i = 1; i < rows; i += 1) next[i].copy(mid[i]).multiplyScalar(2).add(mid[i - 1]).add(mid[i + 1]).multiplyScalar(.25); for (let i = 1; i < rows; i += 1) mid[i].copy(next[i]); }
      X.copy(b.root).sub(a.root).normalize(); Y.set(0, 1, 0).addScaledVector(X, -X.y); if (Y.lengthSq() < 1e-3) Y.set(1, 0, 0); Y.normalize(); Z.crossVectors(X, Y);
    },
    at(q, t, out) { const u = q === a ? t : 1 - t, f = u * rows, i = Math.min(rows - 1, Math.floor(f)); out.lerpVectors(mid[i], mid[i + 1], f - i); const in_ = ease3((t - .30) / .12); if (in_ <= 0) return out; const r = (wide(a, u / .66) + wide(b, (1 - u) / .66)) * .5 * in_, g = (u - .5) / .16 * Math.PI * 2.4 + (q === a ? 0 : Math.PI); return out.addScaledVector(Y, Math.cos(g) * r).addScaledVector(Z, Math.sin(g) * r); },
  };
};
