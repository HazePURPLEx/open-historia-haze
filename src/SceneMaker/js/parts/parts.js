// EXTRAS: horns, ears, tails, wings and anything he draws himself, worn by either of them, so that he can make whoever or whatever he likes.
// Each is a small record kept with the person (look.extras); this makes it, puts it on, and lets what is soft swing.
//
//   const extras = createExtras(person); extras.set(list) ; extras.update(dt) -> true while something still swings ; extras.dispose()
//   record: { id, kind, place, both, size, long, wide, curve, lean, turn, up, round, colour, inner, shine, shape }
//     kind: of KINDS. place: of SPOTS. both: one on each side. size .3..3 (all of it), long / wide .3..3, curve -1..1, lean and turn in degrees,
//     up / round: moved along the place, -1..1. colour: "skin", "hair" or "#rrggbb"; inner: the inside of an ear, the skin of a wing.
//     shape: for `drawn`, [[x, y] …], -1..1 each way, as he drew it.
//   mend(record) makes a sound one of anything, or null. It never throws. (No three.js in the lists, so the page can show them at once.)
import * as THREE from "three";

export const KINDS = [
  { key: "horn", label: "Horn", place: "temples", both: true, colour: "#4a3b32" }, { key: "ram", label: "Curled horn", place: "temples", both: true, colour: "#5b4a3c" }, { key: "unicorn", label: "Twisted horn", place: "forehead", both: false, colour: "#e8dcc4" },
  { key: "elf", label: "Pointed ear", place: "ears", both: true, colour: "skin" }, { key: "cat", label: "Cat ear", place: "crown", both: true, colour: "hair" }, { key: "bunny", label: "Bunny ear", place: "crown", both: true, colour: "#d9c9b8" },
  { key: "antenna", label: "Antenna", place: "forehead", both: true, colour: "skin" }, { key: "fin", label: "Fin", place: "crown", both: false, colour: "#4c8a86" }, { key: "spikes", label: "Row of spikes", place: "spine", both: false, colour: "#54443a" },
  { key: "tail", label: "Tail", place: "lowerback", both: false, colour: "skin" }, { key: "fluffy", label: "Bushy tail", place: "lowerback", both: false, colour: "hair" }, { key: "devil", label: "Pointed tail", place: "lowerback", both: false, colour: "#8a2f2a" },
  { key: "bat", label: "Bat wing", place: "upperback", both: true, colour: "#3a2a2a" }, { key: "feather", label: "Feathered wing", place: "upperback", both: true, colour: "#e9e4da" },
  { key: "gem", label: "Gem", place: "forehead", both: false, colour: "#58c7b8" }, { key: "drawn", label: "Draw your own", place: "crown", both: false, colour: "skin" },
];
// Where one can be: [bone, label, sides]. `sides`: it can be one on each side.
export const SPOTS = [["crown", "Top of the head", true], ["forehead", "Forehead", true], ["temples", "Temples", true], ["ears", "Ears", true], ["cheeks", "Cheeks", true], ["chin", "Chin", false], ["nape", "Back of the neck", false], ["shoulders", "Shoulders", true], ["upperback", "Upper back", true], ["spine", "Down the back", false], ["lowerback", "Base of the back", false], ["upperarms", "Upper arms", true], ["forearms", "Forearms", true], ["hands", "Backs of the hands", true], ["shins", "Shins", true], ["heels", "Heels", true]].map(([key, label, sides]) => ({ key, label, sides }));
export const SLIDERS = [["size", "Size", .3, 3, 1], ["long", "Length", .3, 3, 1], ["wide", "Width", .3, 3, 1], ["curve", "Curve", -1, 1, 0], ["lean", "Lean", -90, 90, 0], ["turn", "Turn", -180, 180, 0], ["up", "Up and down", -1, 1, 0], ["round", "Round", -1, 1, 0]].map(([key, label, min, max, start]) => ({ key, label, min, max, default: start }));
export const MOST = 12;

