/*! Open Historia — a world blown up, seen from a ship or from the ground of another © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A Sunderer opens and fires at the world he flies round; cracks run round that world till it bursts. One thing for scene.js to put among what is far off (`add`): the weapon, the fire, what is
// thrown out and the pieces of the world itself (weapons/look/breaking.js). The cracks are drawn by the world's own ground (planet.js, `cracked`), which is there till the light of the burst hides
// that the pieces take its place. Everything is measured in the world's own size, its middle at 0. Nothing here touches the game, or hurts his ship.
import * as THREE from "three";
import { METRES, SHIP_METRES } from "../../../runtime/space/shipSizes.js";
import { sameDice } from "../../../runtime/space/age/galaxyShape.js";
import { createBreaking } from "../weapons/look/breaking.js";
import { createSatellite, LONG } from "../weapons/look/satellite.js";
import { createStrike } from "../weapons/look/strike.js";
import { heightAt } from "../world/worldMaps.js";

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = (v) => Math.max(0, Math.min(1, v)), ease = (from, over, s) => { const t = clamp((s - from) / over); return t * t * (3 - 2 * t); };
// When each part of it begins, in seconds: the bow opens and draws light in, the beam burns, the cracks run, the beam goes out, and it bursts.
export const WHEN = Object.freeze({ fires: 5.8, cracks: 6.4, ends: 15.4, bursts: 16.6, rests: 32, over: 64 });
const ADDED = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor }, OVER = { transparent: true, premultipliedAlpha: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor };
const SEEN = "vec3 seenAs(vec3 c) { return pow(1. - exp(-max(c, 0.) * 1.6), vec3(.8)); }", FIRE = "vec3 fire(float h) { h = clamp(h, 0., 2.2); return vec3(2.4, .52, .07) * h * h + vec3(1.5, 1.3, .9) * pow(h, 4.2) * .9 + vec3(.5, .03, 0.) * h; }";

// Smoke and flame are looked up in a small block of noise that joins itself on every side: worked out for each point they would be far too slow.
const SIDE = 48;
const noiseBlock = () => {
  const dice = sameDice(431), nets = [4, 8, 16, 24].map((many) => ({ many, at: Float32Array.from({ length: many ** 3 }, () => dice()) })), data = new Uint8Array(SIDE ** 3);
  const wave = ({ many, at }, x, y, z) => { const a = Math.floor(x), b = Math.floor(y), c = Math.floor(z), s = (t) => t * t * (3 - 2 * t), u = s(x - a), v = s(y - b), w = s(z - c), g = (i, j, k) => at[((i % many) * many + (j % many)) * many + (k % many)], m = (p, q, t) => p + (q - p) * t; return m(m(m(g(a, b, c), g(a + 1, b, c), u), m(g(a, b + 1, c), g(a + 1, b + 1, c), u), v), m(m(g(a, b, c + 1), g(a + 1, b, c + 1), u), m(g(a, b + 1, c + 1), g(a + 1, b + 1, c + 1), u), v), w); };
  for (let z = 0, n = 0; z < SIDE; z += 1) for (let y = 0; y < SIDE; y += 1) for (let x = 0; x < SIDE; x += 1, n += 1) { let sum = 0, by = 0.5; for (const net of nets) { const k = net.many / SIDE; sum += wave(net, x * k, y * k, z * k) * by; by *= 0.5; } data[n] = Math.round(255 * clamp((sum / 0.9375 - 0.5) * 1.7 + 0.5)); }
  const block = new THREE.Data3DTexture(data, SIDE, SIDE, SIDE); block.format = THREE.RedFormat; block.wrapS = block.wrapT = block.wrapR = THREE.RepeatWrapping; block.minFilter = block.magFilter = THREE.LinearFilter; block.unpackAlignment = 1; block.needsUpdate = true; return block;
};

// The pictures breaking.js cuts its pieces from, out of the maps the world is drawn from in planet.js.
const picturesOf = ({ heights, base, clouds }, look) => {
  const w = 1024, h = 512, skin = new Uint8Array(w * h * 4), sea = look.sea;
  for (let y = 0; y < h; y += 1) { const la = (0.5 - (y + 0.5) / h) * Math.PI, v = base.merc ? 0.5 - Math.log(Math.tan(Math.PI / 4 + Math.max(-1.4748, Math.min(1.4748, la)) / 2)) / (2 * Math.PI) : (y + 0.5) / h, by = Math.min(base.h - 1, Math.floor(v * base.h)), hy = Math.min(heights.h - 1, Math.floor(((y + 0.5) / h) * heights.h));
    for (let x = 0; x < w; x += 1) { const at = (y * w + x) * 4, b = (by * base.w + Math.min(base.w - 1, Math.floor(((x + 0.5) / w) * base.w))) * 4, k = (hy * heights.w + Math.min(heights.w - 1, Math.floor(((x + 0.5) / w) * heights.w))) * 4, wet = heightAt(heights.data[k], heights.data[k + 1]) < sea; skin[at] = wet ? 14 : base.data[b]; skin[at + 1] = wet ? 62 : base.data[b + 1]; skin[at + 2] = wet ? 104 : base.data[b + 2]; skin[at + 3] = 255; } }
  const picture = ({ w: wide, h: high, data }) => { const one = new THREE.DataTexture(new Uint8Array(data.buffer, data.byteOffset, data.byteLength), wide, high); one.wrapS = THREE.RepeatWrapping; one.minFilter = one.magFilter = THREE.LinearFilter; one.needsUpdate = true; return one; };
  return { heights: picture(heights), clouds: picture(clouds), skin: picture({ w, h, data: skin }) };
};

// The fire that fills the place of the world and spreads: seen into, some way at a time. It starts white, goes orange and red, and is brown smoke in the light of the star at last.
const createFire = (all) => new THREE.Mesh(new THREE.SphereGeometry(1.02, 48, 32), new THREE.ShaderMaterial({ ...OVER, depthTest: false, side: THREE.BackSide, uniforms: all,
  vertexShader: "uniform float wide; uniform vec3 eye; varying vec3 to; void main() { vec3 p = position * wide; to = p - eye; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }",
  fragmentShader: `precision highp float; precision highp sampler3D; varying vec3 to; uniform sampler3D block; uniform vec3 eye, sun; uniform float wide, since, heat, thick, hollow; ${SEEN} ${FIRE}
    float at(vec3 p) { return texture(block, p).r; }
    void main() { vec3 d = normalize(to), e = eye / wide; float b = dot(e, d), c = dot(e, e) - 1., q = b * b - c; if (q <= 0.) discard; q = sqrt(q); float near = max(0., -b - q), far = -b + q; if (far <= near) discard;
      const int STEPS = 34; float dt = (far - near) / float(STEPS), t = near + dt * fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453), clear = 1.; vec3 sum = vec3(0.);
      for (int n = 0; n < STEPS; n++, t += dt) { vec3 p = e + d * t; float r = length(p); vec3 way = p / max(r, .001);
        float big = at(p * .55 + vec3(.13, .4, .7) - way * since * .010), mid = at(p * 1.55 - way * since * .022 + big * .16), small = at(p * 4.6 + mid * .22 - way * since * .03), n_ = big * .5 + mid * .33 + small * .17;
        float edge = r + (.5 - n_) * 1.05, body = smoothstep(.86, .4, edge) * smoothstep(1., .72, r) * mix(1., smoothstep(.06, .62, r + (n_ - .5) * .5), hollow); float dense = body * smoothstep(.34, .72, n_ + .16 * (1. - hollow)); if (dense < .004) continue;
        float warm = heat * (1.42 - r * .95 + (mid - .5) * 1.5 + (small - .5) * .9), a = 1. - exp(-dense * thick * dt * 9.); vec3 glow = fire(warm);
        float lit = .5 + .5 * dot(way, sun), veil = at((p + sun * .09) * 1.55 - way * since * .022 + big * .16); glow += vec3(.30, .225, .165) * (.10 + 1.05 * lit * smoothstep(.75, .3, veil)) * .8; sum += clear * a * glow; clear *= 1. - a; if (clear < .02) break; }
      float a = 1. - clear; if (a < .003) discard; gl_FragColor = vec4(seenAs(sum), a * .97); }` }));

// What goes out from it faster than anything: a ball of thin light, and a sheet of glowing dust round its middle.
const createFront = (all) => {
  const ball = new THREE.Mesh(new THREE.SphereGeometry(1, 96, 64), new THREE.ShaderMaterial({ ...ADDED, depthTest: false, side: THREE.DoubleSide, uniforms: all, vertexShader: "uniform float out_; varying vec3 n, p; void main() { n = position; p = position * out_; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }",
    fragmentShader: `precision highp float; precision highp sampler3D; varying vec3 n, p; uniform sampler3D block; uniform vec3 eye; uniform float front, since; void main() { float edge = 1. - abs(dot(normalize(n), normalize(eye - p))), rough = texture(block, n * .8 + since * .01).r * texture(block, n * 2.7 - since * .012).r; float a = pow(edge, 7.) * (.25 + 2.2 * rough) + .012 * edge; gl_FragColor = vec4(mix(vec3(1., .5, .2), vec3(.62, .8, 1.), pow(edge, 3.)) * a * front, 0.); }` }));
  const flat = new THREE.RingGeometry(0.02, 1, 160, 24), sheet = new THREE.Mesh(flat, new THREE.ShaderMaterial({ ...ADDED, side: THREE.DoubleSide, uniforms: all, vertexShader: "uniform float ring; varying vec2 q; varying vec3 p; void main() { q = position.xy; vec4 w = modelMatrix * vec4(position * ring, 1.); p = position * ring; gl_Position = projectionMatrix * viewMatrix * w; }",
    fragmentShader: `precision highp float; precision highp sampler3D; varying vec2 q; varying vec3 p; uniform sampler3D block; uniform float ringing, since; void main() { float r = length(q); vec2 way = q / max(r, .001); float rays = texture(block, vec3(way * 1.9, .3)).r, fine = texture(block, vec3(way * 6.3, r * .5 - since * .05)).r, waves = texture(block, vec3(q * 2.4, since * .02)).r, k = r / (.9 + .1 * smoothstep(.2, .8, rays)); float a = smoothstep(.5, .93, k) * smoothstep(1., .93, k) * (.08 + 2.2 * fine * fine * (.3 + waves)); a += .16 * exp(-pow((r - .985) / .009, 2.)) * (.3 + fine); gl_FragColor = vec4(mix(vec3(1., .42, .12), vec3(1., .82, .6), smoothstep(.75, 1., k)) * a * ringing, 0.); }` }));
  return { ball, sheet };
};

// Pieces that burn as they fly, each with what it leaves behind it.
const STREAMS = 1500;
const createStreams = (all) => {
  const dice = sameDice(9), flat = new THREE.PlaneGeometry(2, 1, 1, 8), g = new THREE.InstancedBufferGeometry(), way = new Float32Array(STREAMS * 3), own = new Float32Array(STREAMS * 4); flat.translate(0, 0.5, 0); g.index = flat.index; g.setAttribute("position", flat.attributes.position);
  // (They leave in bundles, as what breaks does, not evenly all round.)
  const bundles = Array.from({ length: 46 }, () => V(dice() - 0.5, dice() - 0.5, dice() - 0.5).normalize());
  for (let n = 0; n < STREAMS; n += 1) { const v = V(dice() - 0.5, dice() - 0.5, dice() - 0.5).normalize(); if (n % 3) v.multiplyScalar(0.05 + 0.3 * dice()).add(bundles[Math.floor(dice() * bundles.length)]).normalize(); way.set(v.toArray(), n * 3); own.set([0.35 + 2.9 * dice() ** 2.4, 0.0022 + 0.011 * dice() ** 5, dice(), 0.35 + dice()], n * 4); }
  g.setAttribute("way", new THREE.InstancedBufferAttribute(way, 3)); g.setAttribute("own", new THREE.InstancedBufferAttribute(own, 4)); g.instanceCount = STREAMS;
  return new THREE.Mesh(g, new THREE.ShaderMaterial({ ...ADDED, side: THREE.DoubleSide, uniforms: all,
    vertexShader: `attribute vec3 way; attribute vec4 own; uniform float since; uniform vec3 eye; varying vec2 q; varying vec4 k; varying float cool; float gone(float t) { return .72 + own.x * (1. - exp(-max(0., t) * .34)) * 2.1 + own.x * max(0., t) * .05; }
      void main() { q = position.xy; k = own; float t = since - own.z * .35, back = min(t, .16 + .9 * own.w * smoothstep(0., 5., t)); cool = exp(-t * (.13 + .16 * own.z)); float d = mix(gone(t), gone(t - back), q.y); vec3 bend = cross(way, vec3(own.z - .5, own.w - .8, .3)) * .05 * (d - .72); vec3 p = way * d + bend, along = normalize(way + bend * .3), side = normalize(cross(along, eye - p) + 1e-5); float far = length(eye - p); p += side * q.x * max(own.y * (1. - .35 * q.y), far * .00055) * 2.6; gl_Position = t <= 0. ? vec4(2., 2., 2., 1.) : projectionMatrix * modelViewMatrix * vec4(p, 1.); }`,
    fragmentShader: `precision highp float; precision highp sampler3D; varying vec2 q; varying vec4 k; varying float cool; uniform sampler3D block; uniform float since; ${FIRE} void main() { float x = abs(q.x), nose = smoothstep(0., .035, q.y - x * x * .06), head = exp(-q.y * 26.) * smoothstep(.55, .1, x) * nose * 1.6, torn = texture(block, vec3(q.x * .3 + k.z * 7., q.y * 1.6 - since * .12, k.z * 3.)).r, tail = pow(1. - q.y, 1.8) * smoothstep(1., .0, x + (torn - .4) * .9) * nose; gl_FragColor = vec4((fire(1.35 * cool) * head * 1.5 + fire(.92 * cool * (1. - .75 * q.y)) * tail * (.35 + torn)) * smoothstep(.02, .12, cool), 0.); }` }));
};

// The light of it: over all he sees for a moment, and round the place it comes from for longer.
const NONE = V(), STILL = new THREE.Quaternion();
const createLight = (all) => {
  const round = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ ...ADDED, depthTest: false, uniforms: all, vertexShader: "varying vec2 q; void main() { q = position.xy; vec4 w = modelViewMatrix * vec4(0., 0., 0., 1.); w.xy += q * 7. * length(modelMatrix[0].xyz); gl_Position = projectionMatrix * w; }", fragmentShader: "varying vec2 q; uniform float shine; uniform vec3 hue; void main() { float d = length(q); gl_FragColor = vec4((hue * (.16 / (.09 + d * d * 22.) - .007) + vec3(1., .95, .85) * exp(-d * d * 120.) * 1.4) * smoothstep(1., .5, d) * shine, 0.); }" }));
  const whole = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ ...ADDED, depthTest: false, uniforms: all, vertexShader: "void main() { gl_Position = vec4(position.xy, 0., 1.); }", fragmentShader: "uniform float flash; uniform vec3 hue; void main() { gl_FragColor = vec4(mix(hue, vec3(1.), min(1., flash)) * flash, 0.); }" })); return { round, whole };
};

/** `world`: { maps, look } as places.js gives it; `r`: half across, in the scene's lengths; `from`: the way from its middle to the weapon, `aside`: the way he looks at both; `calm`: he asked for less motion; `stands`: how the weapon is turned, where it stood there already, and `high`: how far its bow is from the middle of the world, in the world's size (arms.js).
    `begin(at)` starts it, or has it as it is so many seconds on. `set({ eye, sun, dt, seconds })` once a picture gives { stage, crack, gone, light: how much of its fire falls on what is near, cold: how much of the weapon's blue light, pool, ring: that light on the ground and how far round the blow has run, shake, left: how large what is in the way still is }. */
