/*! Open Historia — comets on the one map © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Three real ones go round the Sun (their paths: Wikipedia, read 27 December 2026), and one to three made-up ones round most other stars. When he comes to the
// star each is where it is on the day of the game, and from there it goes on along its path while he looks, far faster than life, or he would never see it move.
// A comet is a small dark thing far out. As it swings past its star it wraps itself in a glowing cloud, and gas and dust stream off it: every grain goes on the
// way the comet had when it left, and is blown away from the star. So the tail points away from the star and still hangs back and bends, as a real one does.
// Seen only: nothing in the game asks for them.
import * as THREE from "three";
import { sameDice } from "../../../runtime/space/age/galaxyShape.js";
import { seedOf } from "../../../runtime/space/age/madeGround.js";
import { NOISE } from "../works/real/kit.js";
import { C, HALF_LENS, outOf, S, smooth } from "./levels.js";

const RAD = Math.PI / 180, TAU = Math.PI * 2, dayOf = (date) => Date.parse(`${date}T00:00:00Z`) / 864e5;
// `a`: half its path's length, in AU; `e`: how long drawn; `years`: one time round; `last`: a day it was nearest; `node`, `peri`, `lean`: how the path lies.
const REAL = [
  { key: "encke", name: "Comet Encke", a: 2.218, e: 0.84711, years: 3.304, last: "2023-10-22", node: 334.01, peri: 187.28, lean: 11.34 },
  { key: "67p", name: "Comet 67P", a: 3.457, e: 0.64989, years: 6.43, last: "2021-11-02", node: 36.33, peri: 22.15, lean: 3.87 },
  { key: "halley", name: "Halley's Comet", a: 17.737, e: 0.96658, years: 75.47, last: "1986-02-09", node: 59.396, peri: 112.05, lean: 161.96 },
];
const spotAt = (one, real) => { const r = (one.a * (1 - one.e * one.e)) / (1 + one.e * Math.cos(real)), u = one.peri * RAD + real, x = r * Math.cos(u), y = r * Math.sin(u) * Math.cos(one.lean * RAD), out = outOf(r), turn = Math.atan2(y, x) + one.node * RAD; return { r, x: out * Math.cos(turn), y: out * Math.sin(turn) }; };
const kept = new Map();
export const cometsOf = (star) => {
  if (star.sun) return REAL; if (star.hole) return []; if (kept.has(star.key)) return kept.get(star.key);
  const dice = sameDice(seedOf(star.key) + 401), many = dice() < 0.2 ? 0 : 1 + Math.floor(dice() * 2.6), all = Array.from({ length: many }, (_, n) => { const near = 0.45 + dice() * 1.1, e = 0.62 + dice() * 0.24, a = near / (1 - e); return { key: `${star.key}:c${n}`, name: "", a, e, years: a ** 1.5, last: `20${10 + Math.floor(dice() * 9)}-0${1 + Math.floor(dice() * 9)}-11`, node: dice() * 360, peri: dice() * 360, lean: dice() * 20 }; });
  if (kept.size > 200) kept.clear(); kept.set(star.key, all); return all;
};
const tailAt = (r) => smooth(3.6, 1.1, r);
// Where one is on a day, from its star, in light years as the map draws them; `r` how far off it really is, in AU; `tail` 0 to 1.
export const cometAt = (one, date) => cometOn(one, dayOf(date));
// (`day`: a date as days since 1970, with the part of it that has gone.)
export const cometOn = (one, day) => {
  let mean = (((day - dayOf(one.last)) / (one.years * 365.25)) % 1) * TAU; if (mean > Math.PI) mean -= TAU; else if (mean < -Math.PI) mean += TAU; let E = mean + one.e * Math.sin(mean);
  for (let n = 0; n < 30; n += 1) E -= (E - one.e * Math.sin(E) - mean) / (1 - one.e * Math.cos(E)); const real = 2 * Math.atan2(Math.sqrt(1 + one.e) * Math.sin(E / 2), Math.sqrt(1 - one.e) * Math.cos(E / 2)), at = spotAt(one, real);
  return { ...at, real, tail: tailAt(at.r) };
};
const PARTS = 480; export const pathOf = (one) => Array.from({ length: PARTS + 1 }, (_, n) => spotAt(one, ((n * 2) / PARTS - 1) * Math.PI));
// Its way while he looks: `on(real, seconds)` is where it has come to from there, `going` the same with how fast it goes, in light years of the map a second. So fast in the picture that he sees it go, light years of the map a second, and
// two and a half times that close to its star.
const PACE = 0.0008;
export const wayOf = (one) => {
  const path = pathOf(one), when = [0]; for (let n = 1; n <= PARTS; n += 1) { const a = path[n - 1], b = path[n]; when.push(when[n - 1] + Math.hypot(b.x - a.x, b.y - a.y) / (PACE * (1 + 0.8 * tailAt((a.r + b.r) / 2)))); } const round = when[PARTS];
  const at = (t) => { t = ((t % round) + round) % round; let a = 0, b = PARTS; while (b - a > 1) { const mid = (a + b) >> 1; if (when[mid] <= t) a = mid; else b = mid; } const part = (t - when[a]) / (when[b] - when[a]), p = path[a], q = path[b], mix = (k) => p[k] + (q[k] - p[k]) * part, r = mix("r"); return { r, x: mix("x"), y: mix("y"), dx: q.x - p.x, dy: q.y - p.y, tail: tailAt(r) }; }, slow = (t) => { const a = at(t - 0.4), b = at(t + 0.4); return { ...at(t), vx: (b.x - a.x) / 0.8, vy: (b.y - a.y) / 0.8 }; };
  return { round, on: (real, seconds) => { const n = ((real / Math.PI + 1) / 2) * PARTS, a = Math.min(PARTS - 1, Math.max(0, Math.floor(n))); return at(when[a] + (when[a + 1] - when[a]) * (n - a) + seconds); }, going: (real, seconds) => { const n = ((real / Math.PI + 1) / 2) * PARTS, a = Math.min(PARTS - 1, Math.max(0, Math.floor(n))); return slow(when[a] + (when[a + 1] - when[a]) * (n - a) + seconds); } };
};

const ADDS = { transparent: true, depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor };
// What streams off it. `life`: how many seconds a grain is seen for; `quick`: how fast it leaves; `push`: how hard the star blows it on, for the two sides of the
// tail (fine dust goes farther than coarse, which is why dust fans out); `wide`: how fast it spreads.
export const STREAMS = Object.freeze({ gas: { life: 0.36, quick: 0.0175, push: [0.01, 0.01], wide: 0.0005 }, dust: { life: 2.4, quick: 0.0012, push: [-0.0002, 0.0026], wide: 0.00026 } });
// Where a grain is that left the comet at `from` (`going` of its way) `age` seconds ago. `side`: 0 to 1, from one side of the tail to the other. `light`: where the
// light that blows it comes from, measured from the star.
export const grainAt = (from, { quick, push }, age, side = 0.5, light = { x: 0, y: 0 }) => {
  const dx = from.x - light.x, dy = from.y - light.y, d = Math.hypot(dx, dy) || 1, by = (0.45 + 0.55 * from.tail) * (quick * age + 0.5 * (push[0] + (push[1] - push[0]) * side) * age * age); return { x: from.x + from.vx * age + (dx / d) * by, y: from.y + from.vy * age + (dy / d) * by };
};

// (`q`: across the tail, -1 to 1, and along it, 0 to 1. `left`: when what is there left the comet, so that what is thicker or thinner drifts out with it.)
const STREAM = `precision highp float; varying vec2 q; varying float left, live; uniform float much, seed, dusty; ${NOISE}
  void main() {
    float y = q.x, k = q.y, end = pow(1. - k, 1.6) * smoothstep(0., .1, k); vec3 c;
    if (dusty > .5) { float body = exp(-y * y * 3.2) - .04, bands = .74 + .4 * wave(vec3(y * 1.6, left * 1.7, seed)) + .28 * wave(vec3(y * 7., left * .5, seed + 5.)) * k; c = vec3(1., .88, .70) * max(0., body) * bands * end * .8; }
    else { float body = exp(-y * y * 4.5) - .011, rays = .35 + .8 * wave(vec3(y * 4.2 + .5 * sin(left * .8), left * 3., seed)) + .75 * pow(wave(vec3(y * 9., left * .3, seed + 3.)), 2.), knots = .75 + .5 * wave(vec3(y * 1.5, left * 9., seed + 8.)); c = mix(vec3(.62, .82, 1.), vec3(.30, .52, 1.), smoothstep(0., .5, k)) * max(0., body) * rays * knots * end * .34; }
    c = 1. - exp(-c * live * 1.5); if (max(c.r, c.b) < .002) discard; gl_FragColor = vec4(c * much, 1.);
  }`;
// The cloud round it: brightest at its heart, thinning out softly, and pressed a little flat on the side of the star.
const CLOUD = `precision highp float; varying vec2 q; uniform float much, tail, small; uniform vec2 sun;
  void main() { float d = length(q); if (d > 1.) discard; float to = dot(q / max(d, .001), sun), r = d * (1. + .28 * max(0., to)), rim = smoothstep(1., .45, d), heart = exp(-pow(d / small, 2.) * 1.1);
    vec3 c = vec3(.50, .86, .78) * (.020 / (r * r + .035)) * tail + vec3(.94, .98, .92) * (.0065 / (r * r + .0055)) * (.18 + .82 * tail); c = 1. - exp(-c * rim * 1.25); c = max(c, vec3(1., .98, .94) * heart * (.45 + .55 * tail)); gl_FragColor = vec4(c * much, 1.); }`;
const ROWS = 72, ACROSS = 8;
export const createComets = (order) => {
  const group = new THREE.Group(), flat = new THREE.PlaneGeometry(2, 2), rows = []; for (let k = 0; k < ROWS; k += 1) for (let i = 0; i < ACROSS; i += 1) { const a = k * (ACROSS + 1) + i, b = a + ACROSS + 1; rows.push(a, a + 1, b, a + 1, b + 1, b); } let all = [], day = "", since = null; 
  const line = new THREE.ShaderMaterial({ ...ADDS, uniforms: { much: { value: 0 } }, vertexShader: "void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }", fragmentShader: "uniform float much; void main() { gl_FragColor = vec4(vec3(.42, .66, .78) * much, 1.); }" });
  // One tail: a sheet of ROWS along and ACROSS over it, laid anew in every picture where its grains have come to.
  const streamOf = (how, seed) => {
    const many = (ROWS + 1) * (ACROSS + 1), g = new THREE.BufferGeometry(), put = (name, n) => { const it = new THREE.BufferAttribute(new Float32Array(many * n), n); it.setUsage(THREE.DynamicDrawUsage); g.setAttribute(name, it); return it; }, at = put("position", 3), q = put("q0", 2), more = put("more", 2); g.setIndex(rows);
    for (let k = 0; k <= ROWS; k += 1) for (let i = 0; i <= ACROSS; i += 1) q.setXY(k * (ACROSS + 1) + i, (i / ACROSS) * 2 - 1, (k / ROWS) ** 1.5);
    const m = new THREE.ShaderMaterial({ ...ADDS, side: THREE.DoubleSide, uniforms: { much: { value: 1 }, seed: { value: seed }, dusty: { value: how === STREAMS.dust ? 1 : 0 } }, vertexShader: "attribute vec2 q0, more; varying vec2 q; varying float left, live; void main() { q = q0; left = more.x; live = more.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }", fragmentShader: STREAM }), mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = order; group.add(mesh);
    const mids = Array.from({ length: ROWS + 1 }, () => ({}));
    return { mesh, m, gone: () => { group.remove(mesh); g.dispose(); m.dispose(); },
      // `star`: as in `draw`. `thick`: how wide the cloud is that it comes out of, in light years.
      lay: (it, now, star, far, light, thick) => {
        mids.forEach((mid, k) => { const age = q.getY(k * (ACROSS + 1)) * how.life, from = it.goes.going(it.real, now - since - age), blown = light(now - age); mid.a = grainAt(from, how, age, 0, blown); mid.b = grainAt(from, how, age, 1, blown); mid.age = age; mid.live = from.tail; });
        // (Its breadth is across the way it lies, and turned to him: a tail is round.)
        const last = mids[ROWS], fans = [last.b.x - last.a.x, last.b.y - last.a.y]; let turned = 0;
        mids.forEach((mid, k) => {
          const p = mids[Math.max(0, k - 1)], n = mids[Math.min(ROWS, k + 1)], tx = n.a.x + n.b.x - p.a.x - p.b.x, ty = n.a.y + n.b.y - p.a.y - p.b.y, x = (mid.a.x + mid.b.x) / 2, y = (mid.a.y + mid.b.y) / 2, ex = -(star.x + x / far), ey = -S - (star.y + y / far); let sx = ty * C, sy = -tx * C, sz = tx * ey - ty * ex; const long = Math.hypot(sx, sy, sz) || 1; sx /= long; sy /= long; sz /= long;
          if (!turned) turned = sx * fans[0] + sy * fans[1] < 0 ? -1 : 1; const wide = turned * (thick * Math.min(1, 0.5 + 2 * mid.age) + how.wide * mid.age * (1 + mid.age * 0.35));
          for (let i = 0; i <= ACROSS; i += 1) { const v = (i / ACROSS) * 2 - 1, w = i / ACROSS, n_ = k * (ACROSS + 1) + i; at.setXYZ(n_, mid.a.x + (mid.b.x - mid.a.x) * w + sx * v * wide, mid.a.y + (mid.b.y - mid.a.y) * w + sy * v * wide, sz * v * wide); more.setXY(n_, now - mid.age, mid.live); }
        }); at.needsUpdate = more.needsUpdate = true;
      } };
  };
  const clear = () => { for (const { mesh, way, streams } of all) { group.remove(mesh, way); mesh.material.dispose(); way.geometry.dispose(); for (const one of streams) one.gone(); } all = []; };
  return {
    group,
    build: (star, date) => {
      clear(); day = date; since = null; all = cometsOf(star).map((one, n) => {
        const m = new THREE.ShaderMaterial({ ...ADDS, uniforms: { much: { value: 1 }, tail: { value: 0 }, small: { value: 0.02 }, sun: { value: new THREE.Vector2() }, wide: { value: new THREE.Vector2() } }, vertexShader: "uniform vec2 wide; varying vec2 q; void main() { q = position.xy; vec4 p = projectionMatrix * modelViewMatrix * vec4(0., 0., 0., 1.); gl_Position = p + vec4(position.xy * wide * p.w, 0., 0.); }", fragmentShader: CLOUD }), mesh = new THREE.Mesh(flat, m), way = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pathOf(one).slice(0, -1).map(({ x, y }) => new THREE.Vector3(x, y, 0))), line);
        mesh.renderOrder = order + 0.01; way.renderOrder = order - 1; mesh.frustumCulled = way.frustumCulled = false; group.add(mesh, way); const at = cometAt(one, date); return { one, mesh, way, m, at, real: at.real, goes: wayOf(one), streams: [streamOf(STREAMS.dust, n * 13.7), streamOf(STREAMS.gas, n * 13.7 + 5)] };
      });
    },
    on: (date) => { if (date === day) return; day = date; for (const it of all) { it.at = cometAt(it.one, date); it.real = it.at.real; } since = null; },
    // `star`: { x, y } from the middle of the view, in how far off he is, as `far` is in light years. `w`, `h`: the picture, in points. `light(seconds)`: where the
    // light comes from then, measured from the star: between the two, where there are two.
    draw: ({ star, far, much, lines, w, h, seconds, light }) => {
      group.visible = much > 0.003 || lines > 0.003; if (!group.visible) return; line.uniforms.much.value = lines * 0.1; if (since === null) since = seconds;
      for (const it of all) {
        const { mesh, way, m, streams } = it, at = it.at = it.goes.on(it.real, seconds - since), thick = 0.00009 + 0.00011 * at.tail, x = star.x + at.x / far, y = star.y + at.y / far, tall = h / 2 / HALF_LENS / Math.max(0.05, 1 + y * S), size = Math.max(3, ((0.00035 + 0.00068 * at.tail) / far) * tall), blown = light(seconds), sx = blown.x - at.x, sy = (blown.y - at.y) * C, long = Math.hypot(sx, sy) || 1, { uniforms: u } = m;
        way.position.set(star.x, star.y, 0); way.scale.setScalar(1 / far); mesh.position.set(x, y, 0); u.wide.value.set((size * 2) / w, (size * 2) / h); u.sun.value.set(sx / long, sy / long); u.much.value = much; u.tail.value = at.tail; u.small.value = Math.max(0.03, 1.1 / size);
        for (const one of streams) { one.mesh.visible = at.tail > 0.01 && much > 0.003; if (!one.mesh.visible) continue; one.mesh.position.set(star.x, star.y, 0); one.mesh.scale.setScalar(1 / far); one.m.uniforms.much.value = much; one.lay(it, seconds, star, far, light, thick); }
      }
    },
    // The names of the real ones, while they have a tail: [{ name, x, y }], from their star.
    names: () => all.filter(({ one, at }) => one.name && at.tail > 0.15).map(({ one, at }) => ({ name: one.name, x: at.x, y: at.y })),
    clear, dispose: () => { clear(); flat.dispose(); line.dispose(); },
  };
};
