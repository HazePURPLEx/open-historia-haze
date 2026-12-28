/*! Open Historia — a superweapon's body out of a model somebody found © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The files are made by scripts/space-age/weapon-bodies/body.py; which weapon wears which is said in ../bodies.js. It is painted in the kit's own light (works/real/kit.js), so that it stands beside
// what is made of plates, with the same decks and lit windows from near by. It fills up as soon as its files are there, and is fetched once.
import * as THREE from "three";
import { BOX, hull, lights, many, plain } from "../../works/real/kit.js";
import { sameDice } from "../../../../runtime/space/age/galaxyShape.js";
import { BODIES } from "../bodies.js";

const FOLDER = `${import.meta.env?.BASE_URL || "/"}space-age/weapons/`, had = new Map(), going = new Map();

/** { sides, parts: { name: { places, normals, uv, cut, corners } } } out of the .bin, `cut`: 1 where it was cut open. */
export const readBody = (buffer) => {
  const view = new DataView(buffer), head = view.getUint32(0, true), told = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 4, head))), start = 4 + head, parts = {};
  for (const [name, { at, points, corners }] of Object.entries(told.parts)) {
    const one = { places: new Float32Array(points * 3), normals: new Float32Array(points * 3), uv: new Float32Array(points * 2), cut: new Float32Array(points) };
    for (let n = 0, from = start + at; n < points; n += 1, from += 18) {
      for (let k = 0; k < 3; k += 1) { one.places[n * 3 + k] = (view.getInt16(from + k * 2, true) / 32767) * told.big; one.normals[n * 3 + k] = view.getInt8(from + 6 + k) / 127; }
      one.cut[n] = view.getInt8(from + 9); one.uv[n * 2] = view.getUint16(from + 10, true) / 65535; one.uv[n * 2 + 1] = 1 - view.getUint16(from + 12, true) / 65535;
    }
    const end = start + at + points * 18; one.corners = new Uint32Array(buffer.slice(end, end + corners * 4)); parts[name] = one;
  }
  return { sides: told.sides, parts };
};
const fetched = async (name) => { const answer = await fetch(`${FOLDER}${name}`); if (!answer.ok) throw new Error(`${name}: ${answer.status}`); return answer; };
const picture = async (name) => createImageBitmap(await (await fetched(name)).blob(), { colorSpaceConversion: "none", premultiplyAlpha: "none" });
const fetchOne = (key) => { if (!going.has(key)) going.set(key, Promise.all([fetched(`${key}.bin`).then((one) => one.arrayBuffer()), picture(`${key}-colour.webp`), picture(`${key}-make.webp`), picture(`${key}-face.webp`)]).then(([buffer, colour, make, face]) => { const one = { ...readBody(buffer), pictures: { colour, make, face } }; had.set(key, one); return one; }).catch((error) => { going.delete(key); throw error; })); return going.get(key); };
/** For whoever has to have it whole at once (a picture of it). */
export const bodyReady = (kind) => (BODIES[kind] ? fetchOne(BODIES[kind].file) : ["moon", "rookery"].includes(kind) ? fetchOne("tower") : Promise.resolve());

const texture = (image, own, look = THREE.NoColorSpace) => { const one = new THREE.Texture(image); one.flipY = false; one.colorSpace = look; one.minFilter = THREE.LinearMipmapLinearFilter; one.anisotropy = 8; one.wrapS = one.wrapT = THREE.RepeatWrapping; one.needsUpdate = true; own.push(one); return one; };
// Which way it faces, by its picture: a turn of the face it lies on, found from how the picture runs over the screen.
const FACING = "vec3 facing(vec2 at, vec3 way) { vec2 s = at * 2. - 1.; vec3 a = dFdx(w_), b = dFdy(w_); vec2 u = dFdx(uv_), v = dFdy(uv_); vec3 x = cross(b, way), y = cross(way, a), t = x * u.x + y * v.x, d = x * u.y + y * v.y; float big = max(dot(t, t), dot(d, d)); if (big < 1e-20) return way; big = inversesqrt(big); return normalize(t * big * s.x - d * big * s.y + way * sqrt(max(.04, 1. - dot(s, s)))); }";
// (Where it was cut open there is no picture: bare dark works, which the fire inside lights up.)
const PAINT = "vec3 c_ = texture2D(colour, uv_).rgb, k_ = texture2D(make, uv_).rgb, s_ = texture2D(face, uv_).rgb; if (cut_in > .5) { c *= .7; } else { c = .42 * (1. - exp(-(c_ * lift + .012) / .42)) * mix(.4, 1., s_.b); rough = clamp(k_.g * .85, .2, 1.); f = facing(s_.rg, f); own += c * vec3(.10, .13, .18) * pale + c * vec3(.35, .5, .8) * pow(1. - max(0., dot(f, v)), 3.) + c_ * k_.r * shines; }";

