/*! Open Historia — the Sun as a ball he can fly up to © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// As wide as it is from wherever he looks: from the Earth the small white disc of earth.js, close by a boiling ball with spots and a ragged edge of fire. The suns of other stars are balls of the same
// kind, each in its own colours and with its own cells (zoom/sunSkin.js).
import * as THREE from "three";
import { ADDED, OVER } from "../../works/real/kit.js";
import { createOddSuns, ODD_SUNS } from "../../zoom/oddSuns.js";
import { BOILS, skinNumbers } from "../../zoom/sunSkin.js";

const DICE = "float dice(vec3 p) { p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }";
const BALL = `precision highp float; varying vec3 to; uniform vec3 eye, tint; uniform float seconds, point, spots, far_; uniform highp int still; ${BOILS} ${DICE}
  vec4 torn(vec2 at) { return textureLod(tile, at, 1.); }
  void main() { vec3 d = normalize(to); float b = dot(eye, d), c = dot(eye, eye), hit = b * b - (c - 1.); if (hit < 0.) discard; float far = -b - sqrt(hit); vec3 n = normalize(eye + d * far); float slant = max(0., dot(n, -d)), foot = point * far / sqrt(max(.05, slant)), mid_ = 1. - smoothstep(.012, .06, point * far);
    // (Close by there are smaller cells in the large ones, down to the smallest there are.)
    vec4 it = boils(n, n, foot, seconds); vec3 w = sides(n), q = n + (it.y - .5) * .02; float lod = log2(foot * 512.); vec4 small = laid(q, w, lod, cells * 2.9, vec3(.3, .1, .7) + seconds * .0004), least = laid(q, w, lod, cells * 7.7, vec3(.8, .4, .2) - seconds * .0006); float net = it.x + (small.r - .53) * mix(.20, .10, great) + (least.r - .53) * mix(.22, .10, great);
    // Spots come in groups, in two belts, a large one with small ones after it: a dark heart, and round it fine threads that run out into the light.
    float half_ = 0., dark = 0., thread = 0., plage = 0.; for (int k = 0; k < 32 + still; k++) { if (spots <= 0.) break; float f = float(k), g = floor(f / 4.), m_ = f - g * 4.; vec3 own_ = vec3(g, m_, 4.); float lon = g * .79 + .4 * dice(vec3(g, 1., 2.)) + (m_ > 0. ? .05 + .17 * dice(own_) : 0.), lat = (mod(g, 2.) < .5 ? 1. : -1.) * (.18 + .22 * dice(vec3(g, 6., 2.))) + (m_ > 0. ? .09 * (dice(own_ + 3.) - .5) : 0.), wide = m_ < .5 ? .030 + .020 * dice(vec3(g, 9., 9.)) : .008 + .020 * dice(own_ + 7.); vec3 at = vec3(cos(lat) * cos(lon), sin(lat), cos(lat) * sin(lon)); vec3 off = n - at; float r = length(off); if (r > wide * 4. || dot(n, at) < 0.) continue; vec3 e1 = normalize(cross(at, vec3(0., 1., 0.))), e2 = cross(at, e1); vec2 u = vec2(dot(off, e1), dot(off, e2)) / wide; r = length(u); vec2 way = u / max(r, 1e-3);
      float fil = torn(way * .62 + f * .37 + r * .045).g * .5 + torn(way * 1.35 + f * .19 + r * .06 - seconds * .0006).r * .5, rag = r * (1. + .8 * (torn(way * .10 + f * .29).g - .5)), heart = r * (1. + 1.1 * (torn(u * .09 + f * .53).g - .5)); float h = smoothstep(1.10, .90, rag + (fil - .5) * .34); if (h > half_) { half_ = h; thread = fil; } dark = max(dark, smoothstep(.56, .42, heart + (fil - .5) * .22)); plage = max(plage, smoothstep(3.6, 1., r) * smoothstep(.42, .75, small.g * .6 + it.z * .7)); } half_ *= mid_; dark *= mid_; plage *= mid_ * (1. - half_);
    float rim = 1. - slant, limb = 1. - .60 * rim - .24 * rim * rim * rim, heat = limb * (.94 + (it.y - .5) * mix(.22, .50, great)) + (net - .52) * deep * (.45 + .55 * slant) + it.z * (1. - great) * deep * .30 * (.3 + rim) + plage * .34 * (1.5 - slant); heat = mix(max(heat, .12), .20 + .42 * thread, half_ * .85); heat = mix(heat, -.12, dark * .92); vec3 colour = glows(heat) * mix(.86, 1.08, slant);
    // (Its edge is no line: the light runs out over the last of it.)
    vec3 whole = far_ > .5 ? glows(limb * 1.08) : vec3(1., .97, .9) * 1.4 * tint; float soft_ = mix(1., smoothstep(0., .16, slant), mid_); gl_FragColor = vec4(mix(whole, colour, mid_) * soft_, soft_); }`;
const FIRE = `precision highp float; varying vec2 q; uniform sampler2D tile; uniform vec3 mid; uniform float inside, seconds, near, fire; ${DICE}
  void main() { float r = length(q), d = (r - inside) / (1. - inside); float in_ = smoothstep(inside * .985, inside * 1.01, r); if (d > 1. || in_ <= 0.) discard; d = max(d, 0.); vec2 w = q / max(r, 1e-4); float n = textureLod(tile, w * .31 + d * .05 - seconds * .0012, 2.).g, fine = textureLod(tile, w * .83 + d * .22 - seconds * .003, 1.).g, least = textureLod(tile, w * 1.7 + r / inside * .5 - seconds * .002, .5).g, arm = mix(1., .25 + 2.1 * n * n + .9 * (fine - .5), near); vec3 hot = mix(mid, vec3(1., .42, .14), .45 * fire);
    vec3 c = (hot * exp(-d * 9.) * .24 + mix(mid, vec3(1.), .25) * exp(-d * 3.6) * .17) * arm * in_ * smoothstep(1., .55, d) + hot * exp(-d * mix(60., 26., least)) * near * least * .16 * in_; c += (dice(vec3(gl_FragCoord.xy, 3.)) - .5) / 255. * step(.004, c.r + c.b); gl_FragColor = vec4(max(c, 0.), 0.); }`;

/** `tint`: its colour, against the Sun's; `look`: what kind of star it is (sunSkin.js). Gives { ball (`shell`, `solid`, `set`, `dispose`, as fly/planet.js), fire: a flat light round it, and `light({ eye, at, wide, seconds, much })`: `at` the way to it, `wide`: half across, in radians, `much` of its shine not hidden by a world }. */
export const createSun = (size, tint = [1, 1, 1], look = "") => {
  const hue = { value: new THREE.Vector3(...tint) }, skin = skinNumbers(); skin.wear(look || "yellow");
  const uniforms = { ...skin.uniforms, eye: { value: new THREE.Vector3() }, seconds: { value: 0 }, point: { value: 0.001 }, tint: hue, /* 1 for a star that is not the Sun: small as well it has its own colours. */ far_: { value: look ? 1 : 0 } }, material = new THREE.ShaderMaterial({ side: THREE.BackSide, depthTest: false, depthWrite: false, ...OVER, uniforms, vertexShader: "varying vec3 to; uniform vec3 eye; void main() { to = position - eye; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }", fragmentShader: BALL }), shell = new THREE.Mesh(new THREE.SphereGeometry(1.02, 64, 40), material); shell.frustumCulled = false;
  const flat = new THREE.PlaneGeometry(2, 2), VERTEX = "varying vec2 q; void main() { q = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }", its = { inside: { value: 0.3 }, seconds: { value: 0 }, near: { value: 0 }, tile: skin.uniforms.tile, mid: skin.uniforms.mid, fire: skin.uniforms.fire }, fire = new THREE.Mesh(flat, new THREE.ShaderMaterial({ ...ADDED, depthTest: false, uniforms: its, vertexShader: VERTEX, fragmentShader: FIRE })); fire.frustumCulled = false;
  const glow = { much: { value: 1 }, tint: hue }, shine = new THREE.Mesh(flat, new THREE.ShaderMaterial({ ...ADDED, depthTest: false, uniforms: glow, vertexShader: VERTEX, fragmentShader: "varying vec2 q; uniform vec3 tint; uniform float much; void main() { float d = length(q); if (d > 1.) discard; gl_FragColor = vec4(vec3(1., .88, .7) * (.012 / (.02 + d * d * 3.) * .33 + exp(-d * 5.) * .2) * smoothstep(1., .2, d) * much * tint, 0.); }" })); shine.renderOrder = look ? -7.5 : 40; shine.frustumCulled = false;
  // (Two that touch are no ball: they are drawn as the map has them, where the ball would be.)
  const pair = ODD_SUNS[look]?.pair ? createOddSuns(-7) : null; if (pair) { shell.add(pair.group); material.visible = fire.material.visible = false; }
  const solid = new THREE.Mesh(new THREE.SphereGeometry(size * 0.9985, 96, 60), new THREE.MeshBasicMaterial({ colorWrite: false })), FAR = 4000;
  return {
    shell, solid, fire, shine,
    set: ({ eye, tall, lens, seconds }) => { uniforms.eye.value.copy(eye).divideScalar(size); uniforms.seconds.value = seconds; uniforms.point.value = lens / tall; },
    light: ({ eye, at, wide, seconds, much, tall, lens, aspect }) => {
      for (const one of [fire, shine]) { one.position.copy(eye).addScaledVector(at, FAR); one.lookAt(eye); }
      if (pair) { pair.draw({ look, x: 0, y: 0, px: (Math.tan(Math.min(1.35, wide)) / Math.tan(lens / 2)) * (tall / 2), w: tall * aspect, h: tall, much: 1, seconds }); for (const one of pair.group.children) one.renderOrder = shell.renderOrder; }
      // (From far off the light round it is as wide as it always looks, however small the disc in it is.)
      const inside = Math.tan(Math.min(1.35, wide)), out = Math.max(inside * 2.4, inside + 0.028); fire.scale.setScalar(FAR * out); its.inside.value = inside / out; its.seconds.value = seconds; its.near.value = Math.min(1, wide / 0.06);
      const large = Math.min(2.6, wide / 0.00465); shine.scale.setScalar(FAR * 0.5 * (0.35 + 0.65 * large)); glow.much.value = much * Math.min(1, 0.45 + 0.55 * large) * Math.max(0, Math.min(1, 1.15 - wide / 0.12)); shine.visible = glow.much.value > 0;
    },
    dispose: () => { pair?.dispose(); shell.geometry.dispose(); material.dispose(); flat.dispose(); fire.material.dispose(); shine.material.dispose(); solid.geometry.dispose(); solid.material.dispose(); },
  };
};
