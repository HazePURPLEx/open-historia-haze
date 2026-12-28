/*! Open Historia — the Sun as a ball he can fly up to © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// As wide as it is from wherever he looks: from the Earth the small white disc of earth.js, close by a boiling ball with spots and a ragged edge of fire.
import * as THREE from "three";
import { ADDED, NOISE } from "../../works/real/kit.js";

const BALL = `precision highp float; varying vec3 to; uniform vec3 eye; uniform float seconds, point; ${NOISE}
  void main() { vec3 d = normalize(to); float b = dot(eye, d), c = dot(eye, eye), hit = b * b - (c - 1.); if (hit < 0.) discard; float far = -b - sqrt(hit); vec3 n = normalize(eye + d * far); float slant = max(0., dot(n, -d)), foot = point * far / max(.05, slant), fine = 1. - smoothstep(.004, .03, foot), mid = 1. - smoothstep(.02, .16, foot);
    float t = seconds * .02, big = mix(.5, cloudy(n * 7. + vec3(t, 0., -t), 5), mid), grain = mix(.5, cloudy(n * 90. + vec3(0., t * 9., 0.) + big * 2., 4), fine), band = exp(-pow((abs(n.y) - .32) * 4.5, 2.)), spot = smoothstep(.71, .77, cloudy(n * 5.3 + 31., 5) + band * .1 - .04) * mid;
    float edge = .34 + .66 * pow(slant, .55); vec3 colour = mix(vec3(.95, .25, .03), vec3(1., .72, .3), edge) * (.5 + .55 * edge); colour *= .72 + .5 * big + (grain - .5) * .75; colour = mix(colour, vec3(.16, .05, .015), spot * .88); vec3 whole = vec3(1., .97, .9) * 1.4; gl_FragColor = vec4(mix(whole, 1. - exp(-colour * 1.9), mid), 1.); }`;
const FIRE = `precision highp float; varying vec2 q; uniform float inside, seconds, near; ${NOISE}
  void main() { float r = length(q), d = (r - inside) / (1. - inside); if (d > 1. || r < inside * .998) discard; vec2 w = q / max(r, 1e-4); float n = cloudy(vec3(w * 5., r / inside * 2.6 - seconds * .03), 5), fine = cloudy(vec3(w * 17., r / inside * 7. - seconds * .08), 4), arm = mix(1., .35 + 1.5 * n * n + .5 * (fine - .5), near); gl_FragColor = vec4((vec3(1., .5, .16) * exp(-d * 9.) * .55 + vec3(1., .74, .45) * exp(-d * 3.6) * .22) * arm * smoothstep(1., .55, d), 0.); }`;

/** Gives { ball (`shell`, `solid`, `set`, `dispose`, as fly/planet.js), fire: a flat light round it, and `light({ eye, at, wide, seconds, much })`: `at` the way to it, `wide`: half across, in radians, `much` of its shine not hidden by a world }. */
export const createSun = (size) => {
  const uniforms = { eye: { value: new THREE.Vector3() }, seconds: { value: 0 }, point: { value: 0.001 } }, material = new THREE.ShaderMaterial({ side: THREE.BackSide, depthTest: false, depthWrite: false, transparent: true, uniforms, vertexShader: "varying vec3 to; uniform vec3 eye; void main() { to = position - eye; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }", fragmentShader: BALL }), shell = new THREE.Mesh(new THREE.SphereGeometry(1.02, 64, 40), material); shell.frustumCulled = false;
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