const painted = (all, pictures, own, { metres, lift, pale = 1, shines = 2.4, more = "", head = "", uniforms = {} }) => {
  const m = hull(all, { paint: [0.1, 0.105, 0.12], rough: 0.45, metal: 0.35, plates: metres ? 26 : 34, seams: metres ? 0.25 : 0.1, lamps: metres ? 0 : 1.2, grow: "0.", more: `${PAINT} ${more}`, uniforms: { ...uniforms, colour: { value: texture(pictures.colour, own, THREE.SRGBColorSpace) }, make: { value: texture(pictures.make, own) }, face: { value: texture(pictures.face, own) }, lift: { value: lift }, pale: { value: pale }, shines: { value: shines } } });
  m.vertexShader = m.vertexShader.replace("void main() {", "attribute float cut; varying float cut_in; varying vec2 uv_; varying vec3 w_; void main() { cut_in = cut; uv_ = uv;").replace("p = w.xyz;", "p = w.xyz; w_ = mat3(modelMatrix) * at.xyz;"); m.fragmentShader = m.fragmentShader.replace("void main() {", `varying float cut_in; varying vec2 uv_; varying vec3 w_; uniform sampler2D colour, make, face; uniform float lift, pale, shines; ${FACING} ${head} void main() {`); return m;
};
const shapeOf = (one) => { const shape = new THREE.BufferGeometry(); for (const [what, from, size] of [["position", one.places.slice(), 3], ["normal", one.normals.slice(), 3], ["uv", one.uv, 2], ["cut", one.cut, 1]]) shape.setAttribute(what, new THREE.BufferAttribute(from, size)); shape.setIndex(new THREE.BufferAttribute(one.corners, 1)); return shape; };
const filled = (file, fill) => { const now = had.get(file); if (now) fill(now); else if (typeof createImageBitmap === "function") fetchOne(file).then(fill).catch((error) => console.warn("[weapon]", file, error)); };

// What stands on the walls it was cut open to: ribs, pipes and boxes, thickest where the wall is broad. They lie along the weapon's length (its y), on the walls that face its middle.
const worksOn = (shape, dice, most) => {
  const { position, normal, cut } = shape.attributes, { array } = shape.index, walls = [], A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3(), N = new THREE.Vector3(), S = new THREE.Vector3(), U = new THREE.Vector3(0, 1, 0), edges = new Map(); let whole = 0;
  for (let n = 0; n < array.length; n += 3) { const [a, b, c] = [array[n], array[n + 1], array[n + 2]]; if (cut.getX(a) + cut.getX(b) + cut.getX(c) < 3) continue; A.fromBufferAttribute(position, a); B.fromBufferAttribute(position, b).sub(A); C.fromBufferAttribute(position, c).sub(A); whole += N.crossVectors(B, C).length(); walls.push([n, whole]); for (const k of [a, b, c]) { const row = Math.floor(position.getY(k) * 12), had = edges.get(row) || [9, -9]; edges.set(row, [Math.min(had[0], position.getZ(k)), Math.max(had[1], position.getZ(k))]); } }
  const rows = []; if (!whole) return rows;
  for (let n = 0; n < most; n += 1) {
    const at = dice() * whole; let low = 0, high = walls.length - 1; while (low < high) { const mid = (low + high) >> 1; if (walls[mid][1] < at) low = mid + 1; else high = mid; }
    const k = walls[low][0], u = Math.sqrt(dice()), w = dice(); A.fromBufferAttribute(position, array[k]).multiplyScalar(1 - u).addScaledVector(B.fromBufferAttribute(position, array[k + 1]), u * (1 - w)).addScaledVector(C.fromBufferAttribute(position, array[k + 2]), u * w); N.fromBufferAttribute(normal, array[k]).normalize(); if (Math.abs(N.x) < 0.7) continue; N.set(Math.sign(N.x), 0, 0);
    // (Well inside the wall's own edges: nothing sticks out past the hull.)
    const [from, to] = edges.get(Math.floor(A.y * 12)) || [0, 0], wide = to - from; if (A.z < from + wide * 0.17 || A.z > to - wide * 0.17) continue;
   
    S.crossVectors(U, N).normalize(); const turn = new THREE.Euler().setFromRotationMatrix(new THREE.Matrix4().makeBasis(S, B.crossVectors(N, S), N)), pipe = dice() < 0.3, rib = !pipe && dice() < 0.25, small = Math.min(wide * 0.12, 0.01 + 0.035 * dice() ** 2); rows.push({ at: A.toArray(), turn: [turn.x, turn.y, turn.z], size: pipe ? [0.009, 0.1 + 0.16 * dice(), 0.02] : rib ? [wide * 0.24, 0.012, 0.026] : [small, small * (0.6 + 1.8 * dice()), 0.01 + 0.022 * dice()] });
  }
  return rows;
};

