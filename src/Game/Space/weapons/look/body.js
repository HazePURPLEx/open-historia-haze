/*! Open Historia — gun towers out of a model somebody found © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The files are made by scripts/space-age/weapon-bodies/body.py. They are painted in the kit's own light (works/real/kit.js), so that they stand beside
// what is made of plates, with the same decks and lit windows from near by. They are there as soon as their files are, and are fetched once.
import * as THREE from "three";
import { hull, many } from "../../works/real/kit.js";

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
export const bodyReady = (kind) => (["moon", "rookery"].includes(kind) ? fetchOne("tower") : Promise.resolve());

const texture = (image, own, look = THREE.NoColorSpace) => { const one = new THREE.Texture(image); one.flipY = false; one.colorSpace = look; one.minFilter = THREE.LinearMipmapLinearFilter; one.anisotropy = 8; one.wrapS = one.wrapT = THREE.RepeatWrapping; one.needsUpdate = true; own.push(one); return one; };
// Which way it faces, by its picture: a turn of the face it lies on, found from how the picture runs over the screen.
const FACING = "vec3 facing(vec2 at, vec3 way) { vec2 s = at * 2. - 1.; vec3 a = dFdx(w_), b = dFdy(w_); vec2 u = dFdx(uv_), v = dFdy(uv_); vec3 x = cross(b, way), y = cross(way, a), t = x * u.x + y * v.x, d = x * u.y + y * v.y; float big = max(dot(t, t), dot(d, d)); if (big < 1e-20) return way; big = inversesqrt(big); return normalize(t * big * s.x - d * big * s.y + way * sqrt(max(.04, 1. - dot(s, s)))); }";
// (Where it was cut open there is no picture: bare dark works, which the fire inside lights up.)
const PAINT = "vec3 c_ = texture2D(colour, uv_).rgb, k_ = texture2D(make, uv_).rgb, s_ = texture2D(face, uv_).rgb; if (cut_in > .5) { c *= .7; } else { c = .42 * (1. - exp(-(c_ * lift + .012) / .42)) * mix(.4, 1., s_.b); rough = clamp(k_.g * .85, .2, 1.); f = facing(s_.rg, f); own += c * vec3(.10, .13, .18) * pale + c * vec3(.35, .5, .8) * pow(1. - max(0., dot(f, v)), 3.) + c_ * k_.r * shines; }";

const painted = (all, pictures, own, { metres, lift, pale = 1, shines = 2.4 }) => {
  const m = hull(all, { paint: [0.1, 0.105, 0.12], rough: 0.45, metal: 0.35, plates: metres ? 26 : 34, seams: metres ? 0.25 : 0.1, lamps: metres ? 0 : 1.2, grow: "0.", more: PAINT, uniforms: { colour: { value: texture(pictures.colour, own, THREE.SRGBColorSpace) }, make: { value: texture(pictures.make, own) }, face: { value: texture(pictures.face, own) }, lift: { value: lift }, pale: { value: pale }, shines: { value: shines } } });
  m.vertexShader = m.vertexShader.replace("void main() {", "attribute float cut; varying float cut_in; varying vec2 uv_; varying vec3 w_; void main() { cut_in = cut; uv_ = uv;").replace("p = w.xyz;", "p = w.xyz; w_ = mat3(modelMatrix) * at.xyz;"); m.fragmentShader = m.fragmentShader.replace("void main() {", `varying float cut_in; varying vec2 uv_; varying vec3 w_; uniform sampler2D colour, make, face; uniform float lift, pale, shines; ${FACING} void main() {`); return m;
};
const shapeOf = (one) => { const shape = new THREE.BufferGeometry(); for (const [what, from, size] of [["position", one.places.slice(), 3], ["normal", one.normals.slice(), 3], ["uv", one.uv, 2], ["cut", one.cut, 1]]) shape.setAttribute(what, new THREE.BufferAttribute(from, size)); shape.setIndex(new THREE.BufferAttribute(one.corners, 1)); return shape; };
const filled = (file, fill) => { const now = had.get(file); if (now) fill(now); else if (typeof createImageBitmap === "function") fetchOne(file).then(fill).catch((error) => console.warn("[weapon]", file, error)); };

/** Gun towers (the Neon Siege Turret, Meshy community, CC0) standing on a weapon. `rows`: [{ at, way: which way is up there, spin, size }]. Gives { group, dispose }. */
export const createTowers = ({ decks: _, ...all }, rows, { order = () => {} } = {}) => {
  const group = new THREE.Group(), own = []; let gone = false;
  filled("tower", ({ parts, pictures }) => { if (gone) return; const shape = shapeOf(parts.hull); shape.computeBoundingBox(); shape.translate(0, -shape.boundingBox.min.y, 0); group.add(many(shape, painted(all, pictures, own, { metres: 0, lift: 1.7, shines: 0.7 }), rows)); order(); });
  return { group, dispose: () => { gone = true; for (const one of own) one.dispose(); } };
};
/** A weapon with parts that may come later than the rest (`later`: each with a `dispose`), and take their place among them then. `made(order)` makes it. */
export const comesLater = (made) => { let last = null, work = null; const { work: one, later } = made(() => last && work.order(...last)); work = one; const { order, dispose } = work; work.order = (...all) => { last = all; order(...all); }; work.dispose = () => { for (const each of later) each.dispose(); dispose(); }; return work; };