const num = (v, lo, hi, or) => (typeof v === "number" && Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : or), hex = (v, or) => (v === "skin" || v === "hair" || /^#[0-9a-f]{6}$/i.test(v || "") ? v : or);
export const mend = (r) => {
  const kind = KINDS.find((k) => k.key === r?.kind); if (!kind) return null; const spot = SPOTS.find((s) => s.key === r.place) || SPOTS.find((s) => s.key === kind.place);
  const shape = (Array.isArray(r.shape) ? r.shape : []).filter((p) => Array.isArray(p) && p.length > 1 && p.every(Number.isFinite)).slice(0, 160).map(([x, y]) => [num(x, -1.5, 1.5, 0), num(y, -1.5, 1.5, 0)]);
  return { id: String(r.id || Math.random().toString(36).slice(2, 9)).slice(0, 20), kind: kind.key, place: spot.key, both: spot.sides && (r.both ?? kind.both) === true, ...Object.fromEntries(SLIDERS.map((s) => [s.key, num(r[s.key], s.min, s.max, s.default)])), colour: hex(r.colour, kind.colour), ...(r.inner ? { inner: hex(r.inner, "#d9a08c") } : {}), shine: num(r.shine, 0, 1, kind.key === "gem" ? 1 : .35), ...(kind.key === "drawn" ? { shape } : {}) };
};
export const mendAll = (list) => (Array.isArray(list) ? list : []).map(mend).filter(Boolean).slice(0, MOST);

// --- Making them ----------------------------------------------------------------------------------------------------------------------------
const V = (x, y, z) => new THREE.Vector3(x, y, z), rad = Math.PI / 180, mix = (a, b, t) => a + (b - a) * t;
// A tube along `path` (points), as thick as `thick(t)`; `flat` squashes it, `ridge` rings it. Written into the same numbers each time, for what swings.
const tube = (rows, sides) => { const g = new THREE.BufferGeometry(), n = (rows + 1) * (sides + 1), ix = []; g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute("normal", new THREE.BufferAttribute(new Float32Array(n * 3), 3)); for (let r = 0; r < rows; r += 1) for (let s = 0; s < sides; s += 1) { const a = r * (sides + 1) + s, b = a + sides + 1; ix.push(a, a + 1, b, a + 1, b + 1, b); } g.setIndex(ix); g.userData = { rows, sides }; return g; };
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
    case "spikes": return [joined(Array.from({ length: 9 }, (_, i) => { const t = i / 8, k = .4 + .6 * Math.sin(Math.PI * (t * .8 + .12)), g = along(tube(10, 10), arc(.075 * L * k, .8 + c * 1.6, 8), (u) => .016 * W * k * (1 - u) ** .8 + .001); g.rotateX(-1.25); g.translate(0, -t * .40, 0); return g; }))];
    case "gem": { const g = new THREE.OctahedronGeometry(.013 * r.wide, 0); g.scale(1, 1.25 * L, .55); return [g]; }
    case "drawn": { const pts = (r.shape?.length > 2 ? r.shape : [[-.5, 0], [-.35, .6], [0, 1], [.35, .6], [.5, 0]]).map(([x, y]) => new THREE.Vector2(x * .06 * W, y * .06 * L)); if (THREE.ShapeUtils.area(pts) < 0) pts.reverse(); const b = Math.min(.011, .16 * Math.min(.12 * W, .12 * L)); const g = new THREE.ExtrudeGeometry(new THREE.Shape(pts), { depth: .004, bevelEnabled: true, bevelThickness: b, bevelSize: b * .8, bevelOffset: -b * .8, bevelSegments: 5, curveSegments: 6 }); g.translate(0, 0, -.002); const bend = c * 6; if (bend) { const p = g.attributes.position; for (let i = 0; i < p.count; i += 1) p.setZ(i, p.getZ(i) - bend * p.getY(i) ** 2 * 1.5); } g.computeVertexNormals(); return [g]; }
    case "bat": case "feather": return wingOf(r);
    default: return [];
  }
};
// Which way a tail points at `t` along it: up or down in degrees, through four of them smoothly; `sway` to the side.
const bow = (t, turns, c, sway = 0) => { const f = Math.min(2.9999, t * 3), i = Math.floor(f), u = f - i, e = u * u * (3 - 2 * u), a = (mix(turns[i], turns[i + 1], e) + c * 70 * t) * rad; return [Math.sin(t * 5) * sway * .5, Math.sin(a), -Math.cos(a)]; };
// What swings: tails and antennae, a chain that follows and settles.
const SWING = {
  tail: { n: 16, len: .86, thick: (t) => .031 * (1 - t) ** .8 + .0035, rest: (t, c) => bow(t, [-38, -70, -20, 45], c), stiff: 24 },
  fluffy: { n: 14, len: .66, thick: (t) => (.030 + .060 * Math.sin(Math.PI * Math.min(1, t * .92 + .04)) ** .9) * Math.sqrt(Math.max(0, 1 - Math.max(0, (t - .72) / .28) ** 2.4)), rest: (t, c) => bow(t, [-20, 25, 70, 95], c), stiff: 34 },
  devil: { n: 18, len: 1.0, thick: (t) => (t < .84 ? .0135 * (1 - t * .45) : .036 * Math.max(0, 1 - (t - .84) / .16) ** .9 + .0008), rest: (t, c) => bow(t, [-30, -75, -5, 80], c, .5), stiff: 22 },
  antenna: { n: 7, len: .17, thick: (t) => (t > .86 ? .0095 * Math.sqrt(Math.max(0, 1 - ((t - .93) / .075) ** 2)) + .001 : .0024), rest: (t, c) => [.25 * t, 1, .25 + .6 * t + c], stiff: 60 },
};

