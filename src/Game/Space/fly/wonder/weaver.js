/*! Open Historia — the stormweaver, which lives in the clouds of a giant © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Its head and body are the model; its arms are made here, joint by joint, each longer than a country is wide, and uncoil slowly. All of it stands in a storm (murk.js) and most of it stays there: what is seen is
// its shape before the light in the cloud, and now and then an arm, or the crown of its head, comes through.
import * as THREE from "three";
import { sameDice } from "../../../../runtime/space/age/galaxyShape.js";
import { NOISE, OVER } from "../../works/real/kit.js";
import { BOLTS, LIT, createMurk } from "./murk.js";

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = (v, low = 0, high = 1) => Math.max(low, Math.min(high, v)), soft = (v) => { const t = clamp(v); return t * t * (3 - 2 * t); };
const ARMS = 8, JOINTS = 72, ROUND = 16;
const cut = (from) => { // (The model's own arms are thin and flat: only its body is kept.)
  const { position } = from.attributes, had = from.index.array, kept = []; for (let n = 0; n < had.length; n += 3) { const x = [0, 1, 2].map((k) => Math.abs(position.getX(had[n + k]))); if (Math.max(...x) < 0.335) kept.push(had[n], had[n + 1], had[n + 2]); } from.setIndex(kept); return from;
};
/** `made`: what GLTFLoader gives of the light model. `r`: the giant's; `size`: how large one of the model is; `steps`: how finely the cloud is drawn.
    `put({ middle, up, ahead, rise, t, much })`: the middle of the giant, which way up is where the storm stands, which way he comes from it, how far out of the cloud it is (0 to 1), how long it has been there, how much of the storm there is. */
