/*! Open Historia — a sky with depth: the Milky Way, its dust, and clouds of glowing gas © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// All of it is worked out once, on the six sides of a box, so that in flight it costs no more than one picture laid behind everything. The stars are points of their own,
// thick along the band and thin away from it, so that they stay sharp.
import * as THREE from "three";
import { sameDice } from "../../../../runtime/space/age/galaxyShape.js";
import { ADDED, LOOPED } from "../../works/real/kit.js";
import { screenReady } from "../../zoom/madeReady.js";

const FAR = 9000, V = (x, y, z) => new THREE.Vector3(x, y, z);
// Which way the band lies and where its bright middle is: as seen from the Earth's path (the galaxy's north at longitude 180, latitude 30; its middle at 267, -5.5).
export const BAND = V(-0.867, 0.497, -0.013).normalize(), HEART = V(-0.052, -0.096, 0.994).normalize();
// Clouds of gas: which way, how wide (radians), colour of its body, colour of its heart, how bright.
export const CLOUDS = Object.freeze([
  { at: [0.35, -0.62, -0.7], wide: 0.34, body: [0.75, 0.13, 0.1], heart: [0.35, 0.75, 0.72], much: 0.9 },
  { at: [-0.35, 0.05, 0.94], wide: 0.3, body: [0.8, 0.22, 0.12], heart: [1, 0.72, 0.42], much: 0.8 },
  { at: [0.72, 0.62, 0.3], wide: 0.24, body: [0.16, 0.42, 0.62], heart: [0.7, 0.9, 1], much: 0.55 },
  { at: [-0.72, -0.3, -0.62], wide: 0.4, body: [0.62, 0.2, 0.08], heart: [0.28, 0.6, 0.62], much: 0.65 },
  { at: [0.5, 0.75, -0.42], wide: 0.2, body: [0.7, 0.12, 0.12], heart: [0.9, 0.55, 0.4], much: 0.6 },
]);
const SKY = `precision highp float; varying vec3 d; uniform vec3 band, heart; uniform float glory; uniform vec4 cloudAt[5]; uniform vec4 cloudBody[5]; uniform vec3 cloudHeart[5]; ${LOOPED}
  float ridge(vec3 p, int turns) { float sum = 0., by = .5; for (int n = 0; n < 7; n++) { if (n >= turns) break; sum += (1. - abs(wave(p) * 2. - 1.)) * by; by *= .5; p = p * 2.1 + 9.7; } return sum; }
  void main() { vec3 n = normalize(d); float up = dot(n, band), in_ = dot(n, heart); vec3 bend = vec3(cloudy(n * 2.3, 4), cloudy(n * 2.3 + 7., 4), cloudy(n * 2.3 + 13., 4)) - .5;
    // The band: wide and golden round its middle, thinner and bluer the other way, with its light broken up into clouds of stars.
    float b = up + bend.x * .10, near = smoothstep(-.4, 1., in_), wide = mix(.085, .17, near * near), body = exp(-pow(abs(b) / wide, 1.35)), bulge = exp(-pow(acos(clamp(in_, -1., 1.)) / .36, 1.7)) * exp(-pow(abs(b) / .19, 2.));
    float grain = pow(cloudy(n * 23. + bend * 4., 6), 1.6) * 1.9, fine = .55 + .9 * cloudy(n * 90., 4); vec3 c = mix(vec3(.30, .36, .48), vec3(.86, .66, .44), near) * body * grain * fine * mix(.16, .42, near) + vec3(1., .78, .5) * bulge * (.5 + .5 * grain) * .5;
    // Its dust: long dark rifts down the middle, and wisps that hang out of them.
    float rift = smoothstep(.62, .93, ridge(n * vec3(4.2) + bend * 2.6, 6)) * exp(-pow((b + (bend.y) * .10) / (wide * .62), 2.)), wisps = smoothstep(.5, .78, cloudy(n * 7. + bend * 5. + 3., 6)) * exp(-pow(b / (wide * 1.3), 2.)); c *= 1. - .93 * rift; c *= 1. - .62 * wisps; c = mix(c, c * vec3(1., .72, .5), clamp(rift + wisps, 0., 1.) * .5);
    // Thin gas nearly everywhere, so that no part of it is only black.
    float veil = smoothstep(.42, .9, cloudy(n * 1.7 + bend * 2.2 + 31., 6)); c += mix(vec3(.05, .021, .014), vec3(.012, .026, .034), smoothstep(.4, .6, cloudy(n * 1.1 + 20., 3))) * veil * .8;
    for (int k = 0; k < 5 + still; k++) { float off = acos(clamp(dot(n, cloudAt[k].xyz), -1., 1.)) / cloudAt[k].w; if (off > 1.6) continue; float seed = float(k) * 5.3; vec3 q = n * (3.4 / cloudAt[k].w) * .55 + seed, w = vec3(cloudy(q, 5), cloudy(q + 5.2, 5), cloudy(q + 9.1, 5)) - .5; float gas = cloudy(q * 1.3 + w * 2.8, 8), threads = pow(ridge(q * 1.9 + w * 3.4, 7), 3.), hole = smoothstep(.46, .66, cloudy(q * 1.1 + w * 2.2 + 17., 6)), edge = smoothstep(1.45, .1, off + (gas - .5) * 1.5);
      float bright = edge * (smoothstep(.36, .8, gas) * .55 + threads * .5) * (1. - .82 * hole); float core = exp(-off * off * 5.) * (.35 + threads); c += (cloudBody[k].rgb * bright + cloudHeart[k] * (core * .55 + bright * bright * .7)) * cloudBody[k].w * .42 * glory; c *= 1. - .45 * hole * edge; }
    gl_FragColor = vec4(c, 1.); }`;

/** As earth.js createSky, `bare`: what is too far off to come nearer. `glory`: how bright the clouds of gas are (1, or more at a star that lies in one). `side`: how many points a side of the box has. `waits`: the box is only painted by `ready()`, once the graphics card has what paints it, or else as it is first `set`. */
export const createHeavens = (renderer, { glory = 1, side = 1536, clouds = CLOUDS, many = 26000, waits = false } = {}) => {
  const group = new THREE.Group(), own = [], keep = (one) => { own.push(one); return one; }, dice = sameDice(177), box = keep(new THREE.BoxGeometry(1, 1, 1));
  const uniforms = { band: { value: BAND }, heart: { value: HEART }, glory: { value: glory }, cloudAt: { value: clouds.map(({ at, wide }) => new THREE.Vector4(...V(...at).normalize().toArray(), wide)) }, cloudBody: { value: clouds.map(({ body, much }) => new THREE.Vector4(...body, much)) }, cloudHeart: { value: clouds.map(({ heart }) => V(...heart)) } };
  const target = new THREE.WebGLCubeRenderTarget(side, { type: THREE.HalfFloatType, generateMipmaps: false }), room = new THREE.Scene(); room.add(new THREE.Mesh(box, keep(new THREE.ShaderMaterial({ side: THREE.BackSide, depthTest: false, depthWrite: false, uniforms, vertexShader: "varying vec3 d; void main() { d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }", fragmentShader: SKY }))));
  const sides = new THREE.CubeCamera(0.1, 10, target); let painted = false, gone = false; const paint = () => { if (painted || gone) return; painted = true; sides.update(renderer, room); }; if (!waits) paint();
  const back = new THREE.Mesh(box, keep(new THREE.ShaderMaterial({ side: THREE.BackSide, depthTest: false, depthWrite: false, uniforms: { all: { value: target.texture }, much: { value: 1 } }, vertexShader: "varying vec3 d; void main() { d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }", fragmentShader: `varying vec3 d; uniform samplerCube all; uniform float much; ${LOOPED} void main() { vec3 c = textureCube(all, vec3(-d.x, d.yz)).rgb * much; c = 1. - exp(-c * 1.5); gl_FragColor = vec4(c + (dice(vec3(gl_FragCoord.xy, 1.)) - .5) / 255., 1.); }` }))); back.scale.setScalar(FAR); back.renderOrder = -10; group.add(back);
  const at = new Float32Array(many * 3), tint = new Float32Array(many * 3), size = new Float32Array(many), n = V(0, 0, 0); let k = 0; while (k < many) { const z = dice() * 2 - 1, a = dice() * Math.PI * 2, r = Math.sqrt(1 - z * z); n.set(r * Math.cos(a), z, r * Math.sin(a)); const b = Math.abs(n.dot(BAND)); if (dice() > 0.16 + 0.84 * Math.exp(-((b / 0.17) ** 1.4))) continue; const warm = dice(), big = dice() ** 10; n.multiplyScalar(FAR * 0.5).toArray(at, k * 3); tint.set(warm < 0.45 ? [0.7, 0.82, 1] : warm < 0.8 ? [1, 0.96, 0.88] : [1, 0.72, 0.46], k * 3); size[k] = 0.05 + 0.5 * dice() ** 4 + 2.4 * big; k += 1; }
  const g = keep(new THREE.BufferGeometry()); g.setAttribute("position", new THREE.BufferAttribute(at, 3)); g.setAttribute("tint", new THREE.BufferAttribute(tint, 3)); g.setAttribute("size", new THREE.BufferAttribute(size, 1));
  const m = keep(new THREE.ShaderMaterial({ ...ADDED, depthTest: false, uniforms: { ratio: { value: 1 }, much: { value: 1 } }, vertexShader: "attribute vec3 tint; attribute float size; uniform float ratio, much; varying vec3 c; varying float s; void main() { c = tint * min(1.3, size * 1.15) * much; s = size; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); gl_PointSize = (1.25 + min(5.5, size * 2.6)) * ratio; }", fragmentShader: "varying vec3 c; varying float s; void main() { float d = length(gl_PointCoord - .5) * 2.; if (d > 1.) discard; float a = mix(smoothstep(1., .1, d), exp(-d * d * 22.) * 1.6 + exp(-d * 4.5) * .5, smoothstep(.7, 1.6, s)) * smoothstep(1., .8, d); gl_FragColor = vec4(mix(c, vec3(1.), exp(-d * d * 40.) * .5 * step(.8, s) * step(.5, c.g + c.r)) * a, 0.); }" })), stars = new THREE.Points(g, m); stars.frustumCulled = false; stars.renderOrder = -9; group.add(stars);
  return { group, ready: async () => { if (!painted) await screenReady(renderer, room, sides, { gone: () => gone }); paint(); }, set: ({ eye, ratio, drawn = 0 }) => { paint(); group.position.copy(eye); m.uniforms.much.value = 1 - 0.85 * drawn; m.uniforms.ratio.value = ratio; }, dispose: () => { gone = true; for (const one of own) one.dispose(); target.dispose(); } };
};
