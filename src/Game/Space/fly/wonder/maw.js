/*! Open Historia — the maw, which lives in the gas between the stars © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// It has a cloud of its own about it (murk.js). First there is only the cloud, lit from deep inside, and something black that moves before that light; then it comes out of the gas, which streams off it, and its
// throat glows and lights its teeth. It is one model with no bones: its arms are bent by where on it a point is.
import * as THREE from "three";
import { NOISE, OVER } from "../../works/real/kit.js";
import { BOLTS, LIT, createMurk } from "./murk.js";

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), MOUTH = "vec3(-.02, .24, .18)";
// (What hangs from it is drawn out to more than twice as long as it was made, and drifts after it.)
const BENT = `vec3 bent(vec3 p) { float w = smoothstep(.02, -.8, p.y), out_ = length(p.xz), a = atan(p.x, p.z), k = seconds * .46, own = sin(a * 5.) * 2. * smoothstep(.08, .55, out_) + out_ * 4.; float hang = smoothstep(-.12, -.8, p.y); p.y -= hang * hang * .62; w = max(w, smoothstep(.62, 1.05, out_) * .7); w *= w; float low = max(0., -p.y), late = smoothstep(0., 1., clamp(open_ * 2.1 - .62 * (.5 + .5 * sin(a * 3. + 1.7)) - .42 * low, 0., 1.)) * w;
  // (Its mouth breathes, ring after ring; its arms open one after another, the ends of them last.)
  vec2 lip = p.xy - vec2(-.02, .24); float off_ = length(lip); p.xy -= lip * .15 * (.5 + .5 * sin(seconds * .62 - off_ * 9.)) * smoothstep(.34, .20, off_) * smoothstep(-.35, .0, p.z);
  p.xz *= 1. + late * (.30 + .50 * low); p.z += late * low * .22; p.y += late * low * low * .20;
  p.x += w * (.20 * sin(k + own - low * 2.6) + .10 * low * sin(k * .6 + own * .6 - low * 1.7)); p.z += w * (.20 * cos(k * .83 + own * 1.3 - low * 2.3) + .10 * low * cos(k * .5 + own * .8 - low * 1.5)) - trail * low * low * .16; return p * (1. + .014 * sin(seconds * .5)); }`;
/** `made`: what GLTFLoader gives of the light model. `size`: how large one of the model is; `cloud`: how far its gas goes. `put({ at, front, up, heart, lights, gas, trail, open })`: where it is, which way its mouth looks,
    `heart`: the middle of its cloud, `lights`: of the cloud ([{ at, tint, much, wide }]), `gas`: how much of the cloud there is, `trail`: how far its arms hang behind, `open`: how far they are spread, 0 to 1. */
