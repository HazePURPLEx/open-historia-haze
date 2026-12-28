/*! Open Historia — rock and metal as large as a mountain, and the light and dust that things leave behind © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What the comets, the Long Stone and the rest of the weapons of 28 December share. Kit: works/real/kit.js.
import * as THREE from "three";
import { ADDED, NOISE, OVER, plain, SEEN, VERTEX } from "../../works/real/kit.js";

// A lump: a ball pushed in and out by `grain` (three sizes of it), then drawn out to `size` along each way. Pits where something has hit it.
export const lump = (dice, size, grain = [0.3, 0.12, 0.04], fine = 48, pits = 14) => {
  const g = new THREE.SphereGeometry(1, fine * 2, fine), p = g.attributes.position, v = new THREE.Vector3(), waves = grain.map((much, n) => ({ much, by: 1.7 * 2.6 ** n, at: [dice() * 20, dice() * 20, dice() * 20] })), holes = Array.from({ length: pits }, () => ({ at: new THREE.Vector3(dice() - 0.5, dice() - 0.5, dice() - 0.5).normalize(), r: 0.1 + 0.28 * dice() ** 2 }));
  for (let n = 0; n < p.count; n += 1) {
    v.fromBufferAttribute(p, n).normalize(); let out = 1; for (const { much, by, at } of waves) out += much * (Math.sin(v.x * by * 2 + at[0]) * Math.sin(v.y * by * 1.7 + at[1] + v.z) + Math.sin(v.z * by * 1.9 + at[2]) * Math.cos(v.x * by * 1.3 - at[1] + v.y * by)) * 0.5;
    for (const { at, r } of holes) { const d = v.distanceTo(at) / r; if (d < 1.35) out += r * (d < 1 ? 0.42 * (d * d - 0.8) : 0.24 * (1.35 - d)); }
    p.setXYZ(n, v.x * out * size[0], v.y * out * size[1], v.z * out * size[2]);
  }
  g.computeVertexNormals(); return g;
};
// Its ground. `paint`, `other`: two colours it is mixed of; `shine`: how much of it is bare metal; `ice`: how much lies open where the sun is.
export const ground = (all, { paint = [0.2, 0.18, 0.16], other = [0.09, 0.085, 0.08], shine = 0, ice = 0, by = 3 } = {}) => new THREE.ShaderMaterial({
  ...OVER, vertexShader: VERTEX, uniforms: { ...all, paint: { value: new THREE.Vector3(...paint) }, other: { value: new THREE.Vector3(...other) }, how: { value: new THREE.Vector3(shine, ice, by) } },
  fragmentShader: `precision highp float; varying vec3 o, p, n, m, heart; uniform vec3 sun, tint, eye, paint, other, how; uniform float much; ${NOISE} ${SEEN}
  void main() { vec3 f = normalize(n), v = normalize(eye - p), q = o * how.z; float a = cloudy(q * 2., 6), b = cloudy(q * 7. + 9., 5), e = .012 / how.z; vec3 r = q * 6.; float h = cloudy(r, 5); vec3 slope = vec3(cloudy(r + vec3(.12, 0., 0.), 5) - h, cloudy(r + vec3(0., .12, 0.), 5) - h, cloudy(r + vec3(0., 0., .12), 5) - h); f = normalize(f - slope * 3.2);
    float bare = how.x * smoothstep(.42, .6, a * .6 + b * .4), white = how.y * smoothstep(.5, .62, a), nl = max(dot(f, sun), 0.); vec3 c = mix(paint, other, smoothstep(.35, .65, b)) * (.7 + .6 * h); c = mix(c, vec3(.5, .47, .43) * (.7 + .5 * h), bare); c = mix(c, vec3(.62, .72, .8), white);
    vec3 w = normalize(sun + v); float k = pow(max(dot(f, w), 0.), mix(9., 46., bare)) * (.05 + 1.5 * bare + .25 * white); vec3 light = c * tint * nl * 2.1 + mix(vec3(1.), c * 1.8, bare) * tint * k * step(0., dot(n, sun)) + c * vec3(.05, .06, .08) + e * 0.;
    gl_FragColor = vec4(seenAs(light) * much, much); }`,
});
// A long flame or a tail of dust, always broadside to him: from `at` along `way` (or away from the star, where there is none), `long` and `wide` at its end, `hot` how bright its heart is.
export const plume = (all, rows, { hue = [0.4, 0.62, 1], heart = [1, 1, 1], speed = 1, spread = 1, soft = 1, drive = "1." } = {}) => {
  const g = new THREE.InstancedBufferGeometry(), flat = new THREE.PlaneGeometry(2, 1, 1, 12); flat.translate(0, 0.5, 0); g.index = flat.index; g.setAttribute("position", flat.attributes.position); const put = (name, n, of) => g.setAttribute(name, new THREE.InstancedBufferAttribute(Float32Array.from(rows.flatMap(of)), n)); put("at", 3, (one) => one.at); put("way", 3, (one) => one.way || [0, 0, 0]); put("big", 4, (one) => [one.long, one.wide, one.from ?? one.wide * 0.3, one.hot ?? 1]); g.instanceCount = rows.length;
  return plain(g, new THREE.ShaderMaterial({ ...ADDED, side: THREE.DoubleSide, uniforms: { ...all, hue: { value: new THREE.Vector3(...hue) }, inner: { value: new THREE.Vector3(...heart) } }, vertexShader: `attribute vec3 at, way; attribute vec4 big; uniform vec3 eye, sun; varying vec2 q; varying float id, hot; void main() { q = position.xy; id = at.x * 7. + at.y * 13. + at.z * 3.; hot = big.w; float k = length(modelMatrix[0].xyz); vec3 a = (modelMatrix * vec4(at, 1.)).xyz, d = dot(way, way) > 0. ? normalize(mat3(modelMatrix) * way) : -normalize(sun + vec3(0., 0., -.35)), side = normalize(cross(d, eye - a)); vec3 w = a + d * q.y * big.x * k + side * q.x * mix(big.z, big.y, pow(q.y, .8)) * k; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }`,
    fragmentShader: `precision highp float; varying vec2 q; varying float id, hot; uniform vec3 hue, inner; uniform float much, seconds; ${NOISE} void main() { float x = abs(q.x), y = q.y, n = cloudy(vec3(q.x * 2.4 * ${spread.toFixed(2)}, y * 5. - seconds * ${(0.5 * speed).toFixed(3)}, id), 4), core = exp(-x * x * 26.) * exp(-y * 7.), a = exp(-x * x * ${(4 / soft).toFixed(2)}) * smoothstep(1., .55, x) * pow(1. - y, 1.6) * (.35 + 1.1 * n) * smoothstep(0., .015, y); gl_FragColor = vec4((hue * a * .7 + inner * core * 1.3) * hot * (${drive}) * much, 0.); }` }));
};
