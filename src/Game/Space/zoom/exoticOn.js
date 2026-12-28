/*! Open Historia — what stands round an exotic world © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The air a star blows off a giant that is too near to it, trailing behind it like a comet's, and the air two worlds share that go round each other close by
// (world/exotic.js: `tail`, `twin`). Both are laid behind the balls in the picture of the stars (sky.js), each a sheet turned to him. Rings are sky.js's own.
import * as THREE from "three";
import { NOISE } from "../works/real/kit.js";

const LIGHT_ON = { transparent: true, premultipliedAlpha: true, depthWrite: false, depthTest: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor };
const SHEET = "uniform vec2 along; uniform vec4 box; varying vec2 q; void main() { q = vec2(mix(box.x, box.y, uv.x), mix(box.z, box.w, uv.y)); vec4 at = modelViewMatrix * vec4(0., 0., 0., 1.); float size = length(modelMatrix[0].xyz); at.xy += (along * q.x + vec2(-along.y, along.x) * q.y) * size; gl_Position = projectionMatrix * at; }";
// `q`: how far along from the middle of the ball and how far aside, in its own radii.
const TAIL = `uniform float much, seconds, front; varying vec2 q; ${NOISE}
  void main() { float x = q.x, y = q.y; if (front > .5 && (dot(q, q) > 1.02 || x < -.2)) discard; float bend = .035 * x * x * .35; y -= bend; float past = max(0., x), wide = .92 + .30 * past + .02 * past * past, v = y / wide;
    vec3 p = vec3(x * .42 - seconds * .06, v * 2.6, 3.); float swirl = cloudy(p + 5., 4) - .5, thread = cloudy(vec3(x * .30 - seconds * .09, v * 7.5 + swirl * 2.2, 8.), 5), fine = cloudy(vec3(x * .55 - seconds * .12, v * 19. + swirl * 5., 1.), 3);
    float edge_ = 1. - smoothstep(.55, 1.25, abs(v) + swirl * .5), rim_ = exp(-pow((abs(v) - .82 - swirl * .3) / .24, 2.)) * .5, fall = exp(-past * .24) * smoothstep(9.4, 4.5, x), head = smoothstep(-1.25, .1, x);
    float puff = exp(-max(0., length(q) - .98) * 5.5) * smoothstep(1.6, -.4, x) * .55, a = (edge_ * .62 + rim_) * fall * head * (.34 + .95 * smoothstep(.34, .70, thread) + .45 * smoothstep(.45, .7, fine)) + puff * (.55 + .7 * thread);
    vec3 c = mix(vec3(1.30, .62, .26), vec3(.34, .66, .86), smoothstep(.1, 3.6, past + abs(v) * .7)); c = mix(c, vec3(1.25, .98, .74), edge_ * smoothstep(1.8, .0, past) * .45); a *= front > .5 ? .22 * smoothstep(-.2, .9, x) : 1.; a = min(a * .8, .95); gl_FragColor = vec4(c * a * much, a * .35 * much); }`;
const SHARED = `uniform float much, seconds, apart, other; varying vec2 q; ${NOISE}
  void main() { float a_ = length(q), b_ = length(q - vec2(apart, 0.)) / other, t = clamp(q.x / apart, 0., 1.), waist = mix(mix(.86, .30, smoothstep(0., .5, t)), .86 * other, smoothstep(.5, 1., t)), v = q.y / waist, swirl = cloudy(vec3(q * 2.6, seconds * .02), 4);
    float neck = exp(-v * v * 1.5) * smoothstep(0., .25, t) * smoothstep(1., .75, t) * (.35 + 1.1 * smoothstep(.35, .7, cloudy(vec3(q.x * 1.6 - seconds * .03, q.y * 5. + swirl * 2., 4.), 5))), air = exp(-max(0., a_ - 1.) * 15.) * .8 + exp(-max(0., b_ - 1.) * 15.) * .5; float a = (neck * .62 + air * .30) * (.8 + .4 * swirl);
    gl_FragColor = vec4(mix(vec3(.62, .80, 1.), vec3(.95, .97, 1.), neck) * a * much, a * .4 * much); }`;

// What tells one from any other world while it is only a small ball among the rest: the embers and pieces of a broken one, the crowns of an aurora world, the lights of a living one after dusk. Close by, its own ball has all of that (world/exoticGl.js). `along` points to its star.
const SIGN = `uniform float much, sort; uniform vec2 along; varying vec2 q; ${NOISE}
  void main() { vec2 p = vec2(q.x * along.x - q.y * along.y, q.x * along.y + q.y * along.x); float d = length(p), a = 0.; vec3 c = vec3(0.);
    if (sort < 1.5) { vec2 way = vec2(.80, .60), h = p - way * .62; float hole = 1. - smoothstep(.30, .46, length(h) + (wave(vec3(p * 5., 2.)) - .5) * .3); c = mix(vec3(1., .34, .08), vec3(1.6, 1.15, .6), hole * smoothstep(.34, .1, length(h))) * hole; a = hole; float haze = exp(-dot(p - way * 1.35, p - way * 1.35) * 1.8) * .38; c += vec3(1., .45, .2) * haze;
      for (int n = 0; n < 16; n++) { float k = float(n); vec2 at = way * (1.1 + .085 * k) + (vec2(dice(vec3(k, 1., 4.)), dice(vec3(k, 7., 2.))) - .5) * (.7 + .06 * k); float big = .13 * (1. - k / 22.) * (.6 + .7 * dice(vec3(k, 3., 9.))), on = 1. - smoothstep(big * .7, big, length(p - at)); c = mix(c, vec3(.62, .50, .40), on); a = max(a, on); } }
    else if (sort < 2.5) { vec2 top = vec2(.10, .84), low = vec2(.02, -1.0); float ring_ = exp(-pow((length((p - top) * vec2(1., 2.7)) - .52) / .13, 2.)), over = exp(-pow((length((p - top - vec2(0., .12)) * vec2(1., 2.2)) - .62) / .20, 2.)) * smoothstep(-.1, .3, p.y - top.y), under = exp(-pow((d - 1.10) / .10, 2.)) * smoothstep(.72, .95, -p.y / max(d, .01)); c = vec3(.10, 1., .48) * (ring_ * .55 + under * .55) + vec3(.9, .16, .22) * over * .4; }
    else { float dark = smoothstep(.05, -.45, dot(p, along)) * (1. - smoothstep(.86, 1., d)); float net = cloudy(vec3(p * 3.6, 5.), 4); c = mix(vec3(.05, .95, .75), vec3(.6, 1., .25), smoothstep(.45, .6, cloudy(vec3(p * 2., 9.), 2))) * smoothstep(.50, .62, net) * dark * .85; }
    gl_FragColor = vec4(c, a) * much; }`, SORTS = { broken: 1, aurora: 2, living: 3 };

export const createExotics = () => {
  const group = new THREE.Group(), sheet = new THREE.PlaneGeometry(1, 1), made = [];
  const layer = (fragmentShader, box, order, more = {}) => { const m = new THREE.ShaderMaterial({ ...LIGHT_ON, uniforms: { along: { value: new THREE.Vector2(1, 0) }, box: { value: new THREE.Vector4(...box) }, much: { value: 0 }, seconds: { value: 0 }, front: { value: 0 }, apart: { value: 2 }, other: { value: 1 }, ...more }, vertexShader: SHEET, fragmentShader }), mesh = new THREE.Mesh(sheet, m); mesh.renderOrder = order; mesh.frustumCulled = false; mesh.visible = false; group.add(mesh); made.push(mesh); return mesh; };
  const pools = { tail: [], over: [], shared: [], sign: [] }, one = (name, n) => (pools[name][n] ||= name === "sign" ? layer(SIGN, [-3.2, 3.2, -3.2, 3.2], 5.6, { sort: { value: 0 } }) : name === "shared" ? layer(SHARED, [-2.4, 4.6, -2.4, 2.4], 4.8) : layer(TAIL, [-2.2, 9.6, -4.6, 4.6], name === "over" ? 5.5 : 4.8, { front: { value: name === "over" ? 1 : 0 } }));
  return {
    group,
    // `rows`: [{ kind: "tail", "twin", or one of SORTS, x, y, size, along: [x, y] on the picture, seconds, much, apart, other }].
    draw: (rows) => {
      for (const mesh of made) mesh.visible = false; const at = { tail: 0, shared: 0, sign: 0 };
      const put = (mesh, it) => { const u = mesh.material.uniforms, long = Math.hypot(...it.along) || 1; mesh.visible = true; mesh.position.set(it.x, it.y, 0); mesh.scale.setScalar(it.size); u.along.value.set(it.along[0] / long, it.along[1] / long); u.much.value = it.much; u.seconds.value = it.seconds; u.apart.value = it.apart || 2; u.other.value = it.other || 1; };
      for (const it of rows) if (it.much > 0.003) { if (it.kind === "tail") { put(one("tail", at.tail), it); put(one("over", at.tail), it); at.tail += 1; } else if (SORTS[it.kind]) { const mesh = one("sign", at.sign); put(mesh, it); mesh.material.uniforms.sort.value = SORTS[it.kind]; at.sign += 1; } else { put(one("shared", at.shared), it); at.shared += 1; } }
    },
    dispose: () => { sheet.dispose(); for (const mesh of made) mesh.material.dispose(); },
  };
};
