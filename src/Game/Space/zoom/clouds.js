/*! Open Historia — the coloured clouds of gas between the stars © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Eight clouds are worked out once on the graphics card and kept as one picture; every cloud on the map is one of them, turned, sized and coloured its own way.
// They lie on the galaxy's ground: along its arms from far off (galaxy/view.js), between the stars as he comes among them, and as a faint sky of its own
// behind every star (sky.js), so that no two parts of the galaxy look the same. Always the same ones. Nothing here means anything to the game.
import * as THREE from "three";
import { ARMS, GREAT_PLACES, KPC, onArm, regionAt, sameDice } from "../../../runtime/space/age/galaxyShape.js";
import { clamp, ln, smooth } from "./levels.js";

// Two colours for each: of the thin gas outside, and of the bright gas inside. What glows red is hydrogen, blue-green oxygen, blue only starlight on dust.
const HUES = Object.freeze({
  rose: [[0.78, 0.2, 0.2], [1, 0.62, 0.42]], teal: [[0.1, 0.42, 0.46], [0.5, 0.95, 0.86]], amber: [[0.62, 0.26, 0.08], [1, 0.76, 0.4]], blue: [[0.12, 0.26, 0.6], [0.6, 0.82, 1]],
  hubble: [[0.7, 0.34, 0.12], [0.3, 0.86, 0.9]], jade: [[0.12, 0.42, 0.26], [0.72, 0.96, 0.66]], ember: [[0.55, 0.1, 0.07], [0.98, 0.45, 0.2]], ash: [[0.24, 0.27, 0.32], [0.74, 0.8, 0.86]],
});
const NAMES = Object.keys(HUES), pick = (dice, from = NAMES) => HUES[from[Math.floor(dice() * from.length)]];

const SHAPES = `precision highp float; varying vec2 at;
  float dice(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float wave(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * f * (f * (f * 6. - 15.) + 10.); return mix(mix(dice(i), dice(i + vec2(1, 0)), f.x), mix(dice(i + vec2(0, 1)), dice(i + vec2(1, 1)), f.x), f.y); }
  float cloud(vec2 p) { float v = 0., a = .5; for (int n = 0; n < 7; n++) { v += a * wave(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 7.3; a *= .5; } return v; }
  float ridge(vec2 p) { float v = 0., a = .5, w = 1.; for (int n = 0; n < 6; n++) { float r = 1. - abs(wave(p) * 2. - 1.); r *= r; v += a * r * w; w = clamp(r * 1.6, 0., 1.); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 3.1; a *= .52; } return v; }
  void main() {
    vec2 g = at * vec2(4., 2.), tile = floor(g), p = (fract(g) - .5) * 2.; float s = dot(tile, vec2(7.7, 31.3)) + 3., d = length(p * vec2(1. + .25 * sin(s), 1. - .25 * sin(s)));
    vec2 q = p * 1.5 + s; q += (vec2(cloud(q * 1.1 + 5.), cloud(q * 1.1 + 25.)) - .5) * 1.5; vec2 q2 = q + (vec2(cloud(q * 2.1 + 9.), cloud(q * 2.1 + 41.)) - .5) * .7;
    float gas = cloud(q2 * 1.2), veils = ridge(q2 * .95 + 11.), fine = cloud(q2 * 4.5), body = smoothstep(1.02, .12, d + (cloud(q * .9 + 60.) - .5) * 1.25) * smoothstep(1., .72, max(abs(p.x), abs(p.y)));
    float dust = smoothstep(.46, .68, cloud(q2 * 1.5 + 80.) + .12 * fine) * smoothstep(1., .3, d), heart = smoothstep(.75, .0, length(p - vec2(sin(s * 3.), cos(s * 5.)) * .22) + (gas - .5) * .9);
    float outer = body * (pow(gas, 1.6) * 1.5 + veils * .55) * (.55 + .9 * fine), inner = body * heart * (.25 + 1.5 * veils * (.4 + fine));
    gl_FragColor = vec4(clamp(outer * .72, 0., 1.), clamp(inner * .85, 0., 1.), clamp(dust, 0., 1.), body);
  }`;
// The picture of the eight, on one graphics card's own.
export const cloudPicture = (renderer) => {
  const wide = renderer.capabilities.maxTextureSize >= 4096 ? 2048 : 1024, to = new THREE.WebGLRenderTarget(wide, wide / 2, { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false });
  const m = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, blending: THREE.NoBlending, vertexShader: "varying vec2 at; void main() { at = uv; gl_Position = vec4(position.xy, 0., 1.); }", fragmentShader: SHAPES }), flat = new THREE.PlaneGeometry(2, 2), mesh = new THREE.Mesh(flat, m), stage = new THREE.Scene(); mesh.frustumCulled = false; stage.add(mesh);
  const bake = () => { renderer.setRenderTarget(to); renderer.render(stage, new THREE.Camera()); renderer.setRenderTarget(null); };
  // (`meshes`: what it is drawn with, for madeReady.js.)
  return { texture: to.texture, bake, meshes: [mesh], dispose: () => { to.dispose(); m.dispose(); flat.dispose(); } };
};
const ADDS = { transparent: true, depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor };
const LIT = "vec3 lit(vec4 s, vec3 a, vec3 b) { return (a * s.r * 1.15 + b * s.g * 1.25) * (1. - .82 * s.b); }";

// Up to `most` of them, lying on the ground: `show([{ x, y, size (half across), turn, shape (0 to 7), hue, much }])`, in whatever lengths the scene has.
export const createClouds = (texture, most, strength = 1) => {
  const g = new THREE.InstancedBufferGeometry(), flat = new THREE.PlaneGeometry(2, 2); g.index = flat.index; g.setAttribute("position", flat.attributes.position);
  const put = (n) => new THREE.InstancedBufferAttribute(new Float32Array(most * n), n), spot = put(4), kind = put(2), outer = put(3), inner = put(3); g.setAttribute("spot", spot); g.setAttribute("kind", kind); g.setAttribute("outer", outer); g.setAttribute("inner", inner); g.instanceCount = 0;
  const m = new THREE.ShaderMaterial({ ...ADDS, uniforms: { picture: { value: texture }, much: { value: strength } }, vertexShader: `attribute vec4 spot; attribute vec2 kind; attribute vec3 outer, inner; varying vec2 at; varying vec3 a, b; varying float seen;
      void main() { float c = cos(spot.w), s = sin(spot.w); vec2 p = mat2(c, s, -s, c) * position.xy * spot.z + spot.xy; at = (vec2(mod(kind.x, 4.), floor(kind.x / 4.)) + position.xy * .5 + .5) / vec2(4., 2.); a = outer; b = inner; seen = kind.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 0., 1.); }`,
    fragmentShader: `uniform sampler2D picture; uniform float much; varying vec2 at; varying vec3 a, b; varying float seen; ${LIT} void main() { vec4 s = texture2D(picture, at); if (s.a < .004) discard; gl_FragColor = vec4(lit(s, a, b) * seen * much, 1.); }` });
  const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false;
  return {
    mesh, m,
    show: (rows) => { const n = Math.min(most, rows.length); for (let i = 0; i < n; i += 1) { const one = rows[i]; spot.setXYZW(i, one.x, one.y, one.size, one.turn); kind.setXY(i, one.shape, one.much ?? 1); outer.setXYZ(i, ...one.hue[0]); inner.setXYZ(i, ...one.hue[1]); } g.instanceCount = n; mesh.visible = n > 0; for (const one of [spot, kind, outer, inner]) one.needsUpdate = true; },
    dispose: () => { g.dispose(); flat.dispose(); m.dispose(); },
  };
};

// --- Where they are -------------------------------------------------------------------------------------------------------------------------------------
// Those seen from far off: the four that have a name on the map in the colours they are known by, and more all along the arms. Light years.
const ALONG = ["rose", "rose", "ember", "blue", "blue", "amber", "hubble", "teal", "ash", "jade"];
const KNOWN = Object.freeze({ eagle: ["hubble", 1500, 2], carina: ["rose", 1900, 5], perseus: ["ember", 1600, 1], crab: ["teal", 700, 6] });
export const FAR_CLOUDS = Object.freeze((() => {
  const dice = sameDice(4021), rows = GREAT_PLACES.filter(({ key }) => KNOWN[key]).map(({ key, x, y }) => ({ x, y, size: KNOWN[key][1], hue: HUES[KNOWN[key][0]], shape: KNOWN[key][2], turn: dice() * 6.28, much: 1.25 }));
  for (const arm of ARMS) { const many = Math.round((arm.to - arm.from) * arm.bright * 0.06); for (let n = 0; n < many; n += 1) { const at = onArm(arm, arm.from + 12 + ((n + dice() * 0.9) / many) * (arm.to - arm.from - 24), (dice() - 0.5) * arm.wide * 1.5); if (Math.hypot(at.x, at.y) < 3.2 * KPC) continue; rows.push({ ...at, size: 1000 + 2900 * dice() ** 2, hue: pick(dice, ALONG), shape: Math.floor(dice() * 8), turn: dice() * 6.28, much: 0.4 + 0.6 * dice() }); } }
  return rows.map(Object.freeze);
})());
// Those among the stars: of five sizes, so that some are there from wherever he looks, and one he is deep inside of fades. Placed from the view's own middle, as all of sky.js is. `[how far apart, how large, from how far off]`.
const BETWEEN = [[1500, 620, 3600], [560, 235, 1350], [210, 88, 510], [80, 33, 190], [31, 12.5, 72]], squares = new Map();
const inSquare = (level, a, b) => {
  const key = `${level}:${a}:${b}`; if (squares.has(key)) return squares.get(key);
  const dice = sameDice(Math.imul(a, 73856093) ^ Math.imul(b, 19349663) ^ (level * 7919 + 3)), [wide, size] = BETWEEN[level], own = dice() < 0.8 ? { x: (a + dice()) * wide, y: (b + dice()) * wide, size: size * (0.6 + 0.8 * dice()), turn: dice() * 6.28, shape: Math.floor(dice() * 8), hue: null, much: 0.4 + 0.5 * dice() } : null;
  if (own) own.hue = hueAt(own.x, own.y, dice); if (squares.size > 2000) squares.clear(); squares.set(key, own); return own;
};
// (Each region of the galaxy has two colours of its own, and most of what is in it has one of those.)
const own = (n) => { const dice = sameDice(n * 389 + 71), a = Math.floor(dice() * NAMES.length); return [NAMES[a], NAMES[(a + 1 + Math.floor(dice() * (NAMES.length - 1))) % NAMES.length]]; };
const hueAt = (x, y, dice) => { const n = regionAt(x, y)?.n; return n && dice() < 0.85 ? pick(dice, own(n)) : pick(dice); };
export const cloudsAround = ({ x, y, far }) => {
  const rows = [], l = ln(far);
  BETWEEN.forEach(([wide, size, from], level) => { const seen = smooth(ln(from), ln(from * 0.45), l) * smooth(ln(size * 0.4), ln(size * 1.1), l); if (seen < 0.01) return; const n = Math.min(5, Math.ceil((far * 0.75 + size) / wide)), a = Math.floor(x / wide), b = Math.floor(y / wide); for (let i = -n; i <= n; i += 1) for (let j = -n; j <= n; j += 1) { const one = inSquare(level, a + i, b + j); if (one) rows.push({ ...one, x: (one.x - x) / far, y: (one.y - y) / far, size: one.size / far, much: one.much * seen }); } });
  return rows;
};

// The sky behind a star: two of the clouds laid large over all of the picture, very faint. `show(star)` with { key, x, y }.
// (It is worked out once for a star and a size of the picture, and only laid down after that: it covers all of it, in every picture there is. Behind a black hole,
// which he can go right round, it is twice as wide and as high, goes on at its right side where its left begins, and has two more clouds on the far side.)
export const createBackdrop = (renderer, texture) => {
  const g = new THREE.PlaneGeometry(2, 2), v = () => ({ value: new THREE.Vector3() }), u = { picture: { value: texture }, one: v(), two: v(), a0: v(), b0: v(), a1: v(), b1: v(), wide: { value: 1 }, round: { value: 0 } };
  const m = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: u, vertexShader: "varying vec2 at; void main() { at = position.xy; gl_Position = vec4(position.xy, .9995, 1.); }",
    fragmentShader: `uniform sampler2D picture; uniform float wide, round; uniform vec3 one, two, a0, b0, a1, b1; varying vec2 at; ${LIT}
      // (How fine a picture of the cloud to take is said, or it would show a line where the sky goes round.)
      vec4 part(vec2 p, vec3 how) { float fine = log2(max(.001, dFdy(at.y) * (1. + round) * how.y * .125 * float(textureSize(picture, 0).x))); float c = cos(how.x), s = sin(how.x); p = mat2(c, s, -s, c) * p * how.y; vec2 in_ = clamp(p * .5 + .5, .004, .996); return textureLod(picture, (vec2(mod(how.z, 4.), floor(how.z / 4.)) + in_) / vec2(4., 2.), max(0., fine)); }
      vec2 off(vec2 p, vec2 to) { p -= to; if (round > .5) p.x = mod(p.x + 2. * wide, 4. * wide) - 2. * wide; return p; }
      void main() { vec2 p = at * vec2(wide, 1.) * (1. + round); vec3 c = lit(part(off(p, vec2(.5 * wide, .25)), one), a0, b0) + .8 * lit(part(off(p, -vec2(.55 * wide, .3)), two), a1, b1);
        if (round > .5) c += .9 * lit(part(off(p, vec2(2.4 * wide, -.35)), vec3(two.x + 2., two.y, mod(two.z + 3., 8.))), a0, b0) + .7 * lit(part(off(p, vec2(1.5 * wide, .5)), vec3(one.x + 4., one.y, mod(one.z + 2., 8.))), a1, b1); gl_FragColor = vec4(clamp(c * .5, 0., 1.), 1.); }` });
  const laid = { made: { value: null }, much: { value: 0 }, go: { value: new THREE.Vector2() }, all: { value: new THREE.Vector2(1, 1) }, round: u.round }, out = new THREE.ShaderMaterial({ ...ADDS, uniforms: laid, vertexShader: "void main() { gl_Position = vec4(position.xy, .9995, 1.); }",
    fragmentShader: `uniform sampler2D made; uniform float much, round; uniform vec2 go, all; float dice(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      void main() { vec3 c = round > .5 ? texture2D(made, (gl_FragCoord.xy / all - .5 - go) * .5 + .5).rgb : texelFetch(made, ivec2(gl_FragCoord.xy), 0).rgb; gl_FragColor = vec4(max(vec3(0.), c * (much * 2.) + (dice(gl_FragCoord.xy * .017) - .5) / 255.), 1.); }` });
  const scene = new THREE.Scene(), eye = new THREE.Camera(), whole = new THREE.Mesh(g, m), target = new THREE.WebGLRenderTarget(1, 1, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, wrapS: THREE.RepeatWrapping, depthBuffer: false }); whole.frustumCulled = false; scene.add(whole); laid.made.value = target.texture;
  const mesh = new THREE.Mesh(g, out); mesh.frustumCulled = false; mesh.visible = false; let shown = "";
  const bake = () => { const was = renderer.getRenderTarget(); renderer.setRenderTarget(target); renderer.render(scene, eye); renderer.setRenderTarget(was); };
  return {
    mesh, meshes: [whole],
    draw: (star, much, w, h, go) => {
      mesh.visible = much > 0.004; if (!mesh.visible) return; laid.much.value = much * 0.23; laid.go.value.copy(go); w = Math.max(1, Math.floor(w)); h = Math.max(1, Math.floor(h)); const same = shown === star.key;
      if (same && target.width === w && target.height === h) return; target.setSize(w, h); laid.all.value.set(w, h); u.wide.value = w / h; u.round.value = star.hole ? 1 : 0; if (same) { bake(); return; } shown = star.key; let seed = 7; for (const one of star.key) seed = Math.imul(seed ^ one.charCodeAt(0), 16777619); const dice = sameDice(seed), first = hueAt(star.x, star.y, dice), second = hueAt(star.x, star.y, dice), shape = Math.floor(dice() * 8);
      u.one.value.set(dice() * 6.28, clamp(0.55 + dice() * 0.25, 0.5, 0.8), shape); u.two.value.set(dice() * 6.28, 0.6 + dice() * 0.3, (shape + 1 + Math.floor(dice() * 7)) % 8); [[u.a0, first[0]], [u.b0, first[1]], [u.a1, second[0]], [u.b1, second[1]]].forEach(([to, hue]) => to.value.set(...hue)); bake();
    },
    dispose: () => { g.dispose(); m.dispose(); out.dispose(); target.dispose(); },
  };
};
