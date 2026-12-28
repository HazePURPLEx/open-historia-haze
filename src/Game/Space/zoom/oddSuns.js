/*! Open Historia — the stars like no other, close to © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Eight kinds of star that aren't a plain round one (runtime/space/age/oddStars.js says which star is which). Each is worked out as the solid thing it is, in
// the frame of who looks at it (x right, y up, z towards him), so that what turns goes behind and comes before. No surface has any grain: what moves on one is
// a few great soft swells. Nothing flashes, and nothing goes round faster than the eye follows. One GL program for each kind, made the first time he is there.
import * as THREE from "three";
import { C, S } from "./levels.js";

const vec = ([x, y, z]) => { const long = Math.hypot(x, y, z); return `vec3(${[x, y, z].map((n) => (n / long).toFixed(5)).join(", ")})`; };
// (The way up from the ground the planets go round on.)
const UP = vec([0, S, C]);
const HEAD = `precision highp float; uniform float seconds, much, reach, pix; varying vec2 p;
  float dice(vec3 q) { q = fract(q * vec3(.1031, .11369, .13787)); q += dot(q, q.yzx + 19.19); return fract((q.x + q.y) * q.z); }
  float swell(vec3 q) { vec3 i = floor(q), f = fract(q); f = f * f * f * (f * (f * 6. - 15.) + 10.); return mix(mix(mix(dice(i), dice(i + vec3(1, 0, 0)), f.x), mix(dice(i + vec3(0, 1, 0)), dice(i + vec3(1, 1, 0)), f.x), f.y), mix(mix(dice(i + vec3(0, 0, 1)), dice(i + vec3(1, 0, 1)), f.x), mix(dice(i + vec3(0, 1, 1)), dice(i + vec3(1, 1, 1)), f.x), f.y), f.z); }
  float soft(vec3 q) { return swell(q) * .6 + swell(q * 1.9 + 7.) * .28 + swell(q * 3.7 + 3.) * .12; }
  vec3 spun(vec3 q, vec3 up, float a) { return q * cos(a) + cross(up, q) * sin(a) + up * dot(up, q) * (1. - cos(a)); }
  // How much of a pixel a ball covers, and the light round it: near and bright, and far and faint.
  float inside(float r) { return 1. - smoothstep(1. - pix, 1. + pix, r); }
  vec3 round_(vec3 tint, float r, float near, float far) { float o = max(0., r - 1.); return tint * (near * exp(-o * 2.2) + far / (1. + o * o * .8)) * smoothstep(reach, reach * .3, r); }
`;
const END = "col += (dice(vec3(gl_FragCoord.xy, 3.)) - .5) / 255. * step(.004, col.r + col.b); gl_FragColor = vec4(max(col, 0.) * much, clamp(solid, 0., 1.) * much); }";
// `size`: how wide it is against a star like the Sun, on the map. `reach`: how far its light goes, in its own half widths. `tint`: its light, on its worlds and as a dot.
export const ODD_SUNS = Object.freeze({
  // A failed star: never lit, only warm. Dark cloud in bands, with the glow of the inside between them.
  ember: { size: 0.36, reach: 5, tint: [0.95, 0.36, 0.16], main: `void main() { vec2 q = p * reach; float r = length(q), solid = inside(r); vec3 col = round_(vec3(.8, .2, .05), r, .42, .07) * (1. - solid);
    if (r < 1. + pix) { vec3 n = vec3(q, sqrt(max(0., 1. - r * r))), up = ${vec([0.22, 0.86, 0.42])}, b = spun(n, up, seconds * .05); float lat = dot(n, up), wave = (soft(b * 1.7) - .5) * .2, band = .5 + .5 * sin((lat + wave) * 11.), wide = swell(vec3(lat * 3.4 + wave * 2., 2., 5.)), storm = smoothstep(.6, .82, soft(b * vec3(1.6) + 11.));
      float hot = clamp(band * .34 + wide * .42 + storm * .3 + .06, 0., 1.); col += mix(vec3(.2, .03, .012), mix(vec3(.78, .17, .045), vec3(1., .54, .21), hot * hot), hot) * (.12 + pow(n.z, .7)) * 1.12 * solid; }` },
  // The core of a star that blew up: as wide as a city. Two beams from its poles go round, over a flat sea of light.
  pulsar: { size: 0.13, reach: 40, tint: [0.62, 0.86, 1], main: `vec3 beam(vec2 q, vec3 m) { float flat_ = max(.3, length(m.xy)); vec2 way = m.xy / max(.001, length(m.xy)); float t = dot(q, way) / flat_, w = abs(q.x * way.y - q.y * way.x), wide = .42 + max(0., t) * .1; return vec3(.5, .8, 1.) * exp(-w * w / (wide * wide)) * smoothstep(.2, 2.2, t) * exp(-max(0., t) / 13.) * .8 * smoothstep(0., .34, length(m.xy)) + vec3(.9, .97, 1.) * exp(-w * w / (wide * wide) * 9.) * smoothstep(.2, 1.6, t) * exp(-max(0., t) / 8.) * .5; }
    void main() { vec2 q = p * reach; float r = length(q), solid = inside(r); vec3 up = ${UP}, m = spun(normalize(up + vec3(1.25, 0., 0.)), up, seconds * .32);
      vec2 g = vec2(q.x, q.y / ${C.toFixed(4)}); float far = length(g), swirl = swell(vec3(g * .16, seconds * .05)), sea = 0.; for (int k = 0; k < 3; k += 1) { float at = 8. + float(k) * 5.4 + swirl * .5, d = (far - at) / (1.1 + float(k) * .5); sea += exp(-d * d) * (.3 - float(k) * .07); }
      sea += .11 * smoothstep(3., 9., far) * exp(-far * .09); float fade = smoothstep(reach, reach * .55, r); vec3 col = (vec3(.16, .46, .85) * sea + beam(q, m) + beam(q, -m)) * fade * (1. - solid);
      col += round_(vec3(.55, .82, 1.), r, .9, .5) * (1. - solid) * smoothstep(14., 3., r); if (r < 1. + pix) { float z = sqrt(max(0., 1. - r * r)); col += mix(vec3(.45, .74, 1.), vec3(1.), pow(z, .5)) * solid; }` },
  // The same, with the strongest magnetism there is: its light runs along the lines of it (the loops are laid by themselves, below).
  magnet: { size: 0.24, reach: 11, tint: [0.55, 1, 0.93], loops: true, main: `void main() { vec2 q = p * reach; float r = length(q), solid = inside(r); vec3 col = round_(vec3(.2, .85, .8), r, .8, .2) * (1. - solid);
    if (r < 1. + pix) { vec3 n = vec3(q, sqrt(max(0., 1. - r * r))), up = ${vec([0.3, 0.8, 0.52])}, b = spun(n, up, seconds * .12); float poles = smoothstep(.62, 1., abs(dot(b, ${vec([0.75, 0.62, 0.3])}))), veins = soft(b * 2.1 + vec3(0., 0., seconds * .02)); col += mix(vec3(.05, .42, .46), vec3(.62, 1., .95), clamp(pow(n.z, .55) * (.75 + veins * .5) + poles, 0., 1.)) * (1.05 + .3 * poles) * solid; }` },
  // Red, and the widest there is: where the Sun stands its edge would be past Jupiter. So thin on the outside that it ends in haze.
  hyper: { size: 6.2, reach: 3, tint: [1, 0.42, 0.18], main: `void main() { vec2 q = p * reach; float a = atan(q.y, q.x), r0 = length(q), lump = soft(vec3(cos(a), sin(a), seconds * .008) * 1.1 + 4.), r = r0 / (1. + (lump - .5) * .07), solid = 1. - smoothstep(.9, 1.05, r); vec3 up = ${vec([-0.2, 0.9, 0.38])};
    float o = max(0., r - 1.), plume = .55 + .9 * smoothstep(.35, .75, soft(vec3(normalize(q + .0001) * 2.1, o * .9 - seconds * .012))); vec3 col = (vec3(1., .27, .07) * (.52 * exp(-o * 4.2) + .16 * exp(-o * 1.35) * plume)) * smoothstep(reach, reach * .5, r0) * (1. - solid);
    if (r < 1.05) { float z = sqrt(max(0., 1. - min(1., r * r))); vec3 n = vec3(q / max(r0, .0001) * min(r, 1.), z), b = spun(n, up, seconds * .01); vec3 w = b + (vec3(swell(b * 1.5 + seconds * .012), swell(b * 1.5 + 5.), swell(b * 1.5 + 9.)) - .5) * .9; mat3 aslant = mat3(.36, .48, -.8, -.8, .6, 0., .48, .64, .6); float cell = swell(aslant * w * 1.7 + vec3(0., 0., seconds * .014)) * .5 + swell(w.zxy * 1.3 + 3.) * .28 + swell(aslant * w.yzx * 3.1 + 6.) * .22, hot = clamp((cell - .5) * .95 + .2 + z * .62, 0., 1.);
      vec3 skin = mix(vec3(.78, .11, .02), mix(vec3(1., .33, .07), vec3(1., .7, .33), smoothstep(.35, 1., hot)), smoothstep(0., .6, hot)); col += skin * (.5 + .56 * pow(z, .7)) * solid; }` },
  // Blue, and heavier than any other: it burns so hot that it blows itself away.
  blue: { size: 3.7, reach: 4.4, tint: [0.56, 0.78, 1], main: `void main() { vec2 q = p * reach; float r = length(q), solid = inside(r), o = max(0., r - 1.); vec3 up = ${vec([0.3, 0.86, 0.4])}; vec2 way = q / max(r, .0001); float a = seconds * .012; way = mat2(cos(a), -sin(a), sin(a), cos(a)) * way;
    float wind = soft(vec3(way * 1.7, o * .5 - seconds * .05)); wind = smoothstep(.2, .85, wind); vec3 col = (vec3(.3, .62, 1.) * (.85 * exp(-o * 5.5) + .42 * exp(-o * 1.5) * (.35 + wind) + .06 * exp(-o * .6))) * smoothstep(reach, reach * .4, r) * (1. - solid);
    if (r < 1. + pix) { vec3 n = vec3(q, sqrt(max(0., 1. - r * r))), b = spun(n, up, seconds * .02); float sway = soft(b * 1.5 + vec3(0., seconds * .015, 0.)) - .5, z = clamp(pow(n.z, .72) + sway * .16, 0., 1.); col += mix(vec3(.24, .56, 1.), mix(vec3(.42, .74, 1.), vec3(.94, .985, 1.), smoothstep(.4, 1.05, z)), smoothstep(0., .7, z)) * (.96 + .04 * z) * solid; }` },
  // One that throws off its dust while another goes round it, so that all of it lies in a spiral.
  spiral: { size: 0.8, reach: 13, tint: [0.8, 0.94, 1], main: `void main() { vec2 q = p * reach; float r = length(q), solid = inside(r); vec2 g = vec2(q.x, q.y / ${C.toFixed(4)}); float far = length(g), turn = atan(g.y, g.x) / 6.28318, rows = far / 3.7, at = fract(rows - turn - seconds * .012), arm = rows - at;
    float lead = smoothstep(1., .93, at) * smoothstep(.12, .93, at), thin = .72 + .5 * soft(vec3(g * .3, 1.)), dust = lead * lead * thin * smoothstep(1.2, 2.6, far) * exp(-far * .17) * smoothstep(reach, reach * .6, far);
    vec3 col = (mix(vec3(1., .74, .4), vec3(.86, .26, .09), smoothstep(2., 10., far)) * dust * 1.75 + vec3(.5, .17, .06) * exp(-far * .34) * .3) * (1. - solid); col += round_(vec3(.62, .88, 1.), r, .85, .24) * (1. - solid);
    if (r < 1. + pix) { float z = sqrt(max(0., 1. - r * r)); col += mix(vec3(.4, .74, 1.), vec3(1.), pow(z, .6)) * solid; }` },
  // Two that touch, and share one skin. What holds them is worked out as it is: their weight, and how fast they go round.
  touching: { size: 0.86, reach: 5.2, tint: [1, 0.84, 0.56], main: `const float LESS = .72, APART = 2.3; vec3 one, two, axis; float hold(vec3 v) { float a = length(v - one), b = length(v - two); vec3 off = v - axis * dot(v, axis); return 1. / a + LESS / b + .5 * (1. + LESS) * min(5.4, dot(off, off)) / (APART * APART * APART); }
    void main() { vec2 q = p * reach; axis = ${vec([0.12, 0.93, 0.36])}; vec3 way = spun(normalize(cross(axis, vec3(0., 0., 1.))), axis, seconds * .11); one = way * APART * LESS / (1. + LESS); two = -way * APART / (1. + LESS);
      float d1 = length(q - one.xy), d2 = length(q - two.xy), solid = 0., least = 9.; vec3 col = vec3(0.), v = vec3(q, 3.4), n = vec3(0.); const float SKIN = 1.44;
      if (length(q) < 3.) { bool hit = false; for (int k = 0; k < 64; k += 1) { float h = SKIN - hold(v); vec2 e = vec2(.004, 0.); float far = min(length(v - one), length(v - two)); n = vec3(hold(v + e.xyy) - hold(v - e.xyy), hold(v + e.yxy) - hold(v - e.yxy), hold(v + e.yyx) - hold(v - e.yyx)) / .008; float step_ = h / max(.35, length(n)) * .8; least = min(least, step_); if (step_ < .0025) { hit = true; break; } v.z -= min(step_, .5); if (v.z < -3.) break; }
        solid = hit ? 1. : 1. - smoothstep(0., pix * 1.6, least); if (hit) { float pull = length(n), z = clamp(-normalize(n).z, 0., 1.), heat = smoothstep(.18, .95, pull), sway = soft(spun(v, axis, -seconds * .11) * 1.3 + 3.) - .5; heat = clamp(heat + sway * .3, 0., 1.); heat *= .3 + .7 * pow(z, .8); col = mix(vec3(1., .36, .08), mix(vec3(1., .66, .25), vec3(1., .95, .76), smoothstep(.3, 1., heat)), smoothstep(0., .5, heat)) * (.86 + .16 * z); } else col = vec3(1., .42, .12) * solid * .85; }
      float o = max(0., min(d1 - .92, d2 - .78)); col += vec3(1., .6, .26) * (.6 * exp(-o * 2.) + .1 / (1. + o * o)) * smoothstep(reach, reach * .3, length(q)) * (1. - solid);` },
  // One that goes round so fast that it is far wider than it is high: white at its ends, gold round its middle, and it loses gas from there.
  flat_: { size: 1.75, reach: 5.4, tint: [0.86, 0.93, 1], main: `void main() { vec2 q = p * reach; float r = length(q); vec3 up = ${vec([0.36, 0.86, 0.36])}, eye = vec3(0., 0., 1.); const float LOW = .64; float k = 1. / (LOW * LOW) - 1.;
      vec3 o = vec3(q, 0.); float ou = dot(o, up), eu = dot(eye, up), a = 1. + k * eu * eu, b = k * ou * eu, c = r * r + k * ou * ou - 1., h = b * b - a * c, edge = max(fwidth(h), .0001), solid = smoothstep(-edge, edge, h), z = (-b + sqrt(max(0., h))) / a; vec3 v = o + eye * z, n = normalize(v + up * k * dot(v, up)); vec3 col = vec3(0.);
      float along = abs(dot(v, up)) / LOW, sway = soft(spun(v, up, seconds * .06) * 1.4) - .5, heat = clamp(smoothstep(0., .95, along) + sway * .2, 0., 1.); col += mix(vec3(1., .8, .54), mix(vec3(1., .96, .9), vec3(.7, .87, 1.), smoothstep(.35, 1.1, heat)), smoothstep(-.1, .62, heat)) * (.78 + .28 * pow(max(0., n.z), .55)) * solid;
      float zd = -ou / eu; vec3 w = o + eye * zd; float far = length(w), way = atan(dot(w, cross(up, normalize(cross(up, eye)))), dot(w, normalize(cross(up, eye)))), lanes = .55 + .6 * soft(vec3(far * 3.4, 1., 2.)) + .18 * soft(vec3(cos(way - seconds * .05), sin(way - seconds * .05), far) * 1.7), gas = smoothstep(1.02, 1.5, far) * exp(-max(0., far - 1.2) * 1.15) * lanes * smoothstep(4.6, 3., far); float before = zd > z || solid < .5 ? 1. : 0.;
      col = mix(col, col * (1. - gas * .35), before * solid) + vec3(1., .42, .2) * gas * .62 * mix(1., before, solid); float o_ = max(0., sqrt(max(0., c + 1.)) - 1.); col += vec3(.7, .85, 1.) * (.75 * exp(-o_ * 2.4) + .12 / (1. + o_ * o_)) * smoothstep(reach, reach * .3, r) * (1. - solid);` },
});
const GLOW = { transparent: true, depthWrite: false, depthTest: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor };
const PLACED = "uniform vec2 wide; uniform float reach; varying vec2 p; void main() { p = position.xy; vec4 at = projectionMatrix * modelViewMatrix * vec4(0., 0., 0., 1.); gl_Position = at + vec4(p * wide * reach * at.w, 0., 0.); }";

// The lines its magnetism runs along: loops from one pole to the other, as wide out as they are high, each a ribbon turned to who looks.
const LOOPS = 9, STEPS = 48, OUTS = [2.5, 4.1, 6.4];
const loopsOf = () => {
  const at = [], on = [], side = [], index = []; let n = 0;
  OUTS.forEach((out, ring) => { for (let k = 0; k < LOOPS; k += 1) { const turn = ((k + ring * 0.37) / LOOPS) * Math.PI * 2, low = Math.asin(Math.sqrt(1 / out)) * 0.98, put = (t) => { const a = low + (Math.PI - 2 * low) * t, r = out * Math.sin(a) ** 2; return [r * Math.sin(a) * Math.cos(turn), r * Math.cos(a), r * Math.sin(a) * Math.sin(turn)]; };
    for (let i = 0; i <= STEPS; i += 1) { const t = i / STEPS, here = put(t), next = put(Math.min(1, t + 0.004)), was = put(Math.max(0, t - 0.004)), way = next.map((v, j) => v - was[j]); for (const s of [-1, 1]) { at.push(...here); on.push(...way); side.push(s, t, ring + k / LOOPS); } if (i) index.push(n - 2, n - 1, n, n - 1, n + 1, n); n += 2; } } });
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(at, 3)); g.setAttribute("way", new THREE.Float32BufferAttribute(on, 3)); g.setAttribute("side", new THREE.Float32BufferAttribute(side, 3)); g.setIndex(index);
  const m = new THREE.ShaderMaterial({ ...GLOW, blendDst: THREE.OneFactor, blendDstAlpha: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, side: THREE.DoubleSide, uniforms: { wide: { value: new THREE.Vector2() }, seconds: { value: 0 }, much: { value: 0 }, pix: { value: 0.01 } },
    vertexShader: `uniform vec2 wide; uniform float seconds, pix; attribute vec3 way, side; varying vec3 on, s; varying float flat_; vec3 spun(vec3 q, vec3 up, float a) { return q * cos(a) + cross(up, q) * sin(a) + up * dot(up, q) * (1. - cos(a)); }
      vec3 turned(vec3 v) { vec3 m = ${vec([0.75, 0.62, 0.3])}, a = normalize(cross(m, vec3(0., 0., 1.))), b = cross(a, m); return spun(a * v.x + m * v.y + b * v.z, ${vec([0.3, 0.8, 0.52])}, -seconds * .12); }
      void main() { vec3 v = turned(position), w = turned(way); vec2 off = normalize(vec2(-w.y, w.x) + .00001); s = side; on = v; flat_ = length(w.xy) / max(.00001, length(w)); v.xy += off * side.x * (.075 + pix * 1.4 + .012 * length(v)); vec4 at = projectionMatrix * modelViewMatrix * vec4(0., 0., 0., 1.); gl_Position = at + vec4(v.xy * wide * at.w, 0., 0.); }`,
    fragmentShader: "uniform float seconds, much; varying vec3 on, s; varying float flat_; void main() { if (on.z < 0. && length(on.xy) < 1.) discard; float across = exp(-s.x * s.x * 4.5) - .011, run = .5 + .5 * sin((s.y * 2. - seconds * .11 + s.z * 3.7) * 6.28318), front = .55 + .45 * smoothstep(-3., 3., on.z), ring = floor(s.z + .001); vec3 c = mix(vec3(.12, .62, .66), vec3(.7, 1., .94), run * run * .8 + .1) * across * front * (.95 - .24 * ring) * (.45 + .55 * run) * smoothstep(0., .04, s.y) * smoothstep(1., .96, s.y); gl_FragColor = vec4(c * much * smoothstep(0., .45, flat_), 0.); }" });
  const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; return { mesh, m, dispose: () => { g.dispose(); m.dispose(); } };
};

/** They are put where the plain star is (sky.js): `draw(null)` where there is none of them, else { look, x, y, px: half its width in pixels, w, h, much, seconds }. */
export const createOddSuns = (order) => {
  const group = new THREE.Group(), plane = new THREE.PlaneGeometry(2, 2), made = new Map(); let loops = null;
  const of = (look) => { if (!made.has(look)) { const { main } = ODD_SUNS[look], m = new THREE.ShaderMaterial({ ...GLOW, uniforms: { wide: { value: new THREE.Vector2() }, reach: { value: ODD_SUNS[look].reach }, seconds: { value: 0 }, much: { value: 0 }, pix: { value: 0.01 } }, vertexShader: PLACED, fragmentShader: HEAD + main + END }), mesh = new THREE.Mesh(plane, m); mesh.frustumCulled = false; mesh.renderOrder = order; group.add(mesh); made.set(look, { m, mesh }); } return made.get(look); };
  const set = ({ m, mesh }, { x, y, px, w, h, much, seconds }) => { mesh.visible = true; mesh.position.set(x, y, 0); m.uniforms.wide.value.set((px / w) * 2, (px / h) * 2); m.uniforms.seconds.value = seconds; m.uniforms.much.value = much; m.uniforms.pix.value = Math.min(0.5, 1 / px); };
  return {
    group,
    draw: (one) => {
      for (const { mesh } of made.values()) mesh.visible = false; if (loops) loops.mesh.visible = false; if (!one || !(one.much > 0.003)) return;
      set(of(one.look), one); if (ODD_SUNS[one.look].loops) { if (!loops) { loops = loopsOf(); loops.mesh.renderOrder = order + 0.01; group.add(loops.mesh); } set(loops, one); }
    },
    dispose: () => { for (const { m } of made.values()) m.dispose(); loops?.dispose(); plane.dispose(); },
  };
};