export const createBlast = ({ world, r, from, aside, stands = null, high = 1.8, calm = false }) => {
  const up = V(...from).normalize(), all = { block: { value: noiseBlock() }, eye: { value: V() }, sun: { value: V(1, 0, 0) }, since: { value: 0 }, wide: { value: 1 }, heat: { value: 0 }, thick: { value: 1 }, hollow: { value: 0 }, out_: { value: 1 }, front: { value: 0 }, ring: { value: 1 }, ringing: { value: 0 }, shine: { value: 0 }, flash: { value: 0 }, hue: { value: V(1, 0.6, 0.28) } };
  const maps = picturesOf(world.maps, world.look), { bars } = world.look, across = up.clone().cross(V(0.3, 0.2, 0.93)).normalize(), pieces = createBreaking(maps, { from: up.toArray(), road: across.toArray(), air: [0, 0, 0], cloudy: Math.min(1, bars.air * bars.water * 2), wild: 1.75 }), strike = createStrike({ from: up.toArray() });
  const fire = createFire(all), { ball, sheet } = createFront(all), streams = createStreams(all), { round, whole } = createLight(all), group = new THREE.Group(), parts = [fire, ball, sheet, streams, round, whole]; sheet.quaternion.setFromUnitVectors(V(0, 0, 1), up.clone().addScaledVector(across, 0.32).normalize());
  // (The fire lies behind the pieces: they are seen dark against it.)
  [[fire, -3], [ball, 8], [sheet, 7], [streams, 6.8], [round, 9], [whole, 10]].forEach(([one, order]) => { one.renderOrder = order; one.frustumCulled = false; }); pieces.group.children.forEach((one) => { one.renderOrder += 1; }); strike.group.children.forEach((one, n) => { one.renderOrder = 6 + n * 0.1; }); group.add(pieces.group, strike.group, ...parts); group.scale.setScalar(r);
  // (As large as it really is beside his ship, whatever the size of the world.)
  const SMALL = SHIP_METRES.sunderer / METRES / LONG / r, BOW = high, weapon = createSatellite({ reach: (BOW - 0.99) / SMALL + 0.95, metres: SHIP_METRES.sunderer / LONG }), side = V(...aside).addScaledVector(up, -V(...aside).dot(up)).normalize().negate(), facing = stands?.clone() || new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(up.clone().cross(side), up, side)).multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), 0.35)); weapon.order(5);
  let s = -1; const eye = V(), sun = V(), spot = V(), undone = new THREE.Quaternion(), turned = new THREE.Quaternion(), lamp = V(), under = up.clone().negate(), at = up.clone().multiplyScalar(r * (BOW - 1.9 * SMALL)), told = { stage: "waits", crack: 0, pool: 0, ring: 0, cold: 0, gone: false, light: 0, shake: 0, left: 1, seconds: 0 };
  // `by`, `turn`: as in arms.js.
  const set = ({ eye: his, sun: shone, dt = 0, seconds = 0, by = NONE, turn = STILL }) => {
    if (s >= 0) s += dt; undone.copy(turn).invert(); group.position.copy(by); group.quaternion.copy(turn); eye.copy(his).sub(by).applyQuaternion(undone).divideScalar(r); sun.copy(shone).applyQuaternion(undone); all.eye.value.copy(eye); all.sun.value.copy(sun); const now = Math.max(0, s), b = now - WHEN.bursts, burst = s >= 0 && b > 0, fires = s < 0 ? 0 : ease(WHEN.fires, 0.3, now) * (1 - ease(WHEN.ends, 0.5, now)), kick = now < WHEN.fires ? 0 : Math.exp(-(now - WHEN.fires) * 1.8), gather = s < 0 ? 0 : ease(1.4, 2.6, now) * (1 - ease(WHEN.fires - 0.7, 0.5, now)), dim = ease(WHEN.fires - 0.75, 0.45, now) * (1 - ease(WHEN.fires - 0.1, 0.15, now)), /* (It draws all its light in, and holds its breath a moment.) */ charge = s < 0 ? 0.12 : (0.12 + 0.88 * ease(1.2, 3.6, now) * (1 - 0.95 * ease(WHEN.ends, 1.4, now))) * (1 - 0.72 * dim) * (1 + (calm ? 0.2 : 0.7) * kick * fires), t = burst ? Math.min(4.3, 0.34 * (1 - Math.exp(-b * 1.6)) + 0.115 * b) : 0;
    // (The weapon stands through it all: a little thrown back and slowly in its place again, dark before the light and then lit by the fire where the world was.)
    const back = burst ? 0.045 * ease(0, 1.6, b) * (1 - ease(9, 20, b)) : 0, glow = burst ? ease(0.1, 0.9, b) * Math.exp(-b * 0.07) * (1 - ease(18, 11, b)) : 0; lamp.copy(sun).lerp(under, glow * 0.75).normalize();
    spot.copy(at).addScaledVector(up, r * back).applyQuaternion(turn).add(by); weapon.set({ x: spot.x, y: spot.y, z: spot.z, size: r * SMALL, facing: turned.copy(turn).multiply(facing), sun: lamp.applyQuaternion(turn).toArray(), eye: his, tint: [1, 0.95 - 0.42 * glow, 0.86 - 0.66 * glow], seconds, open: s < 0 ? 0 : ease(0.3, 2.6, now) * (1 - ease(10, 6, b)), charge, gather, rings: fires * (1 + 0.9 * kick) + 0.05 * gather, much: b < WHEN.rests ? 1 : 0 });
    strike.set({ seconds: now, sun: sun.toArray(), eye, much: fires * (1 + 0.6 * kick), burst: 1 - Math.exp(-Math.max(0, now - WHEN.fires) * 1.5) }); pieces.group.visible = burst && b > 0.12; if (pieces.group.visible) pieces.set({ part: 1 + t, seconds: now, sun: sun.toArray(), eye });
    // (Who stands in the middle of it is not blinded by it: the nearer his ship, the less light lies over all, so that he sees what flies past him.)
    const close = 1 - clamp((eye.length() - 1.25) / 1.75);
    all.since.value = Math.max(0, b); all.wide.value = burst ? 0.9 + 1.45 * (1 - Math.exp(-b * 0.42)) + 0.012 * b : 0.9; all.heat.value = burst ? 0.16 + 1.5 * Math.exp(-b * 0.2) : 0; all.thick.value = burst ? 1.5 * (1 - 0.35 * close) * Math.exp(-b * 0.12) * (1 - ease(26, 26, b)) : 0; all.hollow.value = ease(1.5, 9, b); fire.visible = burst && all.thick.value > 0.01;
    all.out_.value = 1 + Math.max(0, b) * 1.35; all.front.value = burst ? ease(0, 0.3, b) * Math.exp(-b * 0.42) * 1.25 : 0; ball.visible = all.front.value > 0.01; all.ring.value = 1 + Math.max(0, b) * 1.15; all.ringing.value = burst ? ease(0.1, 0.5, b) * Math.exp(-b * 0.26) * 1.15 * (1 - 0.7 * close) : 0; sheet.visible = all.ringing.value > 0.01; streams.visible = burst && b < 34;
    const swell = s < 0 ? 0 : ease(WHEN.ends - 1, WHEN.bursts - WHEN.ends + 1, now); all.shine.value = burst ? 1.5 * Math.exp(-b * 0.55) + 0.5 * Math.exp(-b * 0.12) : 0.22 * swell * swell; all.shine.value *= 1 - 0.85 * close; round.visible = all.shine.value > 0.004; all.flash.value = burst ? (calm ? 0.35 * ease(0, 0.6, b) : ease(0, 0.09, b) * 1.6) * (1 - 0.25 * close) * Math.exp(-Math.max(0, b - 0.12) * (1.9 + 1.6 * close)) : 0; whole.visible = all.flash.value > 0.004; all.hue.value.set(1, 0.5 + 0.38 * Math.exp(-Math.max(0, b) * 0.5), 0.17 + 0.6 * Math.exp(-Math.max(0, b) * 0.6));
    // (What goes out from it shakes his ship as it goes by.)
    const far = eye.length(), passes = burst ? b - (far - 1) / 1.35 : -9, rumble = s < 0 ? 0 : 0.12 * ease(WHEN.cracks, 8, now) * (burst ? 0 : 1); group.visible = s >= 0;
    Object.assign(told, { seconds: now, stage: s < 0 ? "waits" : burst ? (b > WHEN.over ? "over" : "burst") : now > WHEN.fires ? "fires" : "opens", crack: s < 0 ? 0 : ease(WHEN.cracks, WHEN.bursts - WHEN.cracks, now) ** 0.8, pool: 0.55 * gather * (0.4 + 0.6 * charge) + fires * (0.8 + 2.2 * kick), ring: now > WHEN.fires + 0.15 && !burst ? Math.min(1, ((now - WHEN.fires - 0.15) / 9.5) ** 0.9) : 0, cold: 0.7 * gather * charge + fires * (0.5 + (calm ? 0.4 : 1.6) * kick), gone: burst && b > 0.12, light: burst ? 5 * Math.exp(-b * 1.5) + 1.6 * Math.exp(-b * 0.13) : 0.25 * told.crack , shake: calm ? 0 : rumble + 0.05 * gather + 0.45 * kick * fires + (burst ? 0.35 * Math.exp(-b * 2) : 0) + (passes > 0 ? Math.exp(-passes * 1.1) * Math.min(1, 6 / far) : 0), left: burst ? 0.04 : 1 }); return told;
  };
  return { group, weapon: weapon.back, up, told, begin: (at = 0) => { s = at; }, wait: () => { s = -1; }, get running() { return s >= 0; }, set, dispose: () => { pieces.dispose(); strike.dispose(); weapon.dispose(); for (const one of parts) { one.geometry.dispose(); one.material.dispose(); } all.block.value.dispose(); for (const one of Object.values(maps)) one.dispose(); } };
};