// Where each place is on this very body: { bone, at, out (which way it stands), side }. In the bone's own space, which at rest is the room's.
const placeOf = (person, r, side) => {
  const m = person.mouth || {}, e = person.eyes || {}, crown = m.crown || e.crown || [0, .19, .01], R = (b) => person.radii?.[b] || .06, brow = m.forehead || [0, .12, .09], eye = e.left || e.L || e["left"] || [.032, .075, .085], chin = m.chin || [0, -.015, .085], s = side || 1, half = Math.abs(crown[1] - eye[1]), mid = [0, eye[1] + half * .2, crown[2]];
  const head = (at, out) => ({ bone: "head", at, out }), rest = (b) => person.rest?.[b], span = (b) => { const j = rest(b); return j ? [j.tail[0] - j.head[0], j.tail[1] - j.head[1], j.tail[2] - j.head[2]] : [0, .1, 0]; }, k = r.up, w = r.round;
  const limb = (b, f, out) => { const d = span(b), t = f + k * .35, a = w * 1.6, o = [out[0] * Math.cos(a) - out[2] * Math.sin(a), out[1], out[0] * Math.sin(a) + out[2] * Math.cos(a)]; return { bone: b, at: [d[0] * t + o[0] * R(b) * .94, d[1] * t + o[1] * R(b) * .94, d[2] * t + o[2] * R(b) * .94], out: o }; }, S = side < 0 ? ".R" : ".L";
  switch (r.place) {
    case "forehead": { const x = side ? (.026 + w * .022) * s : w * .05; return head([x, brow[1] + k * .035, brow[2] - Math.abs(x) * .35 - .004], [x * 3, .75, .75]); }
    case "temples": { const a = .95 + w * .5; return head([Math.sin(a) * .066 * s, mid[1] + half * (.55 + k * .3), mid[2] + Math.cos(a) * .052], [.72 * s, .72, .12]); }
    case "ears": return head([.070 * s, eye[1] - .012 + k * .03, eye[2] - .088 + w * .03], [.62 * s, .62, -.42]);
    case "cheeks": return head([(.048 + w * .012) * s, mix(eye[1], chin[1], .45 - k * .25), eye[2] - .012], [.55 * s, .1, .8]);
    case "chin": return head([w * .03, chin[1] + k * .02, chin[2] - .004], [0, -.55, .8]);
    case "nape": { const z = -(R("neck03") * .92); return { bone: "neck03", at: [w * .04, k * .04, z], out: [w * .4, .35, -1] }; }
    case "shoulders": { const d = span(`shoulder01${S}`); return { bone: `shoulder01${S}`, at: [d[0] * (.8 + w * .4), R(`shoulder01${S}`) * .72, k * .05], out: [.35 * s, 1, 0] }; }
    case "upperback": return { bone: "spine01", at: [(.062 + w * .05) * (side ? s : w), k * .09 + .02, -R("spine01") * .90], out: [.35 * (side ? s : 0), .15, -1] };
    case "spine": return { bone: "spine01", at: [w * .03, .10 + k * .1, -R("spine01") * .60], out: [0, 1, 0] };
    case "lowerback": return { bone: "spine05", at: [w * .05, .02 + k * .05, -R("spine05") * .90], out: [0, 0, -1] };
    case "upperarms": return limb(`upperarm02${S}`, .2, [.85 * s, .15, 0]); case "forearms": return limb(`lowerarm01${S}`, .55, [.6 * s, .1, -.7]);
    case "hands": return { bone: `wrist${S}`, at: [span(`wrist${S}`)[0] * (.75 + k * .4), span(`wrist${S}`)[1] * (.75 + k * .4) + .012, span(`wrist${S}`)[2] * .75 + w * .02], out: [.5 * s, .75, 0] };
    case "shins": return limb(`lowerleg01${S}`, .5, [0, .05, 1]); case "heels": return { bone: `foot${S}`, at: [0, -.03 + k * .03, -.045 + w * .01], out: [0, .35, -1] };
    default: { const x = side ? (.044 + w * .028) * s : w * .07; return head([x, crown[1] - x * x * 5.5 - .004, crown[2] + k * .065 - .004], [x * 7, 1, k * .8]); }
  }
};