export const createMaw = (made, { size = 250, cloud = 1500, steps = 90, scale = 0.5 } = {}) => {
  let from = null; made.scene.updateMatrixWorld(true); made.scene.traverse((one) => { if (one.isMesh) from ||= one; }); const g = from.geometry.clone().applyMatrix4(from.matrixWorld), { map, normalMap } = from.material;
  const spots = Array.from({ length: BOLTS }, () => new THREE.Vector4(0, 0, 0, 1)), tints = Array.from({ length: BOLTS }, () => V()), all = { map: { value: map }, bumps: { value: normalMap || map }, eye: { value: V() }, sun: { value: V(1) }, day: { value: 0.10 }, rim_: { value: 0.006 }, seconds: { value: 0 }, ratio: { value: 1 }, trail: { value: 1 }, open_: { value: 0 }, spots: { value: spots }, tints: { value: tints } };
  const skin = new THREE.ShaderMaterial({ ...OVER, uniforms: all, vertexShader: `varying vec2 at; varying vec3 n, p, own, m; uniform float seconds, trail, open_; ${BENT} void main() { at = uv; own = position; m = normal; vec3 q = bent(position), side = normalize(cross(normal, vec3(.3, .9, .2))), fore = cross(normal, side), a = bent(position + side * .01) - q, b = bent(position + fore * .01) - q; n = normalize(mat3(modelMatrix) * cross(a, b)); if (dot(n, mat3(modelMatrix) * normal) < 0.) n = -n; vec4 w = modelMatrix * vec4(q, 1.); p = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `precision highp float; varying vec2 at; varying vec3 n, p, own, m; uniform sampler2D map, bumps; ${NOISE} ${LIT} void main() { vec3 c = pow(texture2D(map, at).rgb, vec3(2.2)), f = normalize(n), v = normalize(eye - p), dp = dFdx(p), dq = dFdy(p); vec2 du = dFdx(at), dv = dFdy(at); vec3 t = cross(dq, f) * du.x + cross(f, dp) * dv.x, b = cross(dq, f) * du.y + cross(f, dp) * dv.y; float big = inversesqrt(max(max(dot(t, t), dot(b, b)), 1e-12)); vec3 bump = texture2D(bumps, at).xyz * 2. - 1.; f = normalize(t * big * bump.x + b * big * bump.y + f * max(.25, bump.z));
      float fine = cloudy(own * 22. + cloudy(own * 6., 3) * 3., 5), red = smoothstep(.05, .30, c.r - max(c.g, c.b) * 1.35), bone = smoothstep(.10, .35, min(c.r, min(c.g, c.b))); vec3 flesh = mix(vec3(dot(c, vec3(.4, .4, .2))), c, .6) * (.35 + 1.4 * fine) * 3.4 * (1. - .8 * red) + vec3(.012, .009, .013) * fine; vec3 o = lights(p, f, v, flesh, .9 * fine);
      // The glow of its throat, and what of its teeth and gums it reaches.
      vec3 to = ${MOUTH} - own; float far = length(to), beat = .72 + .28 * sin(seconds * .55); float reach = max(0., dot(normalize(m), to / far) * .6 + .4) / (.02 + far * far * 5.) * smoothstep(-.05, .15, own.z) * smoothstep(.62, .25, length(own.xy - vec2(-.02, .24))); o += (flesh * .5 + bone * .35) * vec3(1., .28, .07) * reach * beat * .42; vec2 in_ = own.xy - vec2(-.02, .24); float off = length(in_), around = atan(in_.y, in_.x), crease = cloudy(vec3(in_ * 14., seconds * .10), 4), folds = .5 + .5 * sin(around * 5. + off * 52. + 17. * crease), deep = smoothstep(.150, .0, off) * smoothstep(-.25, .0, own.z + .1); o *= mix(1., .45, smoothstep(.19, .12, off)); o += mix(vec3(.75, .07, .012), vec3(1., .42, .12), smoothstep(.55, 1., deep)) * deep * beat * (.05 + 1.9 * pow(folds, 1.6) * pow(cloudy(vec3(in_ * 26. + folds, seconds * .25), 4), 1.4)) * (.35 + 1.5 * deep) * 1.25;
      o += vec3(1., .10, .03) * red * (.03 + .20 * smoothstep(.56, .78, wave(own * 11. + 3.)) + .45 * smoothstep(.70, .90, wave(own * 7.)) * fine + .50 * pow(.5 + .5 * sin(own.y * 7. + seconds * 1.1 + 4. * wave(vec3(atan(own.x, own.z) * 2., 1., 1.))), 14.)) * (.10 + 1.5 * fine * fine) * mix(.45, .75, smoothstep(-.45, .0, own.y)); gl_FragColor = vec4(o, 1.); }` });
  const mesh = new THREE.Mesh(g, skin), creature = new THREE.Group(), murk = createMurk({ kind: "gas", size: cloud, dense: 0.0085, lit: [0.55, 0.34, 0.36], dark: [0.0016, 0.0008, 0.0012], sunny: 0.035, steps, creature, scale }); mesh.frustumCulled = false; creature.add(mesh);
  const side = V(), up = V(), front = V(), turn = new THREE.Matrix4();
  return {
    group: murk.group,
    put: ({ at, front: way, up: north, heart, lights = [], gas = 1, trail = 1, open = 0 }) => {
      front.copy(way).normalize(); side.copy(north).cross(front).normalize(); up.copy(front).cross(side); creature.quaternion.setFromRotationMatrix(turn.makeBasis(side, up, front)); creature.position.copy(at); creature.scale.setScalar(size); all.trail.value = trail; all.open_.value = open;
      for (let n = 0; n < BOLTS; n += 1) { const one = lights[n]; if (!one) { tints[n].set(0, 0, 0); continue; } spots[n].set(one.at.x, one.at.y, one.at.z, one.wide); tints[n].set(...one.tint).multiplyScalar(one.much * 3.2); }
      murk.put({ at: heart, up: north, front: way, much: gas, lights, pull: { at, much: 1 }, hole: size * .92 });
    },
    set: (how) => { all.eye.value.copy(how.camera.position); all.sun.value.copy(how.sun); all.seconds.value = how.seconds; murk.set(how); }, dispose: () => { g.dispose(); skin.dispose(); murk.dispose(); },
  };
};