/** `all`: what the weapon's parts share (kit.js). `more`, `uniforms`: GLSL the weapon adds to its light. Gives { group, open(0 to 1), dispose }. */
export const createBody = (kind, all, { metres = 0, more = "", head = "", uniforms = {}, order = () => {} } = {}) => {
  const { file, long, at, along, up, lift, opens = {}, engines = [] } = BODIES[kind], group = new THREE.Group(), moving = [], own = []; let gone = false, how = 0;
  const X = new THREE.Vector3(...along), Y = new THREE.Vector3(...up), frame = new THREE.Matrix4().makeBasis(X, Y, X.clone().cross(Y)).scale(new THREE.Vector3(long, long, long)).setPosition(...at);
  const open = (much) => { how = much; for (const { g, about, slides, turns } of moving) { g.position.set(...about.map((v, n) => v + slides[n] * much)); g.rotation.set(...turns.map((v) => v * much)); } };
  const fill = ({ parts, pictures }) => {
    if (gone) return;
    const m = painted(all, pictures, own, { metres, lift: metres ? lift : lift * 1.35, pale: metres ? 1 : 8, shines: metres ? 2.4 : 5, more, head, uniforms }); // (Small on the map, it must still stand out against the dark.)
    const dice = sameDice(61), v = new THREE.Vector3();
    for (const [name, one] of Object.entries(parts)) {
      const shape = shapeOf(one); shape.applyMatrix4(frame);
      const move = opens[name], g = new THREE.Group(); if (move) { shape.translate(...move.about.map((n) => -n)); moving.push({ g, ...move }); }
      // (From near by small lights stand all over it, and red ones on what sticks up.)
      const inside = move ? worksOn(shape, dice, 1500) : []; if (inside.length) { const works = hull(all, { paint: [0.13, 0.135, 0.15], rough: 0.4, metal: 0.55, plates: 40, seams: 0.6, lamps: metres ? 0 : 1, grow: "0.", more, uniforms }); works.fragmentShader = works.fragmentShader.replace("void main() {", `${head} void main() {`); g.add(many(BOX(), works, inside)); }
      const lamps = [], { array } = shape.attributes.position, count = array.length / 3; if (metres) for (let n = 0; n < 420; n += 1) { const k = Math.floor(dice() * count); if (one.cut[k]) continue; v.fromArray(array, k * 3).addScaledVector(new THREE.Vector3().fromArray(shape.attributes.normal.array, k * 3), 0.004); const red = n % 28 === 0; lamps.push({ at: v.toArray(), size: red ? 0.03 : 0.011, tint: red ? [1, 0.2, 0.08] : [1, 0.82, 0.58] }); }
      g.add(plain(shape, m)); if (lamps.length) g.add(lights(all, lamps)); group.add(g);
    }
    if (engines.length) group.add(lights(all, engines.map(([x, y, z, size]) => ({ at: [x, y, z], size, tint: [1, 0.5, 0.2] }))));
    open(how); order();
  };
  filled(file, fill);
  return { group, open, dispose: () => { gone = true; for (const one of own) one.dispose(); } };
};

/** Gun towers (the Neon Siege Turret, Meshy community, CC0) standing on a weapon. `rows`: [{ at, way: which way is up there, spin, size }]. Gives { group, dispose }. */
export const createTowers = ({ decks: _, ...all }, rows, { order = () => {} } = {}) => {
  const group = new THREE.Group(), own = []; let gone = false;
  filled("tower", ({ parts, pictures }) => { if (gone) return; const shape = shapeOf(parts.hull); shape.computeBoundingBox(); shape.translate(0, -shape.boundingBox.min.y, 0); group.add(many(shape, painted(all, pictures, own, { metres: 0, lift: 1.7, shines: 0.7 }), rows)); order(); });
  return { group, dispose: () => { gone = true; for (const one of own) one.dispose(); } };
};
/** A weapon with parts that may come later than the rest (`later`: each with a `dispose`), and take their place among them then. `made(order)` makes it. */
export const comesLater = (made) => { let last = null, work = null; const { work: one, later } = made(() => last && work.order(...last)); work = one; const { order, dispose } = work; work.order = (...all) => { last = all; order(...all); }; work.dispose = () => { for (const each of later) each.dispose(); dispose(); }; return work; };
