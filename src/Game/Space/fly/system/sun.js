/*! Open Historia — the Sun as a ball he can fly up to © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// As wide as it is from wherever he looks: from the Earth the small white disc of earth.js, close by a boiling ball with spots and a ragged edge of fire.
import * as THREE from "three";
import { ADDED, NOISE } from "../../works/real/kit.js";

// Its spots come in pairs, in two belts, as they do on the real one: a large one with a smaller one behind it. [x, y, z, how wide], made once.
const SPOTS = [[-0.42, 0.3, 0.032], [0.12, -0.24, 0.026], [0.55, 0.36, 0.019], [1.35, -0.34, 0.03], [2.1, 0.2, 0.024], [2.9, -0.18, 0.034], [3.7, 0.31, 0.021], [4.5, -0.29, 0.028], [5.3, 0.16, 0.025]].flatMap(([lng, lat, wide], n) => [[lng, lat, wide], [lng - wide * 3.4, lat - Math.sign(lat) * wide * 0.7, wide * 0.62], [lng - wide * 1.8, lat + Math.sign(lat) * wide * (n % 2 ? 1.3 : -1.1), wide * 0.26]]).map(([lng, lat, wide]) => new THREE.Vector4(Math.sin(lng) * Math.cos(lat), Math.sin(lat), Math.cos(lng) * Math.cos(lat), wide));
const BALL = `precision highp float; varying vec3 to; uniform vec3 eye; uniform float seconds, point; uniform vec4 spots[${SPOTS.length}]; ${NOISE}
  vec3 dice3(vec3 p) { p = fract(p * vec3(.1031, .103, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.xxy + p.yxx) * p.zyx); }
  // Soft hills, without the square corners 'wave' has: -1 to 1.
  float hill(vec3 i, vec3 f, vec3 k) { return dot(dice3(i + k) * 2. - 1., f - k); }
  float hills(vec3 p) { vec3 i = floor(p), f = fract(p), u = f * f * f * (f * (f * 6. - 15.) + 10.); return 1.3 * mix(mix(mix(hill(i, f, vec3(0, 0, 0)), hill(i, f, vec3(1, 0, 0)), u.x), mix(hill(i, f, vec3(0, 1, 0)), hill(i, f, vec3(1, 1, 0)), u.x), u.y), mix(mix(hill(i, f, vec3(0, 0, 1)), hill(i, f, vec3(1, 0, 1)), u.x), mix(hill(i, f, vec3(0, 1, 1)), hill(i, f, vec3(1, 1, 1)), u.x), u.y), u.z); }
  float range(vec3 p) { return hills(p) * .55 + hills(p.zxy * 2.1 + 7.7) * .29 + hills(p.yzx * 4.3 + 3.1) * .16; }
  // The cells it boils in: bright in the middle, a darker lane between them, -1 to 1.
  float cells(vec3 p) { vec3 i = floor(p - .5), f = p - i; float one = 9., two = 9.; for (int n = 0; n < 8; n++) { vec3 k = vec3(n & 1, (n >> 1) & 1, (n >> 2) & 1); vec3 way = k + .15 + .7 * dice3(i + k) - f; float far = dot(way, way); if (far < one) { two = one; one = far; } else two = min(two, far); } return smoothstep(.0, .6, sqrt(two) - sqrt(one)) * 1.7 - .8 - .3 * one; }
  // As fine as the picture can show, from wherever he looks, and never finer than they are.
  float boiling(vec3 n, float foot, float t) { float size = clamp(log2(.2 / foot), 6., 10.6), low = floor(size), part = size - low; vec3 off = vec3(t, -t * .7, t * .4); return mix(cells(n * exp2(low) + off), cells((n * exp2(low + 1.)).zxy + off * 1.6), smoothstep(.25, .75, part)); }
  void main() { vec3 d = normalize(to); float b = dot(eye, d), c = dot(eye, eye), hit = b * b - (c - 1.); if (hit < 0.) discard; float far = -b - sqrt(hit); vec3 n = normalize(eye + d * far); float slant = max(0., dot(n, -d)), mid = 1. - smoothstep(.03, .09, point * far);
    float t = seconds * .05, big = range(n * 7. + vec3(t * .05)), veins = range(n * 23. + big * 1.5), fine = boiling(n, point * far, t) * smoothstep(.12, .5, slant), dark = 0., core = 0., live = 0., streak = 0.;
    for (int k = 0; k < ${SPOTS.length}; k++) { vec4 s = spots[k]; float near = dot(n, s.xyz); if (near < .9) continue; vec3 off = n - s.xyz, side = normalize(cross(vec3(0., 1., 0.), s.xyz)), up = cross(s.xyz, side); vec2 q = vec2(dot(off, side), dot(off, up)) / s.w; float r = length(q); live = max(live, exp(-r * r * .05)); if (r > 1.6) continue;
      vec2 w = q / max(r, 1e-3); r *= 1. + .3 * hills(vec3(w * 1.3, float(k) * 3.7)) + .08 * hills(vec3(w * 4., float(k))); float rays = hills(vec3(w * 13., r * 1.1 + float(k))) * .6 + hills(vec3(w * 27., r * 1.7 + float(k))) * .4, ring = 1. - smoothstep(.84, 1.04, r + rays * .16); if (ring > dark) { dark = ring; streak = rays; } core = max(core, 1. - smoothstep(.36, .5, r + rays * .1)); }
    float thread = pow(1. - min(1., abs(veins) * 5.5), 3.), much = smoothstep(.15, .8, live);
    float heat = .3 + .4 * pow(slant, .6) + big * .16 + veins * .1 + fine * .085 * (1. - dark) + thread * (.05 + .3 * much) * (1. - dark); heat = mix(heat, .27 + streak * .16, dark * .85); heat = mix(heat, .02, core * .96);
    vec3 colour = mix(vec3(.13, .018, .002), vec3(.98, .37, .045), smoothstep(0., .44, heat)); colour = mix(colour, vec3(1., .72, .25), smoothstep(.4, .8, heat)); colour = mix(colour, vec3(1., .95, .78), smoothstep(.78, 1.1, heat));
    gl_FragColor = vec4(mix(vec3(1., .97, .9) * 1.4, colour * 1.1, mid), 1.); }`;
const FIRE = `precision highp float; varying vec2 q; uniform float inside, seconds, near; ${NOISE}
  void main() { float r = length(q), high = r / inside - 1., d = (r - inside) / (1. - inside); if (d > 1. || r < inside * .9997) discard; vec2 w = q / max(r, 1e-4); float rays = cloudy(vec3(w * 3.4, high * .7 - seconds * .004), 5), tongues = cloudy(vec3(w * 21., high * 26. - seconds * .02), 4), arches = smoothstep(.56, .74, tongues) * smoothstep(.42, .6, cloudy(vec3(w * 4.5, 3.), 3)) * exp(-high * 34.);
    vec3 close = vec3(.95, .33, .05) * (exp(-high * 26.) * .62 + arches * 1.3) + vec3(1., .62, .3) * exp(-high * 5.) * .3 * (.25 + 1.5 * rays * rays), wide = vec3(1., .5, .16) * exp(-d * 9.) * .55 + vec3(1., .74, .45) * exp(-d * 3.6) * .22; gl_FragColor = vec4(mix(wide, close, near) * smoothstep(1., .55, d), 0.); }`;

/** Gives { ball (`shell`, `solid`, `set`, `dispose`, as fly/planet.js), fire: a flat light round it, and `light({ eye, at, wide, seconds, much })`: `at` the way to it, `wide`: half across, in radians, `much` of its shine not hidden by a world }. */
export const createSun = (size) => {
  const uniforms = { eye: { value: new THREE.Vector3() }, seconds: { value: 0 }, point: { value: 0.001 }, spots: { value: SPOTS } }, material = new THREE.ShaderMaterial({ side: THREE.BackSide, depthTest: false, depthWrite: false, transparent: true, uniforms, vertexShader: "varying vec3 to; uniform vec3 eye; void main() { to = position - eye; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }", fragmentShader: BALL }), shell = new THREE.Mesh(new THREE.SphereGeometry(1.02, 64, 40), material); shell.frustumCulled = false;
  const flat = new THREE.PlaneGeometry(2, 2), VERTEX = "varying vec2 q; void main() { q = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }", its = { inside: { value: 0.3 }, seconds: { value: 0 }, near: { value: 0 } }, fire = new THREE.Mesh(flat, new THREE.ShaderMaterial({ ...ADDED, depthTest: false, uniforms: its, vertexShader: VERTEX, fragmentShader: FIRE })); fire.frustumCulled = false;
  const glow = { much: { value: 1 } }, shine = new THREE.Mesh(flat, new THREE.ShaderMaterial({ ...ADDED, depthTest: false, uniforms: glow, vertexShader: VERTEX, fragmentShader: "varying vec2 q; uniform float much; void main() { float d = length(q); if (d > 1.) discard; gl_FragColor = vec4(vec3(1., .88, .7) * (.012 / (.02 + d * d * 3.) * .33 + exp(-d * 5.) * .2) * smoothstep(1., .2, d) * much, 0.); }" })); shine.renderOrder = 40; shine.frustumCulled = false;
  const solid = new THREE.Mesh(new THREE.SphereGeometry(size * 0.9985, 96, 60), new THREE.MeshBasicMaterial({ colorWrite: false })), FAR = 4000;
  return {
    shell, solid, fire, shine,
    set: ({ eye, tall, lens, seconds }) => { uniforms.eye.value.copy(eye).divideScalar(size); uniforms.seconds.value = seconds; uniforms.point.value = lens / tall; },
    light: ({ eye, at, wide, seconds, much }) => {
      for (const one of [fire, shine]) { one.position.copy(eye).addScaledVector(at, FAR); one.lookAt(eye); }
      // (From far off the light round it is as wide as it always looks, however small the disc in it is.)
      const inside = Math.tan(Math.min(1.35, wide)), out = Math.max(inside * 2.4, inside + 0.028); fire.scale.setScalar(FAR * out); its.inside.value = inside / out; its.seconds.value = seconds; its.near.value = Math.min(1, wide / 0.06);
      const large = Math.min(2.6, wide / 0.00465); shine.scale.setScalar(FAR * 0.5 * (0.35 + 0.65 * large)); glow.much.value = much * Math.min(1, 0.45 + 0.55 * large) * Math.max(0, Math.min(1, 1.15 - wide / 0.12)); shine.visible = glow.much.value > 0;
    },
    dispose: () => { shell.geometry.dispose(); material.dispose(); flat.dispose(); fire.material.dispose(); shine.material.dispose(); solid.geometry.dispose(); solid.material.dispose(); },
  };
};
