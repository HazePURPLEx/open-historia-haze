/*! Open Historia — asteroids on the one map © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The belt of a star, the fields in it and beside its giants (runtime/space/age/fields.js) that he can fly into, a few large ones on ways of their own right
// through, and some that drift past behind whatever world he is looking at. Seen only: nothing is mined from them here, and none ever hits anything.
import * as THREE from "three";
import { sameDice } from "../../../runtime/space/age/galaxyShape.js";
import { NOISE } from "../works/real/kit.js";
import { C, REACH, S } from "./levels.js";

const BELT = 2600, LOOSE = 26, PAST = 18, FIELDS = 5, BIG = 44, SMALL = 900, LONG = 1.55, TAU = Math.PI * 2;
const STONE = "vec3 stone(float n) { return n < .55 ? vec3(.40, .37, .34) : n < .85 ? vec3(.52, .43, .34) : vec3(.60, .58, .56); }";

export const createRocks = (order) => {
  const group = new THREE.Group(), dice = sameDice(611);
  // The belt: thousands of points, each a small lump lit from its star once it is large enough to be one.
  const belt = (() => {
    const g = new THREE.BufferGeometry(), at = new Float32Array(BELT * 3), how = new Float32Array(BELT * 3), bell = () => (dice() + dice() + dice()) / 3; for (let n = 0; n < BELT; n += 1) { at.set([dice() * TAU, bell(), (bell() - 0.5) * 0.05], n * 3); how.set([0.35 + 1.5 * dice() ** 7 + 0.4 * dice(), dice(), 0.6 + dice() * 0.8], n * 3); }
    g.setAttribute("position", new THREE.BufferAttribute(at, 3)); g.setAttribute("how", new THREE.BufferAttribute(how, 3));
    const m = new THREE.ShaderMaterial({ transparent: true, premultipliedAlpha: true, depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { star: { value: new THREE.Vector2() }, reach: { value: new THREE.Vector2() }, k: { value: 1 }, tall: { value: 1 }, ratio: { value: 1 }, seconds: { value: 0 }, much: { value: 1 } },
      vertexShader: `attribute vec3 how; uniform vec2 star, reach; uniform float k, tall, ratio, seconds; varying float tone, small, turn; varying vec3 sun; void main() { float a = position.x + seconds * .0045 * how.z, r = mix(reach.x, reach.y, position.y); vec2 p = vec2(cos(a), sin(a)) * r; gl_Position = projectionMatrix * modelViewMatrix * vec4(star + p * k, position.z * r * k, 1.);
        float px = how.x * .000016 * k * tall / gl_Position.w; small = px; tone = how.y; turn = seconds * (how.y - .5) * .8 + how.y * 40.; vec2 d = -normalize(p); sun = normalize(vec3(d.x * .9, d.y * ${(C * 0.9).toFixed(4)} + .18, -d.y * ${(S * 0.9).toFixed(4)} + .5)); gl_PointSize = max(1.5 + how.x * .5, px * 2.6) * ratio; }`,
      fragmentShader: `precision highp float; uniform float much; varying float tone, small, turn; varying vec3 sun; ${NOISE} ${STONE}
        void main() { vec2 p = (gl_PointCoord - .5) * 2.6 * vec2(1., -1.); vec3 c = stone(tone); if (small < 1.4) { float a = smoothstep(1.3, .2, length(p)) * mix(.5, 1., clamp(small, 0., 1.)); gl_FragColor = vec4(c * 1.15 * a, a) * much; return; }
          float s = tone * 60., way = atan(p.y, p.x) + turn, edge = .72 + .36 * wave(vec3(cos(way) * 1.3, sin(way) * 1.3, s)), r = length(p) / edge, soft = fwidth(r); if (r > 1. + soft) discard; float z = sqrt(max(0., 1. - r * r)); vec3 n = vec3(p / edge, z), q = vec3(mat2(cos(turn), sin(turn), -sin(turn), cos(turn)) * n.xy, z) * 2.2 + s; float h = cloudy(q, 4); n = normalize(n + (vec3(cloudy(q + vec3(.2, 0., 0.), 4), cloudy(q + vec3(0., .2, 0.), 4), h) - h) * 3.4); float day = max(0., dot(n, sun)); c *= (.55 + .9 * h) * (day * 1.5 + .02); float a = 1. - smoothstep(1. - soft, 1. + soft, r); gl_FragColor = vec4(c * a, a) * much; }` });
    m.extensions = { derivatives: true }; const mesh = new THREE.Points(g, m); mesh.frustumCulled = false; mesh.renderOrder = order; group.add(mesh); return { g, m, mesh };
  })();
  // The others: real lumps of stone, turning over as they go.
  const lumpsOf = (many, fine) => {
    const shape = new THREE.IcosahedronGeometry(1, fine), g = new THREE.InstancedBufferGeometry(); g.setAttribute("position", shape.attributes.position); const spot = new THREE.InstancedBufferAttribute(new Float32Array(many * 4), 4), sun = new THREE.InstancedBufferAttribute(new Float32Array(many * 4), 4), turn = new THREE.InstancedBufferAttribute(new Float32Array(many * 4), 4); g.setAttribute("spot", spot); g.setAttribute("sun", sun); g.setAttribute("turn", turn); g.instanceCount = many;
    const m = new THREE.ShaderMaterial({ transparent: true, premultipliedAlpha: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
      vertexShader: `attribute vec4 spot, sun, turn; varying vec3 q, n, toSun; varying float much, tone; ${NOISE}
        float high(vec3 p) { float s = turn.w * 37.; float h = .62 + .75 * cloudy(p * 1.05 + s, 3); for (int k = 0; k < 4; k++) { vec3 c = normalize(vec3(dice(vec3(s, float(k), 1.)), dice(vec3(s, float(k), 2.)), dice(vec3(s, float(k), 3.))) - .5); float d = distance(p, c) / (.3 + .4 * dice(vec3(s, float(k), 4.))); h -= .17 * (1. - smoothstep(.3, 1., d)) - .05 * exp(-pow((d - 1.05) * 6., 2.)); } return h; }
        mat3 round_(vec3 a) { vec3 s = sin(a), c = cos(a); return mat3(c.y * c.z, c.y * s.z, -s.y, s.x * s.y * c.z - c.x * s.z, s.x * s.y * s.z + c.x * c.z, s.x * c.y, c.x * s.y * c.z + s.x * s.z, c.x * s.y * s.z - s.x * c.z, c.x * c.y); }
        void main() { vec3 p = normalize(position), a = normalize(abs(p.y) < .9 ? cross(p, vec3(0., 1., 0.)) : cross(p, vec3(1., 0., 0.))), b = cross(p, a), long_ = vec3(1.25, .82, .74); float e = .07; vec3 p0 = p * high(p) * long_, p1 = normalize(p + a * e), p2 = normalize(p + b * e); p1 *= high(p1) * long_; p2 *= high(p2) * long_; vec3 f = normalize(cross(p1 - p0, p2 - p0)); if (dot(f, p) < 0.) f = -f; mat3 t = round_(turn.xyz); q = p0; n = t * f; toSun = normalize(sun.xyz); much = sun.w; tone = fract(turn.w * 7.31);
          vec4 at = modelViewMatrix * vec4(spot.xyz, 1.); at.xyz += t * p0 * spot.w; gl_Position = much > .003 ? projectionMatrix * at : vec4(9., 9., 9., 1.); }`,
      fragmentShader: `precision highp float; varying vec3 q, n, toSun; varying float much, tone; ${NOISE} ${STONE}
        void main() { vec3 f = normalize(n); if (f.z < 0.) discard; vec3 p = q * 5. + tone * 50.; float h = cloudy(p, 5), g = cloudy(p * 3.1, 5); vec3 bump = vec3(cloudy(p + vec3(.25, 0., 0.), 4), cloudy(p + vec3(0., .25, 0.), 4), cloudy(p + vec3(0., 0., .25), 4)) - cloudy(p, 4); f = normalize(f - bump * 1.7); float lit = max(0., dot(f, toSun)); vec3 c = stone(tone) * (.42 + .95 * h) * (.75 + .5 * g); gl_FragColor = vec4((1. - exp(-c * (lit * 2.1 + .025) * 1.6)) * much, much); }` });
    const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = order + 0.1; group.add(mesh);
    return { mesh, own: [g, m, shape], spot, sun, turn, put: (n, x, y, z, size, light, seen, one, seconds) => { spot.setXYZW(n, x, y, z, size); sun.setXYZW(n, light[0], light[1], light[2], seen); turn.setXYZW(n, one.seed * 9 + seconds * one.spin[0], one.seed * 17 + seconds * one.spin[1], seconds * one.spin[2], one.seed); }, count: (n) => { g.instanceCount = n; mesh.visible = n > 0; for (const it of [spot, sun, turn]) it.needsUpdate = true; } };
  };
  const lumps = lumpsOf(LOOSE + PAST + FIELDS * BIG, 7), pebbles = lumpsOf(FIELDS * SMALL, 2);
  // What a field is made of: `at` from its middle, in its own half width (it is flatter than it is wide, and thickest in the middle).
  const swarm = Array.from({ length: BIG + SMALL }, (_, n) => { const turn = dice() * TAU, big = n < BIG, r = big ? 0.12 + 0.75 * dice() : 0.1 + 0.62 * dice() + 0.75 * dice() ** 4; return { at: [r * Math.cos(turn), r * Math.sin(turn), (dice() + dice() - 1) * 0.34 * Math.max(0.25, 1.15 - r)], size: big ? 0.018 + 0.085 * dice() ** 3.2 : 0.003 + 0.017 * dice() ** 3, seed: dice(), spin: [dice() * 0.24 - 0.12, dice() * 0.24 - 0.12, dice() * 0.16], quick: 0.35 + dice() }; });
  const loose = Array.from({ length: LOOSE }, () => ({ out: REACH * (0.24 + 0.8 * dice()), long: 0.15 + 0.4 * dice(), lean: dice() * TAU, at: dice() * TAU, quick: (0.004 + 0.008 * dice()) * (dice() < 0.9 ? 1 : -1), high: (dice() - 0.5) * 0.16, size: 0.00002 + 0.00005 * dice() ** 3, seed: dice(), spin: [dice() * 0.5, dice() * 0.7, dice() * 0.4] }));
  const past = Array.from({ length: PAST }, (_, n) => ({ x: dice() * 13, y: (dice() - 0.5) * 5.4, off: 1.6 + dice() * 2.5, quick: (0.05 + 0.09 * dice()) * (n % 5 ? 1 : -1), slope: (dice() - 0.5) * 0.3, size: 0.011 + 0.045 * dice() ** 4, seed: dice(), spin: [dice() * 0.9 - 0.4, dice() * 0.9 - 0.4, dice() * 0.6] }));
  let reach = null; const own = [belt.g, belt.m, ...lumps.own, ...pebbles.own];
  return {
    group, build: (worlds) => { reach = worlds.find(({ belt: its }) => its)?.belt || null; if (reach) belt.m.uniforms.reach.value.set(...reach); },
    // `star`: from the middle of the view, in how far off he is. `much`: the whole system; `fields`: those of the star, { x, y, size }, the same way; `ball`: { x, y, size, sun, much } of the world he is at, or null. `tall`: points of the picture to one of its lengths. `few`: the share of the belt that is drawn.
    draw: ({ star, far, much, fields = [], ball, seconds, tall, ratio, few = 1 }) => {
      const u = belt.m.uniforms, k = 1 / far; belt.mesh.visible = Boolean(reach) && much > 0.003; if (belt.mesh.visible) { belt.g.setDrawRange(0, Math.round(BELT * few)); u.star.value.set(star.x, star.y); u.k.value = k; u.tall.value = tall; u.ratio.value = ratio; u.seconds.value = seconds; u.much.value = much; }
      const lit = (x, y) => { const d = Math.hypot(x, y) || 1; return [(-x / d) * 0.9, (-y / d) * C * 0.9 + 0.18, (y / d) * S * 0.6 + 0.75]; }, put = (n, x, y, z, size, sun, seen, one) => lumps.put(n, x, y, z, size, sun, seen, one, seconds);
      // (A field lies along its way round the star, and turns slowly on itself; what comes too near his eye is let go of before it fills the picture.)
      let big = LOOSE + PAST, small = 0; const many = BIG + Math.round(SMALL * few); if (much > 0.003) for (const it of fields.slice(0, FIELDS)) {
        const sun = lit(it.x - star.x, it.y - star.y), px = it.size * tall, spread = 1 + 0.9 * Math.max(0, 1 - px / 60), out = Math.hypot(it.x - star.x, it.y - star.y) || 1, along = [(star.y - it.y) / out, (it.x - star.x) / out]; if (Math.hypot(it.x, it.y) > 3 + it.size * 2) continue;
        for (let n = 0; n < many; n += 1) { const one = swarm[n], a = seconds * 0.0035 * one.quick, c = Math.cos(a), s = Math.sin(a), u = (one.at[0] * c - one.at[1] * s) * LONG * it.size * spread, w = (one.at[0] * s + one.at[1] * c) * it.size * spread, x = it.x + u * along[0] - w * along[1], y = it.y + u * along[1] + w * along[0], z = one.at[2] * it.size, near = Math.hypot(x, y + S, z - C), size = Math.max(one.size * it.size, (n < BIG ? 1.5 : 0.8) / tall * near), seen = much * Math.min(1, Math.max(0, (near - size * 2.2 - 0.06) * 9)) * Math.min(1, 0.35 + px / 40 + (n < BIG ? 0.4 : 0)); if (n < BIG) put(big++, x, y, z, size, sun, seen, one); else pebbles.put(small++, x, y, z, size, sun, seen, one, seconds); }
      }
      lumps.count(big); pebbles.count(small);
      loose.forEach((one, n) => { const a = one.at + seconds * one.quick, r = (one.out * (1 - one.long * one.long)) / (1 + one.long * Math.cos(a)), x = r * Math.cos(a + one.lean), y = r * Math.sin(a + one.lean); put(n, star.x + x * k, star.y + y * k, one.high * r * k, Math.max(one.size * k, 1.25 / tall), lit(x, y), reach === null && n % 2 ? 0 : much, one); });
      // (Behind the world and to the sides of it: x to the right, y up in the picture, `off` away from him.)
      past.forEach((one, n) => { const seen = ball ? ball.much : 0, at = (((one.x + seconds * one.quick) % 13) + 13) % 13 - 6.5, up = one.y + at * one.slope, s = ball ? ball.size : 0, rim = Math.min(1, (6.5 - Math.abs(at)) * 2); put(LOOSE + n, (ball?.x || 0) + at * s, (ball?.y || 0) + (up * C + one.off * S) * s, (up * S - one.off * C) * s, one.size * s, ball?.sun || [0, 0, 1], seen * rim, one); });
      if (much <= 0.003 && !(ball?.much > 0.003)) lumps.count(0);
    },
    dispose: () => { for (const one of own) one.dispose(); },
  };
};
