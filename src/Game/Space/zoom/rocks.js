/*! Open Historia — asteroids on the one map © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The belt of a star, the fields in it and beside its giants (runtime/space/age/fields.js) that he can fly into, a few large ones on ways of their own right
// through, and some that drift past behind whatever world he is looking at. Seen only: nothing is mined from them here, and none ever hits anything.
import * as THREE from "three";
import { mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";
import { sameDice } from "../../../runtime/space/age/galaxyShape.js";
import { cloudy } from "../../../runtime/space/age/madeGround.js";
import { NOISE } from "../works/real/kit.js";
import { C, REACH, S, smooth } from "./levels.js";

const BELT = 2600, LOOSE = 26, PAST = 18, FIELDS = 12, BIG = 44, SMALL = 900, LONG = 1.55, TAU = Math.PI * 2;
export const STONE = "vec3 stone(float n) { return n < .55 ? vec3(.40, .37, .34) : n < .85 ? vec3(.52, .43, .34) : vec3(.60, .58, .56); }";

// One shape of stone: a ball pushed in and out, with a few large dents, longer one way than the others.
const SHAPES = 5;
export const lumpOf = (n, fine) => {
  const ball = new THREE.IcosahedronGeometry(1, fine); ball.deleteAttribute("uv"); ball.deleteAttribute("normal"); const g = mergeVertices(ball), at = g.attributes.position, dice = sameDice(97 + n * 31), side = () => dice() - 0.5, off = n * 19.7, p = new THREE.Vector3(), dents = Array.from({ length: 5 }, () => ({ to: new THREE.Vector3(side(), side(), side()).normalize(), wide: 0.3 + 0.4 * dice() }));
  for (let k = 0; k < at.count; k += 1) { p.fromBufferAttribute(at, k); let high = 0.62 + 0.75 * cloudy(p.x * 1.05 + off, p.y * 1.05, p.z * 1.05, 3); for (const { to, wide } of dents) { const d = p.distanceTo(to) / wide; high -= 0.17 * (1 - smooth(0.3, 1, d)) - 0.05 * Math.exp(-(((d - 1.05) * 6) ** 2)); } at.setXYZ(k, p.x * high * 1.25, p.y * high * 0.82, p.z * high * 0.74); }
  g.computeVertexNormals(); return g;
};

export const createRocks = (order) => {
  const group = new THREE.Group(), dice = sameDice(611);
  // The belt: thousands of points, each a small lump lit from its star once it is large enough to be one.
  const belt = (() => {
    const g = new THREE.BufferGeometry(), at = new Float32Array(BELT * 3), how = new Float32Array(BELT * 3), bell = () => (dice() + dice() + dice()) / 3; for (let n = 0; n < BELT; n += 1) { at.set([dice() * TAU, bell(), (bell() - 0.5) * 0.05], n * 3); how.set([0.35 + 1.5 * dice() ** 7 + 0.4 * dice(), dice(), 0.6 + dice() * 0.8], n * 3); }
    g.setAttribute("position", new THREE.BufferAttribute(at, 3)); g.setAttribute("how", new THREE.BufferAttribute(how, 3));
    const m = new THREE.ShaderMaterial({ transparent: true, premultipliedAlpha: true, depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { leant: { value: new THREE.Vector2(0, 1) }, star: { value: new THREE.Vector2() }, reach: { value: new THREE.Vector2() }, k: { value: 1 }, tall: { value: 1 }, ratio: { value: 1 }, seconds: { value: 0 }, much: { value: 1 } },
      vertexShader: `attribute vec3 how; uniform vec2 star, reach, leant; uniform float k, tall, ratio, seconds; varying float tone, small, turn; varying vec3 sun; void main() { float a = position.x + seconds * .0045 * how.z, r = mix(reach.x, reach.y, position.y); vec2 p = vec2(cos(a), sin(a)) * r; gl_Position = projectionMatrix * modelViewMatrix * vec4(star + p * k, position.z * r * k, 1.);
        float px = how.x * .000016 * k * tall / gl_Position.w; small = px; tone = how.y; turn = seconds * (how.y - .5) * .8 + how.y * 40.; vec2 d = -normalize(p); sun = normalize(vec3(d.x * .9, d.y * leant.y * .9 + .18, -d.y * leant.x * .9 + .5)); gl_PointSize = max(1.5 + how.x * .5, px * 2.6) * ratio; }`,
      fragmentShader: `precision highp float; uniform float much; varying float tone, small, turn; varying vec3 sun; ${NOISE} ${STONE}
        void main() { vec2 p = (gl_PointCoord - .5) * 2.6 * vec2(1., -1.); vec3 c = stone(tone); if (small < 1.4) { float a = smoothstep(1.3, .2, length(p)) * mix(.5, 1., clamp(small, 0., 1.)); gl_FragColor = vec4(c * 1.15 * a, a) * much; return; }
          float s = tone * 60., way = atan(p.y, p.x) + turn, edge = .72 + .36 * wave(vec3(cos(way) * 1.3, sin(way) * 1.3, s)), r = length(p) / edge, soft = fwidth(r); if (r > 1. + soft) discard; float z = sqrt(max(0., 1. - r * r)); vec3 n = vec3(p / edge, z), q = vec3(mat2(cos(turn), sin(turn), -sin(turn), cos(turn)) * n.xy, z) * 2.2 + s; float h = cloudy(q, 4); n = normalize(n + (vec3(cloudy(q + vec3(.2, 0., 0.), 4), cloudy(q + vec3(0., .2, 0.), 4), h) - h) * 3.4); float day = max(0., dot(n, sun)); c *= (.55 + .9 * h) * (day * 1.5 + .02); float a = 1. - smoothstep(1. - soft, 1. + soft, r); gl_FragColor = vec4(c * a, a) * much; }` });
    m.extensions = { derivatives: true }; const mesh = new THREE.Points(g, m); mesh.frustumCulled = false; mesh.renderOrder = order; group.add(mesh); return { g, m, mesh };
  })();
  // The others: real lumps of stone, turning over as they go. A few shapes are made once, and each lump is one of them, turned its own way.
  const lumpsOf = (many, fine) => {
    const m = new THREE.ShaderMaterial({ transparent: true, premultipliedAlpha: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
      vertexShader: `attribute vec4 spot, sun, turn; varying vec3 q, n, toSun; varying float much, tone;
        mat3 round_(vec3 a) { vec3 s = sin(a), c = cos(a); return mat3(c.y * c.z, c.y * s.z, -s.y, s.x * s.y * c.z - c.x * s.z, s.x * s.y * s.z + c.x * c.z, s.x * c.y, c.x * s.y * c.z + s.x * s.z, c.x * s.y * s.z - s.x * c.z, c.x * c.y); }
        void main() { mat3 t = round_(turn.xyz); q = position; n = t * normal; toSun = normalize(sun.xyz); much = sun.w; tone = fract(turn.w * 7.31); vec4 at = modelViewMatrix * vec4(spot.xyz, 1.); at.xyz += t * position * spot.w; gl_Position = much > .003 ? projectionMatrix * at : vec4(9., 9., 9., 1.); }`,
      fragmentShader: `precision highp float; varying vec3 q, n, toSun; varying float much, tone; ${NOISE} ${STONE}
        void main() { vec3 f = normalize(n), p = q * 5. + tone * 50.; float fine = 1. - smoothstep(.12, .5, length(fwidth(p))), h = .5, g = .5; if (fine > .01) { h = cloudy(p, 5); g = cloudy(p * 3.1, 4); vec3 bump = vec3(cloudy(p + vec3(.25, 0., 0.), 3), cloudy(p + vec3(0., .25, 0.), 3), cloudy(p + vec3(0., 0., .25), 3)) - cloudy(p, 3); f = normalize(f - bump * 1.7 * fine); h = mix(.5, h, fine); g = mix(.5, g, fine); }
          float lit = max(0., dot(f, toSun)); vec3 c = stone(tone) * (.42 + .95 * h) * (.75 + .5 * g); gl_FragColor = vec4((1. - exp(-c * (lit * 2.1 + .025) * 1.6)) * much, much); }` });
    const each = Math.ceil(many / SHAPES) + 2, kinds = Array.from({ length: SHAPES }, (_, k) => {
      const shape = lumpOf(k, fine), g = new THREE.InstancedBufferGeometry(), four = () => { const it = new THREE.InstancedBufferAttribute(new Float32Array(each * 4), 4); it.setUsage(THREE.DynamicDrawUsage); return it; }, own = { spot: four(), sun: four(), turn: four() };
      g.setIndex(shape.index); for (const name of ["position", "normal"]) g.setAttribute(name, shape.attributes[name]); for (const [name, it] of Object.entries(own)) g.setAttribute(name, it); const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = order + 0.1; group.add(mesh); return { ...own, g, mesh };
    });
    const used = kinds.map(() => 0);
    return {
      own: [m, ...kinds.map(({ g }) => g)],
      put: (n, x, y, z, size, light, seen, one, seconds) => { const k = n % SHAPES, { spot, sun, turn } = kinds[k], at = used[k]; if (at >= each) return; used[k] += 1; spot.setXYZW(at, x, y, z, size); sun.setXYZW(at, light[0], light[1], light[2], seen); turn.setXYZW(at, one.seed * 9 + seconds * one.spin[0], one.seed * 17 + seconds * one.spin[1], seconds * one.spin[2], one.seed); },
      // (All that were put since the last time, `n` having said which shape each is.)
      done: () => kinds.forEach(({ g, mesh, spot, sun, turn }, k) => { const its = used[k]; used[k] = 0; g.instanceCount = its; mesh.visible = its > 0; if (its > 0) for (const it of [spot, sun, turn]) { it.clearUpdateRanges(); it.addUpdateRange(0, its * 4); it.needsUpdate = true; } }),
    };
  };
  // (As fine as each is large in the picture: one of a point or two needs no more than twenty sides.)
  const lumps = lumpsOf(LOOSE + PAST + FIELDS * BIG, 7), pebbles = lumpsOf(FIELDS * SMALL + LOOSE + PAST, 2), grains = lumpsOf(FIELDS * (SMALL + BIG) + LOOSE + PAST, 0);
  // What a field is made of: `at` from its middle, in its own half width (it is flatter than it is wide, and thickest in the middle).
  const swarm = Array.from({ length: BIG + SMALL }, (_, n) => { const turn = dice() * TAU, big = n < BIG, r = big ? 0.12 + 0.75 * dice() : 0.1 + 0.62 * dice() + 0.75 * dice() ** 4; return { at: [r * Math.cos(turn), r * Math.sin(turn), (dice() + dice() - 1) * 0.34 * Math.max(0.25, 1.15 - r)], size: big ? 0.018 + 0.085 * dice() ** 3.2 : 0.003 + 0.017 * dice() ** 3, seed: dice(), spin: [dice() * 0.24 - 0.12, dice() * 0.24 - 0.12, dice() * 0.16], quick: 0.35 + dice() }; });
  const loose = Array.from({ length: LOOSE }, () => ({ out: REACH * (0.24 + 0.8 * dice()), long: 0.15 + 0.4 * dice(), lean: dice() * TAU, at: dice() * TAU, quick: (0.004 + 0.008 * dice()) * (dice() < 0.9 ? 1 : -1), high: (dice() - 0.5) * 0.16, size: 0.00002 + 0.00005 * dice() ** 3, seed: dice(), spin: [dice() * 0.5, dice() * 0.7, dice() * 0.4] }));
  const past = Array.from({ length: PAST }, (_, n) => ({ x: dice() * 13, y: (dice() - 0.5) * 5.4, off: 1.6 + dice() * 2.5, quick: (0.05 + 0.09 * dice()) * (n % 5 ? 1 : -1), slope: (dice() - 0.5) * 0.3, size: 0.011 + 0.045 * dice() ** 4, seed: dice(), spin: [dice() * 0.9 - 0.4, dice() * 0.9 - 0.4, dice() * 0.6] }));
  let reach = null; const own = [belt.g, belt.m, ...lumps.own, ...pebbles.own, ...grains.own];
  return {
    group, build: (worlds) => { reach = worlds.find(({ belt: its }) => its)?.belt || null; if (reach) belt.m.uniforms.reach.value.set(...reach); },
    // `star`: from the middle of the view, in how far off he is. `much`: the whole system; `fields`: those of the star, { x, y, size }, the same way; `ball`: { x, y, size, sun, much } of the world he is at, or null. `tall`: points of the picture to one of its lengths. `few`: the share of the belt that is drawn.
    draw: ({ star, far, much, fields = [], ball, seconds, tall, ratio, few = 1 }) => {
      const u = belt.m.uniforms, k = 1 / far; belt.mesh.visible = Boolean(reach) && much > 0.003; if (belt.mesh.visible) { belt.g.setDrawRange(0, Math.round(BELT * few)); u.star.value.set(star.x, star.y); u.leant.value.set(S, C); u.k.value = k; u.tall.value = tall; u.ratio.value = ratio; u.seconds.value = seconds; u.much.value = much; }
      const lit = (x, y) => { const d = Math.hypot(x, y) || 1; return [(-x / d) * 0.9, (-y / d) * C * 0.9 + 0.18, (y / d) * S * 0.6 + 0.75]; }, put = (n, x, y, z, size, sun, seen, one) => { if (seen <= 0.003) return; const px = (size / Math.max(0.05, Math.hypot(x, y + S, z - C))) * tall; (px < 1.3 ? grains : px < 7 ? pebbles : lumps).put(n, x, y, z, size, sun, seen, one, seconds); };
      // (A field lies along its way round the star, and turns slowly on itself; what comes too near his eye is let go of before it fills the picture.)
      let big = LOOSE + PAST, small = 0, tiny = 0; const many = BIG + Math.round(SMALL * few); if (much > 0.003) for (const it of fields.slice(0, FIELDS)) {
        const sun = lit(it.x - star.x, it.y - star.y), px = it.size * tall, shown = much * (it.much ?? 1), spread = 1 + 0.9 * Math.max(0, 1 - px / 60), out = Math.hypot(it.x - star.x, it.y - star.y) || 1, along = [(star.y - it.y) / out, (it.x - star.x) / out]; if (Math.hypot(it.x, it.y) > 3 + it.size * 2 || shown <= 0.003) continue;
        for (let n = 0; n < many; n += 1) { const one = swarm[n], a = seconds * 0.0035 * one.quick, c = Math.cos(a), s = Math.sin(a), u = (one.at[0] * c - one.at[1] * s) * LONG * it.size * spread, w = (one.at[0] * s + one.at[1] * c) * it.size * spread, x = it.x + u * along[0] - w * along[1], y = it.y + u * along[1] + w * along[0], z = one.at[2] * it.size, near = Math.hypot(x, y + S, z - C), size = Math.max(one.size * it.size, (n < BIG ? 1.5 : 0.8) / tall * near), seen = shown * Math.min(1, Math.max(0, (near - size * 2.2 - 0.06) * 9)) * Math.min(1, 0.35 + px / 40 + (n < BIG ? 0.4 : 0)); if (px < 70) grains.put(tiny++, x, y, z, size, sun, seen, one, seconds); else if (n < BIG) put(big++, x, y, z, size, sun, seen, one); else pebbles.put(small++, x, y, z, size, sun, seen, one, seconds); }
      }
      loose.forEach((one, n) => { const a = one.at + seconds * one.quick, r = (one.out * (1 - one.long * one.long)) / (1 + one.long * Math.cos(a)), x = r * Math.cos(a + one.lean), y = r * Math.sin(a + one.lean); put(n, star.x + x * k, star.y + y * k, one.high * r * k, Math.max(one.size * k, 1.25 / tall), lit(x, y), reach === null && n % 2 ? 0 : much, one); });
      // (Behind the world and to the sides of it: x to the right, y up in the picture, `off` away from him.)
      past.forEach((one, n) => { const seen = ball ? ball.much : 0, at = (((one.x + seconds * one.quick) % 13) + 13) % 13 - 6.5, up = one.y + at * one.slope, s = ball ? ball.size : 0, rim = Math.min(1, (6.5 - Math.abs(at)) * 2); put(LOOSE + n, (ball?.x || 0) + at * s, (ball?.y || 0) + (up * C + one.off * S) * s, (up * S - one.off * C) * s, one.size * s, ball?.sun || [0, 0, 1], seen * rim, one); });
      lumps.done(); pebbles.done(); grains.done();
    },
    dispose: () => { for (const one of own) one.dispose(); },
  };
};