export const createWeaver = (made, { r, size = 420, storm = 3300, steps = 140, calm = false, seed = 4, scale = 0.5 } = {}) => {
  let from = null; made.scene.updateMatrixWorld(true); made.scene.traverse((one) => { if (one.isMesh) from ||= one; }); const g = cut(from.geometry.clone().applyMatrix4(from.matrixWorld)), dice = sameDice(seed);
  const spots = Array.from({ length: BOLTS }, () => new THREE.Vector4(0, 0, 0, 1)), tints = Array.from({ length: BOLTS }, () => V()), all = { map: { value: from.material.map }, bumps: { value: from.material.normalMap || from.material.map }, eye: { value: V() }, sun: { value: V(1) }, day: { value: 0 }, rim_: { value: 0.09 }, seconds: { value: 0 }, spots: { value: spots }, tints: { value: tints } };
  const skin = new THREE.ShaderMaterial({ ...OVER, uniforms: all, vertexShader: "varying vec2 at; varying vec3 n, p, own; void main() { at = uv; own = position; n = mat3(modelMatrix) * normal; vec4 w = modelMatrix * vec4(position, 1.); p = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }",
    fragmentShader: `precision highp float; varying vec2 at; varying vec3 n, p, own; uniform sampler2D map, bumps; ${NOISE} ${LIT} void main() { vec3 c = pow(texture2D(map, at).rgb, vec3(2.2)), f = normalize(n), v = normalize(eye - p), dp = dFdx(p), dq = dFdy(p); vec2 du = dFdx(at), dv = dFdy(at); vec3 t = cross(dq, f) * du.x + cross(f, dp) * dv.x, b = cross(dq, f) * du.y + cross(f, dp) * dv.y; float big = inversesqrt(max(max(dot(t, t), dot(b, b)), 1e-12)); vec3 bump = texture2D(bumps, at).xyz * 2. - 1.; f = normalize(t * big * bump.x * 1.4 + b * big * bump.y * 1.4 + f * max(.25, bump.z)); float rough = cloudy(own * vec3(26., 26., 26.) + cloudy(own * 7., 3) * 4., 5); vec3 u = normalize(cross(f, vec3(.3, .9, .2))), w_ = cross(f, u); f = normalize(f + (u * (cloudy(own * 26. + 9., 4) - .5) + w_ * (cloudy(own * 26. + 21., 4) - .5)) * 1.9); float own_ = smoothstep(.12, .6, c.b - c.r * .6) * smoothstep(.25, .6, c.g); vec3 o = lights(p, f, v, mix(vec3(dot(c, vec3(.3, .5, .2))), c, .55) * .8 * (.4 + 1.5 * rough), .9 * smoothstep(.56, .72, rough)) + vec3(.25, .65, 1.) * own_ * (.55 + .2 * sin(seconds * .5)); gl_FragColor = vec4(o, 1.); }` });
  const body = new THREE.Mesh(g, skin), turn = new THREE.Matrix4(), creature = new THREE.Group(); body.frustumCulled = false; creature.add(body);
  // Its arms. Each is bent by how much it curls at every joint: a slow wave that goes out along it, tighter towards its end.
  const many = ARMS * JOINTS * (ROUND + 1), at = new Float32Array(many * 3), out = new Float32Array(many * 3), own = new Float32Array(many * 3), rows = [], arms = Array.from({ length: ARMS }, (_, n) => ({ round: ((n + 0.3 + 0.5 * dice()) / ARMS) * Math.PI * 2, long: 2.3 + 1.9 * dice(), wide: 0.085 + 0.06 * dice(), off: dice() * 20, curl: 0.55 + 1.15 * dice(), lean: 0.1 + 0.75 * dice(), stands: 0.35 + 0.8 * dice(), late: dice() * 0.28, hand: dice() < 0.5 ? -1 : 1 }));
  for (let a = 0; a < ARMS; a += 1) for (let j = 0; j < JOINTS; j += 1) for (let k = 0; k <= ROUND; k += 1) { const n = (a * JOINTS + j) * (ROUND + 1) + k; own.set([j / (JOINTS - 1), k / ROUND, a], n * 3); if (j < JOINTS - 1 && k < ROUND) { const up = n + ROUND + 1; rows.push(n, n + 1, up, up, n + 1, up + 1); } }
  const limbs = new THREE.BufferGeometry(); limbs.setAttribute("position", new THREE.BufferAttribute(at, 3).setUsage(THREE.DynamicDrawUsage)); limbs.setAttribute("normal", new THREE.BufferAttribute(out, 3).setUsage(THREE.DynamicDrawUsage)); limbs.setAttribute("own", new THREE.BufferAttribute(own, 3)); limbs.setIndex(rows);
  const hide = new THREE.ShaderMaterial({ ...OVER, side: THREE.DoubleSide, uniforms: all, vertexShader: "attribute vec3 own; varying vec3 n, p, o; void main() { o = own; n = normal; p = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }",
    // (Folds across it, ridges along it, and on its inner side two rows of cups.)
    fragmentShader: `precision highp float; varying vec3 n, p, o; ${NOISE} ${LIT} float hill(vec2 q, vec2 a, float w, out float cup) { float rings_ = .5 + .5 * sin(q.x * 330. + 3. * wave(vec3(a * 3., q.x * 40.))), skin = cloudy(vec3(a * 2.2, q.x * 34.) + o.z * 9., 5), s = q.x * 46., side = (q.y - .5) * 6.283; vec2 c = vec2(fract(s) - .5, (abs(side) - .42) * 1.25); float d = length(c); cup = smoothstep(.46, .40, d) * smoothstep(.96, .86, q.x); return skin * .9 + rings_ * .10 * (1. - cup) + cup * (.35 * smoothstep(.20, .34, d) - .3); }
      void main() { vec2 q = o.xy; float a = q.y * 6.2831853, cup, cup2, w = 1.; vec2 r = vec2(cos(a), sin(a)); float h = hill(q, r, w, cup); vec3 f = normalize(n), v = normalize(eye - p); if (dot(f, v) < 0.) f = -f; vec3 dp = dFdx(p), dq = dFdy(p); float hx = dFdx(h), hy = dFdy(h); vec3 c1 = cross(dq, f), c2 = cross(f, dp); float det = dot(dp, c1); vec3 lean = (c1 * hx + c2 * hy) * sign(det) / max(abs(det), 1e-6); f = normalize(f - lean * 4.);
        vec3 c = mix(vec3(.030, .034, .075), vec3(.12, .085, .16), smoothstep(.35, .75, h)); c = mix(c, vec3(.20, .13, .17), cup * .7); vec3 o_ = lights(p, f, v, c, .8); float vein = pow(1. - abs(cloudy(vec3(r * 1.7, q.x * 7.) + o.z * 5. + .8 * wave(vec3(r * 5., q.x * 60.)), 3) * 2. - 1.), 22.) * .8; for (int k = 0; k < ${BOLTS}; k++) o_ += vec3(.16, .34, .8) * vein * dot(tints[k], vec3(.02)) * (1. - q.x); gl_FragColor = vec4(o_, 1.); }` });
  const limb = new THREE.Mesh(limbs, hide); limb.frustumCulled = false; creature.add(limb);
  const murk = createMurk({ kind: "storm", size: storm, r, dense: 0.014, lit: [0.95, 0.42, 0.20], dark: [0.0045, 0.0045, 0.0075], steps, creature, scale });
  const side = V(), up = V(), fore = V(), spot = V(), p = V(), way = V(), nx = V(), ny = V(), step = V(), axis = V(), lie = V(), q = new THREE.Quaternion(), bolts = Array.from({ length: BOLTS }, (_, n) => ({ from: -9, seed: n * 7.7, at: V(), much: 0 })), now = V(); let day = 0;
  const moved = (t, rise) => {
    arms.forEach((arm, a) => {
      const out_ = soft((rise - arm.late) / (1 - arm.late)), c = Math.cos(arm.round), s = Math.sin(arm.round), one = (arm.long * size) / (JOINTS - 1); lie.copy(side).multiplyScalar(c).addScaledVector(fore, s); p.copy(spot).addScaledVector(lie, size * 0.16).addScaledVector(up, -size * 0.25); way.copy(lie).multiplyScalar(0.9).addScaledVector(up, 0.25 + arm.lean).normalize(); axis.copy(lie).cross(up).normalize(); nx.copy(axis); ny.copy(way).cross(nx).normalize();
      for (let j = 0; j < JOINTS; j += 1) {
        const k = j / (JOINTS - 1), wide = arm.wide * size * (Math.pow(1 - k, 0.72) * 0.94 + 0.035) * (1 + 0.5 * Math.exp(-k * 14)); // It lies rolled up in the cloud, and unrolls: up first, then over, its end last.
        const coil = (1 - out_) * 0.17 * (0.3 + k), wave = 0.042 * Math.sin(t * 0.19 + arm.off - k * 5.2) + 0.022 * Math.sin(t * 0.31 + arm.off * 2 - k * 9), hook = 0.21 * arm.curl * k ** 3.2 * (1 + 0.35 * Math.sin(t * 0.23 + arm.off)), stand = -0.030 * Math.exp(-((k - 0.18) ** 2) * 60) * out_ * arm.stands;
        q.setFromAxisAngle(axis, stand + wave + (hook + coil) * arm.hand); way.applyQuaternion(q); nx.applyQuaternion(q); ny.applyQuaternion(q); q.setFromAxisAngle(up, 0.034 * Math.sin(t * 0.13 + arm.off * 3 - k * 4)); way.applyQuaternion(q); nx.applyQuaternion(q); ny.applyQuaternion(q); axis.applyQuaternion(q);
        for (let m = 0; m <= ROUND; m += 1) { const b = (m / ROUND) * Math.PI * 2, n = ((a * JOINTS + j) * (ROUND + 1) + m) * 3; step.copy(nx).multiplyScalar(Math.cos(b)).addScaledVector(ny, Math.sin(b)); out[n] = step.x; out[n + 1] = step.y; out[n + 2] = step.z; at[n] = p.x + step.x * wide; at[n + 1] = p.y + step.y * wide; at[n + 2] = p.z + step.z * wide; }
        p.addScaledVector(way, one);
      }
    }); limbs.attributes.position.needsUpdate = true; limbs.attributes.normal.needsUpdate = true;
  };
  return {
    group: murk.group,
    put: ({ middle, up: north, ahead, rise, t, much = 1, day: day_ = 0 }) => {
      up.copy(north).normalize(); fore.copy(ahead).addScaledVector(up, -ahead.dot(up)).normalize(); side.copy(up).cross(fore); day = day_; now.copy(up).multiplyScalar(r).add(middle); spot.copy(up).multiplyScalar(r - size * 0.72 + size * 0.50 * rise).add(middle);
      // Its crown leans towards him: out of the cloud come its eyes.
      way.copy(fore).multiplyScalar(0.94).addScaledVector(up, 0.10 + 0.05 * Math.sin(t * 0.17)).addScaledVector(side, 0.12 * Math.sin(t * 0.11)).normalize(); lie.copy(up).cross(way).normalize(); step.copy(way).cross(lie); body.matrixAutoUpdate = false; body.matrix.copy(turn.makeBasis(lie, step, way)).scale(axis.setScalar(size * 1.25)).setPosition(spot); moved(t, rise);
      // Flashes, each from somewhere in the storm about it: behind it as often as not, so that it stands before them.
      bolts.forEach((one, n) => { const beat = t * (0.24 + 0.05 * n) + one.seed, k = Math.floor(beat), f = (beat - k) * 4.2; if (one.from !== k) { one.from = k; const own_ = sameDice(k * 31 + n * 7 + 1), a = own_() * 6.283, far = 0.5 + 1.5 * own_(), behind = n % 2 === 0; one.at.copy(now).addScaledVector(side, Math.cos(a) * size * far).addScaledVector(fore, (behind ? -1.1 - own_() : Math.sin(a) * far) * size).addScaledVector(up, size * (0.02 + 0.42 * own_())); one.much = own_() < 0.85 ? 0.6 + own_() : 0; }
        const on = calm ? 0.16 : Math.exp(-f * 2.6) + 0.75 * (f > 0.32 ? Math.exp(-(f - 0.32) * 3.2) : 0) + 0.6 * (f > 0.85 ? Math.exp(-(f - 0.85) * 2.4) : 0); one.on = one.much * on * 1.5; spots[n].set(one.at.x, one.at.y, one.at.z, size * 1.1); tints[n].set(0.62, 0.74, 1).multiplyScalar(one.on * 1.3); });
      murk.put({ at: now, up, front: fore, much, sunny: day, lights: [...bolts.map((one) => ({ at: one.at, tint: [0.5, 0.64, 1], much: one.on * 0.5, wide: size * 1.5 })), { at: spot, tint: [0.10, 0.22, 0.5], much: 0.05 + 0.03 * Math.sin(t * 0.5), wide: size * 0.9 }] });
    },
    set: (how) => { all.eye.value.copy(how.camera.position); all.sun.value.copy(how.sun); all.day.value = day; all.seconds.value = how.seconds; murk.set(how); },
    dispose: () => { g.dispose(); skin.dispose(); limbs.dispose(); hide.dispose(); murk.dispose(); },
  };
};
