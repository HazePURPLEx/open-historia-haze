/*! Open Historia — what stands round an exotic world © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The air a star blows off a giant that is too near to it, trailing behind it like a comet's, and the air two worlds share that go round each other close by
// (world/exotic.js: `tail`, `twin`). Both are laid behind the balls in the picture of the stars (sky.js), worked out as the solid things they are, from whichever side he sees them. Rings are sky.js's own.
import * as THREE from "three";
import { NOISE } from "../works/real/kit.js";

const LIGHT_ON = { transparent: true, premultipliedAlpha: true, depthWrite: false, depthTest: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor };
const SHEET = "uniform vec2 along; uniform vec4 box; varying vec2 q; void main() { q = vec2(mix(box.x, box.y, uv.x), mix(box.z, box.w, uv.y)); vec4 at = modelViewMatrix * vec4(0., 0., 0., 1.); float size = length(modelMatrix[0].xyz); at.xy += (along * q.x + vec2(-along.y, along.x) * q.y) * size; gl_Position = projectionMatrix * at; }";
// `q`: how far along from the middle of the ball and how far aside, in its own radii.
// Both are solid: what a line of sight goes through is added up, step by step. `h` and `deep`: how much of the way it points lies in the picture, and how much towards him.
const TAIL = `uniform float much, seconds, h, deep; varying vec2 q; ${NOISE}
  float wideAt(float x) { float past = max(0., x); return .94 + .15 * past + .010 * past * past; }
  void main() { float r = length(q), front = r < 1. ? sqrt(1. - r * r) : -20., near_ = 20., far_ = -20.; vec4 all = vec4(0.);
    // (Only the part of the line that is in it: beside its middle no farther than it is wide, and along it from the ball to its end.)
    vec2 aside = vec2(3.7 + q.x * deep, -3.7 + q.x * deep) / max(h, .001); near_ = min(near_, aside.x); far_ = max(far_, aside.y); if (abs(deep) > .001) { float one = (9.4 - q.x * h) / deep, two = (-1.3 - q.x * h) / deep; near_ = min(near_, max(one, two)); far_ = max(far_, min(one, two)); } far_ = max(far_, front);
    if (near_ <= far_ || abs(q.y) > 3.7) discard; const int STEPS = 22; float step_ = (near_ - far_) / float(STEPS), shift = dice(vec3(gl_FragCoord.xy, 1.));
    for (int n = 0; n < STEPS; n++) { float z = near_ - (float(n) + shift) * step_; vec3 v = vec3(q.x * h + z * deep, q.y, z * h - q.x * deep); float wide = wideAt(v.x), off = length(v.yz) / wide; if (off > 1.5 || v.x < -1.3) continue;
      vec3 p = vec3(v.x * .34 - seconds * .07, v.yz / wide * 3.3); float swirl = cloudy(p + 5., 2) - .5, thread = cloudy(vec3(p.x * .8, p.yz * 1.7 + swirl * 1.5), 3), past = max(0., v.x), body = 1. - smoothstep(.45, 1.2, off + swirl * .5), shell = exp(-pow((off - .82 - swirl * .3) / .22, 2.)) * .55;
      float a = (body * .5 + shell) * exp(-past * .2) * smoothstep(9.4, 4.5, v.x) * smoothstep(-1.25, .2, v.x) * (.06 + 2.4 * smoothstep(.38, .70, thread)); a += exp(-max(0., length(v) - 1.) * 5.) * smoothstep(1.4, -.5, v.x) * .45;
      a = 1. - exp(-a * step_ * .62); vec3 c = mix(vec3(1.35, .62, .24), vec3(.34, .66, .88), smoothstep(.1, 3.8, past + off * .7)); c = mix(c, vec3(1.3, 1., .74), body * smoothstep(1.8, 0., past) * .45); all.rgb += c * a * (1. - all.a); all.a += a * (1. - all.a); }
    gl_FragColor = vec4(all.rgb * 1.15, all.a * .5) * much; }`;
const SHARED = `uniform float much, seconds, apart, other, h, deep; varying vec2 q; ${NOISE}
  void main() { float sum = 0.; vec3 light = vec3(0.); const int STEPS = 18; float step_ = 4.6 / float(STEPS), shift = dice(vec3(gl_FragCoord.xy, 2.));
    for (int n = 0; n < STEPS; n++) { float z = 2.3 - (float(n) + shift) * step_; vec3 v = vec3(q.x * h + z * deep, q.y, z * h - q.x * deep); float t = clamp(v.x / apart, 0., 1.), waist = mix(mix(.86, .32, smoothstep(0., .5, t)), .86 * other, smoothstep(.5, 1., t)), off = length(v.yz) / waist, one = length(v) - 1., two = length(v - vec3(apart, 0., 0.)) / other - 1.;
      float swirl = cloudy(vec3(v.x * 1.5 - seconds * .03, v.yz * 2.6), 3), neck = exp(-off * off * 1.6) * smoothstep(0., .3, t) * smoothstep(1., .7, t) * (.25 + 1.4 * smoothstep(.36, .7, swirl)), air = exp(-max(0., one) * 13.) * step(0., one) * .8 + exp(-max(0., two) * 13.) * step(0., two) * .5, a = (neck * .85 + air * .55) * step_; sum += a; light += mix(vec3(.60, .79, 1.), vec3(.95, .97, 1.), clamp(neck, 0., 1.)) * a; }
    float a = 1. - exp(-sum); gl_FragColor = vec4(light / max(sum, .0001) * a * much, a * .45 * much); }`;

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
  const layer = (fragmentShader, box, order, more = {}) => { const m = new THREE.ShaderMaterial({ ...LIGHT_ON, uniforms: { along: { value: new THREE.Vector2(1, 0) }, box: { value: new THREE.Vector4(...box) }, much: { value: 0 }, seconds: { value: 0 }, h: { value: 1 }, deep: { value: 0 }, apart: { value: 2 }, other: { value: 1 }, ...more }, vertexShader: SHEET, fragmentShader }), mesh = new THREE.Mesh(sheet, m); mesh.renderOrder = order; mesh.frustumCulled = false; mesh.visible = false; group.add(mesh); made.push(mesh); return mesh; };
  const pools = { tail: [], shared: [], sign: [] }, one = (name, n) => (pools[name][n] ||= name === "sign" ? layer(SIGN, [-3.2, 3.2, -3.2, 3.2], 5.6, { sort: { value: 0 } }) : name === "shared" ? layer(SHARED, [-2.4, 4.6, -2.4, 2.4], 4.8) : layer(TAIL, [-3, 9.6, -3.7, 3.7], 5.5));
  return {
    group,
    // `rows`: [{ kind: "tail", "twin", or one of SORTS, x, y, size, along: [x, y, z], where its tail or the other world is as he sees it, seconds, much, apart, other }].
    draw: (rows) => {
      for (const mesh of made) mesh.visible = false; const at = { tail: 0, shared: 0, sign: 0 };
      const put = (mesh, it) => { const u = mesh.material.uniforms, [ax, ay, az = 0] = it.along, long = Math.hypot(ax, ay) || 1, whole = Math.hypot(ax, ay, az) || 1; mesh.visible = true; mesh.position.set(it.x, it.y, 0); mesh.scale.setScalar(it.size); u.along.value.set(ax / long, ay / long); u.h.value = Math.max(0.02, long / whole); u.deep.value = az / whole; u.much.value = it.much; u.seconds.value = it.seconds; u.apart.value = it.apart || 2; u.other.value = it.other || 1; };
      for (const it of rows) if (it.much > 0.003) { if (it.kind === "tail") { const mesh = one("tail", at.tail), { h, deep, box } = mesh.material.uniforms; put(mesh, it); box.value.set(-1.6 - 3.7 * Math.abs(deep.value), 9.6 * h.value + 3.7 * Math.abs(deep.value), -3.7, 3.7); at.tail += 1; } else if (SORTS[it.kind]) { const mesh = one("sign", at.sign); put(mesh, it); mesh.material.uniforms.sort.value = SORTS[it.kind]; at.sign += 1; } else { put(one("shared", at.shared), it); at.shared += 1; } }
    },
    dispose: () => { sheet.dispose(); for (const mesh of made) mesh.material.dispose(); },
  };
};