export const createExtras = (person, { skin = () => "#c99b7d", hair = () => "#4a3022" } = {}) => {
  let list = [], pieces = [], version = -1; const at = V(0, 0, 0), want = V(0, 0, 0), up = V(0, 1, 0), look = V(0, 0, 0);
  const colour = (c) => (c === "skin" ? skin() : c === "hair" ? hair() : c), clear = () => { for (const p of pieces) { p.group.removeFromParent(); p.mesh.forEach((m) => { m.geometry.dispose(); m.material.dispose(); }); } pieces = []; };
  const material = (r, inside) => { const soft = ["feather", "fluffy", "cat", "bunny"].includes(r.kind), gem = r.kind === "gem"; const m = new THREE.MeshStandardMaterial({ color: colour(inside ? r.inner || r.colour : r.colour), roughness: gem ? .08 : soft ? .92 : mix(.75, .22, r.shine), metalness: gem ? .15 : 0, side: ["bat", "elf", "cat", "bunny", "fin"].includes(r.kind) ? THREE.DoubleSide : THREE.FrontSide, flatShading: gem }); if (inside && r.kind === "bat") { m.transparent = true; m.opacity = .94; } if (["elf", "cat", "bunny"].includes(r.kind)) { m.color.set("#ffffff"); const a = new THREE.Color(colour(r.colour)), b = new THREE.Color(r.inner ? colour(r.inner) : r.kind === "elf" ? colour(r.colour) : "#d9a493"); m.onBeforeCompile = (s) => { s.uniforms.outer = { value: a }; s.uniforms.inner = { value: b }; s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec2 vPart;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvPart = uv;"); s.vertexShader = s.vertexShader.replace("#include <uv_pars_vertex>", "#include <uv_pars_vertex>\n#ifndef USE_UV\nattribute vec2 partUv;\n#endif"); s.vertexShader = s.vertexShader.replace("vPart = uv;", "vPart = partUv;"); s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec2 vPart; uniform vec3 outer, inner;").replace("#include <color_fragment>", "float isIn = (1. - vPart.x) * smoothstep(1., .55, abs(vPart.y)); diffuseColor.rgb = mix(outer, inner, isIn);").replace("smoothstep(1., .55, abs(vPart.y))", "(1. - smoothstep(.55, .98, abs(vPart.y)))"); }; m.customProgramCacheKey = () => "ear"; } return m; };
  const build = () => {
    clear(); for (const r of list) for (const side of r.both ? [1, -1] : [0]) {
      const spot = placeOf(person, r, side), bone = person.bones?.[spot.bone]; if (!bone) continue; const group = new THREE.Group(), hinge = new THREE.Group(), swing = SWING[r.kind], out = V(...spot.out).normalize(); group.position.set(...spot.at); group.add(hinge); let mesh;
      if (swing) { const g = tube(swing.n * 3, r.kind === "antenna" ? 8 : 12); mesh = [new THREE.Mesh(g, material(r))]; }
      else {
        const [a, b] = make(r); for (const g of [a, b]) if (g?.attributes.uv && ["elf", "cat", "bunny", "fin"].includes(r.kind)) g.setAttribute("partUv", g.attributes.uv); mesh = [new THREE.Mesh(a, material(r))]; if (b) mesh.push(new THREE.Mesh(b, material(r, true))); if (b) mesh[1].material.side = THREE.DoubleSide;
        // It grows along its own +Y, leaning out the way the place faces, and its front stays towards the person's front.
        const wing = r.kind === "bat" || r.kind === "feather"; if (wing) { hinge.rotation.set(0, (side || 1) < 0 ? Math.PI : 0, 0); hinge.rotation.y += -(side || 1) * .55; if ((side || 1) < 0) mesh.forEach((m) => { m.scale.z = -1; m.material.side = THREE.DoubleSide; }); } else if (r.kind === "spikes" || r.kind === "gem") { if (r.kind === "gem") { q.setFromUnitVectors(V(0, 0, 1), V(out.x, out.y * .2, Math.max(.05, out.z)).normalize()); hinge.quaternion.copy(q); } } else { q.setFromUnitVectors(V(0, 1, 0), out); hinge.quaternion.copy(q); if (r.kind === "fin") hinge.rotateY(Math.PI / 2); if (r.kind === "ram" && side < 0) mesh.forEach((m) => { m.scale.x = -1; m.material.side = THREE.DoubleSide; }); }
        hinge.rotateY(r.turn * rad * (side || 1)); if (wing) hinge.rotateZ(r.lean * rad); else { hinge.rotateX(r.lean * rad); }
      }
      hinge.scale.setScalar(r.size); mesh.forEach((m) => { m.castShadow = m.receiveShadow = true; m.frustumCulled = false; hinge.add(m); }); bone.add(group); const p = { r, side, group, hinge, mesh, swing, out, chain: null, home: hinge.quaternion.clone() }; if (swing) swingOf(p, 0, true); pieces.push(p);
    } version = person.version;
  };
  // The chain in the room's space, pulled to where it would hang by itself; drawn back in its own place.
  const swingOf = (p, dt, fresh) => {
    const { swing, r } = p, n = swing.n, len = swing.len * r.long * r.size, seg = len / n; p.group.updateWorldMatrix(true, false); const M = p.group.matrixWorld, back = (p.back ||= new THREE.Matrix4()).copy(M).invert(), turn = (p.turn ||= new THREE.Quaternion()).setFromRotationMatrix(M); at.setFromMatrixPosition(M);
    if (!p.chain || fresh || p.chain[0].distanceTo(at) > .8) p.chain = null; const C = p.chain || (p.chain = Array.from({ length: n + 1 }, () => at.clone())), old = p.old && p.old.length === n + 1 && !fresh ? p.old : null; let moved = 0; C[0].copy(at); const keep = (p.keep ||= Array.from({ length: n + 1 }, () => V(0, 0, 0)));
    for (let i = 1; i <= n; i += 1) { const [x, y, z] = swing.rest(i / n, r.curve); look.set((x + (p.side || 0) * (r.kind === "antenna" ? .18 : 0)), y, z); if (r.lean) look.applyAxisAngle(T.set(1, 0, 0), r.lean * rad); if (r.turn) look.applyAxisAngle(T.set(0, 1, 0), r.turn * rad); look.normalize().applyQuaternion(turn); want.copy(C[i - 1]).addScaledVector(look, seg); if (!old || !dt) C[i].copy(want); else { const vx = (C[i].x - old[i].x) * .90, vy = (C[i].y - old[i].y) * .90, vz = (C[i].z - old[i].z) * .90; keep[i].copy(C[i]); const k = 1 - Math.exp(-dt * swing.stiff * (1 - i / n * .55) * .55); C[i].x += Math.max(-.08, Math.min(.08, vx)); C[i].y += Math.max(-.08, Math.min(.08, vy)); C[i].z += Math.max(-.08, Math.min(.08, vz)); C[i].lerp(want, k); look.copy(C[i]).sub(C[i - 1]).setLength(seg); C[i].copy(C[i - 1]).add(look); moved = Math.max(moved, C[i].distanceTo(keep[i])); } }
    if (old && dt) for (let i = 1; i <= n; i += 1) old[i].copy(keep[i]); else p.old = C.map((c) => c.clone()); const path = (p.path ||= C.map(() => V(0, 0, 0))); C.forEach((c, i) => path[i].copy(c).applyMatrix4(back).divideScalar(r.size)); along(p.mesh[0].geometry, path, (t) => swing.thick(t) * r.wide, { flat: r.kind === "devil" ? 1 : 1 }); return moved > .0004;
  };
  let clock = 0;
  return {
    set(next) { list = mendAll(next); build(); }, get list() { return list; },
    recolour() { build(); },
    update(dt = 0, alive = false) { if (version !== person.version && list.length) build(); let on = false; clock += dt; for (const p of pieces) { if (p.swing) on = swingOf(p, dt, false) || on; else if (alive && ["bat", "feather", "cat", "bunny"].includes(p.r.kind)) { const wing = /bat|feather/.test(p.r.kind), a = wing ? Math.sin(clock * 1.3) * .05 : Math.max(0, Math.sin(clock * .9 + (p.side || 0)) - .96) * 4; p.hinge.quaternion.copy(p.home); if (wing) p.hinge.rotateY(a * (p.side || 1)); else p.hinge.rotateZ(a * .4); } } void up; return on; },
    dispose() { clear(); list = []; },
  };
};
