/*! Open Historia — the stations made after a model © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Made light by scripts/space-age/stations/make.mjs out of the models the owner picked (docs/integration/space-stations/README.md), in public/space-age/stations/. In metres: the axis of the ring along z, up; its middle at 0.
// Lit as the ships he flies are (fly/ships.js): its own pictures give the paint, and fine plates and lit windows are laid over them, so that it bears being flown up to.
import * as THREE from "three";

const FROM = `${import.meta.env?.BASE_URL || "/"}space-age/stations/`, models = new Map(), PICTURES = ["skin", "rough", "bumps"];
const pictureOf = async (name) => { const map = await new THREE.TextureLoader().loadAsync(`${FROM}${name}.webp`); map.flipY = false; map.anisotropy = 8; return map; };
const read = (file) => {
  const long = new DataView(file).getUint32(0, true), { reach, parts } = JSON.parse(new TextDecoder().decode(new Uint8Array(file, 4, long))), from = 4 + long;
  return parts.map(({ level, turns, points, corners, at, way, spot, order }) => {
    const shape = new THREE.BufferGeometry(), whole = new Int16Array(file, from + at, points * 3), places = new Float32Array(points * 3); for (let n = 0; n < whole.length; n += 1) places[n] = (whole[n] / 32767) * reach;
    const ways = new THREE.InterleavedBuffer(new Int8Array(file, from + way, points * 4), 4); shape.setAttribute("position", new THREE.BufferAttribute(places, 3)); shape.setAttribute("normal", new THREE.InterleavedBufferAttribute(ways, 3, 0, true)); shape.setAttribute("uv", new THREE.BufferAttribute(new Uint16Array(file, from + spot, points * 2), 2, true)); shape.setIndex(new THREE.BufferAttribute(new Uint32Array(file, from + order, corners), 1));
    return { level, turns, shape };
  });
};
/** The model of a size, read once: { parts: [{ level: 0 near or 1 far, turns, shape }], skin, rough, bumps }. */
export const modelOf = (size) => {
  if (!models.has(size)) { const made = { now: null }; made.ready = Promise.all([fetch(`${FROM}${size}.bin`).then((answer) => { if (!answer.ok) throw new Error(`The station: ${answer.status}`); return answer.arrayBuffer(); }), ...PICTURES.map((name) => pictureOf(`${size}-${name}`))]).then(([file, ...maps]) => { made.now = { parts: read(file), ...Object.fromEntries(PICTURES.map((name, n) => [name, maps[n]])) }; return made.now; }); made.ready.catch(() => { models.delete(size); }); models.set(size, made); }
  return models.get(size);
};

/** Waits for the models of these sizes, so that they are there as he comes in sight of them. (Where one can't be read he flies on without it.) */
export const modelsReady = (sizes) => Promise.all([...new Set(sizes)].filter((size) => PAINTS[size]).map((size) => modelOf(size).ready.catch(() => null)));

// What the plates of the ships take from its pictures. `glow`: the light in its windows is a colour of its own; `cells`: 1 where it has wings of solar cells, which have no windows; `gone`: what is left out where he stands in the street himself (look.js).
const lookOf = ({ bright, glow = null, cells = "0." }) => `if (gone.x > 0. && length(o.xy) > gone.y && abs(atan(o.x * sin(gone.z) - o.y * cos(gone.z), o.x * cos(gone.z) + o.y * sin(gone.z))) < gone.x) discard;
  { vec3 s_ = texture2D(skin, uv_).rgb, r_ = texture2D(roughs, uv_).rgb, b_ = texture2D(bumps, uv_).rgb * 2. - 1.; s_ *= s_; float dim_ = dot(s_, vec3(.3, .6, .1));
    vec3 e1 = dFdx(p), e2 = dFdy(p), a2 = cross(e2, f), a1 = cross(f, e1); vec2 u1 = dFdx(uv_), u2 = dFdy(uv_); vec3 t_ = a2 * u1.x + a1 * u2.x, w_ = a2 * u1.y + a1 * u2.y; float k_ = inversesqrt(max(max(dot(t_, t_), dot(w_, w_)), 1e-20)); f = normalize(t_ * k_ * b_.x - w_ * k_ * b_.y + f * b_.z);
    c = s_ * ${bright} * (1. + (tone - .5) * .16 + (small - .5) * .16 * fine) * (1. - .3 * shut); rough = clamp(r_.g * .8 + .12, .2, 1.); float cells_ = ${cells}; lamps_ = smoothstep(.1, .025, dim_) * 1.2 * (1. - cells_); ${glow ? `own += vec3(${glow.join(", ")}) * smoothstep(.035, .16, s_.b - s_.r) * (1. - cells_);` : ""} }`;
export const PAINTS = Object.freeze({ outpost: { bright: "1.3", glow: ["0.16", "0.99", "1.36"], lamp: [0.75, 0.93, 1], cells: "step(abs(o.y), .6) * step(9., length(o.xz))" }, wheel: { bright: "1.15", glow: ["0.16", "0.99", "1.36"], lamp: [0.75, 0.93, 1] }, twin: { bright: "1.75", lamp: [1, 0.78, 0.48] } });
/** The plate a model is made of, for createShip's `paints`. */
export const paintOf = (size) => ({ paint: [0.4, 0.4, 0.4], rough: 0.5, metal: 0.3, plates: 0.09, seams: 0.5, lamps: 20, lamp: PAINTS[size].lamp, more: lookOf(PAINTS[size]) });
/** Gives a plate made of `paintOf` the pictures of its model. `gone`: [half of the angle, from how far out, the way it lies]. */
export const dressed = (material, model, gone = [0, 0, 0]) => {
  Object.assign(material.uniforms, { skin: { value: model.skin }, roughs: { value: model.rough }, bumps: { value: model.bumps }, gone: { value: new THREE.Vector3(...gone) } });
  material.vertexShader = material.vertexShader.replace("void main() {", "varying vec2 uv_; void main() { uv_ = uv;"); material.fragmentShader = material.fragmentShader.replace("varying vec3 o", "varying vec2 uv_; uniform sampler2D skin, roughs, bumps; uniform vec3 gone; varying vec3 o"); material.needsUpdate = true;
};
