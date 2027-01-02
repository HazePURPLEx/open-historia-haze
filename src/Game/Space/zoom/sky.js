/*! Open Historia — the stars, orbits and planets between a world and the galaxy © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One picture over the galaxy's: every star he can press, the finer ones round where he looks, and the star he is at with all that goes round it. All of
// it is placed from the middle of the view and measured by how far off he is, so that the graphics card only ever has numbers near 1 to deal with.
import * as THREE from "three";
import { sameDice, starsOf } from "../../../runtime/space/age/galaxyShape.js";
import { AROUND, MADE } from "../works/real/index.js";
import { NOISE } from "../works/real/kit.js";
import { cloudTexture, windNumbers } from "../world/cloudSkin.js";
import { withLightning } from "../world/lightning.js";
import { WINDS } from "../world/windsGl.js";
import { createRing } from "../works/real/ring.js";
import { createNear } from "../weapons/drawNear.js";
import { cloudPicture, cloudsAround, createBackdrop, createClouds } from "./clouds.js";
import { createComets } from "./comets.js";
import { madeReady } from "./madeReady.js";
import { createExotics } from "./exoticOn.js";
import { createHoles } from "./holeOn.js"; import { holeSeen } from "./holes.js";
import { createOddSuns, ODD_SUNS } from "./oddSuns.js";
import { createRocks } from "./rocks.js";
import { createCoat, WORN } from "./sunCoat.js";
import { COLOURS, skinNumbers } from "./sunSkin.js";
import { C, HALF_LENS, S, SLANT, STAR, STEEPEST, clamp, ln, smooth } from "./levels.js";

export const LIGHT = Object.freeze({ red: [1, 0.55, 0.36], orange: [1, 0.74, 0.46], yellow: [1, 0.93, 0.78], white: [0.82, 0.9, 1], dead: [0.72, 0.85, 1], giant: [1, 0.4, 0.16], ...Object.fromEntries(Object.entries(ODD_SUNS).map(([key, { tint }]) => [key, tint])) });
// (Light is added to what lies under this picture.)
const GLOW = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor };
const DOT = "varying vec3 tint; varying float seen; void main() { float d = length(gl_PointCoord - .5) * 2.; float a = (smoothstep(1., .0, d) * .35 + smoothstep(.42, .1, d)) * seen; if (a < .004) discard; gl_FragColor = vec4(tint * a, 1.); }";
// A star: a ball that boils (sunSkin.js) with its own light round it. `wear(look, own)`: what kind it is; `hot`: as bright as one looks to who sees the ground it shines on; `solid`: 1 where it hides what is behind it. `size(px, w, h)`: how large the ball is, in a picture of w by h. (The pictures of the great works have it too.)
// It is worked out in the frame of who looks (x right, y up, z towards him). Only a dot on the ball itself, or just over its edge, asks for the skin: the wide light round it is nearly for nothing.
const FIRE = `precision highp float; uniform vec3 tint; uniform float disc, much, hot, solid, spots, fire, seconds; uniform highp int still; uniform vec4 marks[9], loops[4]; varying vec2 p; varying mat3 spin; ${COLOURS} ${WORN}
    float dice(vec2 q) { q = fract(q * vec2(123.34, 456.21)); q += dot(q, q + 45.32); return fract(q.x * q.y); }
    void main() { float d = length(p); if (d > 1.) discard; float r = d / disc, pix = fwidth(p.x) / disc, lod = log2(pix * 512.); vec2 q = p / disc, way = q / max(r, .0001); vec3 c = vec3(0.); float ball = 0., out_ = max(0., r - 1.), arches = 0.;
      if (r < 1.5) { float edge = 1. - smoothstep(.06, .12, abs(r - 1.)), lies = great * edge > 0. ? textureLod(tile, way * .31 + own * .13 + seconds * .0008, lod - 1.7).g : .5; float lump = (lies - .5) * great * edge, end = 1. + lump * .024, soft_ = mix(pix, .032, great); ball = 1. - smoothstep(end - soft_, end + soft_, r); out_ = max(0., r - end);
        if (r < end + soft_) { float rr = min(r / end, .9995); vec3 n = vec3(way * rr, sqrt(1. - rr * rr)); vec3 b = spin * n; vec3 it = worn(b, pix / sqrt(max(n.z, .12)), seconds);
          float rim = 1. - n.z, limb = 1. - .54 * rim - .16 * rim * rim * rim, dark = 0., heart = 0., ragged = (it.x + it.y - 1.) * .9;
          for (int k = 0; k < 9 + still; k++) { float f = float(k); if (f >= spots * 9.) break; float off = length((b - marks[k].xyz) * vec3(1., 1.25, 1.)) * marks[k].w + ragged; if (off > 1.25) continue; dark = max(dark, smoothstep(1.25, .80, off)); heart = max(heart, smoothstep(.62, .40, off)); }
          float heat = limb * (mix(1.02, 1.11, min(1., fire * 2.)) + (it.y - .5) * mix(.22, .50, great)) + (it.x - .52) * deep * (.45 + .55 * n.z) + it.z * (1. - great) * deep * .30 * (.3 + rim); heat = mix(max(heat, .12), .30, dark * .72); heat = mix(heat, .02, heart * .85); heat = mix(heat, 1.05 + (it.x - .5) * .2, hot * .75);
          c = glows(heat) * mix(.92, 1.08, n.z) * ball; }
        // (Fire that stands over its edge: torn curtains, and thin arches that lean together over them.)
        if (fire > 0. && out_ > 0. && out_ < .30) { for (int k = 0; k < 4 + still; k++) { float f = float(k), a = loops[k].x + seconds * .002, wide = loops[k].y, tall = loops[k].z * (.85 + .15 * sin(seconds * .07 + f * 2.)); vec2 to = vec2(cos(a), sin(a)); float x = (way.x * to.y - way.y * to.x) * r / wide, h = out_ / tall; if (dot(way, to) < 0. || abs(x) > 1.3 || h > 1.5) continue;
          float e = length(vec2(x, h)), turn = atan(h, x); vec4 strand = textureLod(tile, vec2(e * wide * 9. + f * .23, turn * .16 + f * .41 - seconds * .0006), lod + 3.2), torn = textureLod(tile, vec2(x * wide * 1.9 + f * .37, out_ * 1.6 - seconds * .0012), lod + 1.8);
          float body = smoothstep(1.2, .15, e + (torn.g - .5) * .8) * smoothstep(-.1, .7, e + (strand.g - .5) * .8); arches += body * (.22 + .85 * smoothstep(.15, .95, strand.g) * (.35 + .8 * torn.g)) * loops[k].w; } arches *= fire * smoothstep(0., pix * 1.5, out_); } }
      if (ball < 1.) { float near = exp(-out_ * 7.) * .32 + exp(-out_ * 1.6) * .38 + .13 / (1. + out_ * out_ * .55); if (r < 3.4) near *= 1. + (1. - smoothstep(2.2, 3.4, r)) * (textureLod(tile, way * .23 + out_ * .012 + own * .29, 1.).g - .5) * .9 * smoothstep(0., .25, out_) * exp(-out_ * .7);
      vec3 round_ = mix(tint, mid, .55) * near * smoothstep(1., .35, d) + mix(mid, vec3(1., .30, .10), .55) * arches; c += round_ * (1. - ball); } c += (dice(gl_FragCoord.xy * .013) - .5) / 255. * step(.004, c.r); gl_FragColor = vec4(c * much, ball * solid * much); }`;
// Where the spots of a star are (x, y, z, and how small), and the arches at its edge (how far round, how wide, how high, how bright). Worked out here once, and not again for every dot.
const placesOf = (own) => {
  const dice = sameDice(Math.round(own * 1000) + 11); for (let n = 0; n < 5; n += 1) dice();
  return { marks: Array.from({ length: 9 }, (_, n) => { const lon = 6.283 * dice(), lat = (n % 2 ? -1 : 1) * (0.14 + 0.5 * dice()); return new THREE.Vector4(Math.cos(lat) * Math.cos(lon), Math.sin(lat), Math.cos(lat) * Math.sin(lon), 1 / (0.022 + 0.062 * dice() ** 2)); }), loops: Array.from({ length: 4 }, () => { const wide = 0.09 + 0.1 * dice(); return new THREE.Vector4(6.283 * dice(), wide, wide * (0.35 + 0.75 * dice()), 0.5 + 0.6 * dice()); }) };
};
export const fireOf = (look = "yellow") => {
  const skin = skinNumbers(), coat = createCoat(skin), m = new THREE.ShaderMaterial({ ...GLOW, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor, depthTest: false, uniforms: { ...skin.uniforms, ...coat.uniforms, marks: { value: null }, loops: { value: null }, solid: { value: 0 }, tint: { value: new THREE.Color() }, size: { value: 1 }, wide: { value: new THREE.Vector2(1, 1) }, disc: { value: 0.1 }, much: { value: 1 }, hot: { value: 0 }, seconds: { value: 0 } }, vertexShader: "uniform vec2 wide; uniform float seconds, own; varying vec2 p; varying mat3 spin; void main() { float a = seconds * .012 + own; spin = mat3(cos(a), 0., -sin(a), 0., 1., 0., sin(a), 0., cos(a)) * mat3(.94, .33, .08, -.34, .92, .2, 0., -.21, .98); p = position.xy; vec4 at = projectionMatrix * modelViewMatrix * vec4(0., 0., 0., 1.); gl_Position = at + vec4(p * wide * at.w, 0., 0.); }", fragmentShader: FIRE });
  let half = 1, whose = null; const wear = (as, own = 0) => { skin.wear(as, own); if (own !== whose) { whose = own; const { marks, loops } = placesOf(own); m.uniforms.marks.value = marks; m.uniforms.loops.value = loops; } }; wear(look); const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m); mesh.frustumCulled = false; mesh.onBeforeRender = (renderer) => coat.dress(renderer, half * (renderer.getRenderTarget() ? 1 : renderer.getPixelRatio()));
  return { m, mesh, sheet: coat.sheet, wear, size: (px, w, h) => { half = px; const glow = px * 9; m.uniforms.wide.value.set((glow / w) * 2, (glow / h) * 2); m.uniforms.disc.value = px / glow; }, dispose: () => { coat.dispose(); m.dispose(); mesh.geometry.dispose(); } };
};
const MOST = 1500, WIDES = [48, 192, 768], FEW = 420, GRID = 7;

export const createStars = (canvas) => {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, premultipliedAlpha: true, powerPreference: "high-performance" }); renderer.setClearColor(0, 0); renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(32, 1, 0.02, 60), own = [], keep = (one) => { own.push(one); return one; }, stand = () => { camera.position.set(0, -S, C); camera.up.set(0, 1, 0); camera.lookAt(0, 0, 0); camera.updateMatrixWorld(); }; stand();
  // (A world keeps its face to him however far the ground is leant back: from straight above he would only see the top of each, and its hoops as a flat ring.)
  const faced = new THREE.Quaternion(), ACROSS = new THREE.Vector3(1, 0, 0);
  let width = 1, height = 1, ratio = 1;
  const add = (one, order) => { one.renderOrder = order; one.frustumCulled = false; scene.add(one); return one; };

  // Far behind everything once he is among the stars: the same from wherever he is, so it moves only as he goes round a black hole (`go`).
  const back = (() => {
    const many = 1500, dice = sameDice(41), { tint, big } = starsOf(many, 99), flat = new Float32Array(many * 3); for (let i = 0; i < many * 3; i += 1) flat[i] = i % 3 === 2 ? 0 : dice() * 2 - 1;
    const g = keep(new THREE.BufferGeometry()); g.setAttribute("position", new THREE.BufferAttribute(flat, 3)); g.setAttribute("tint0", new THREE.BufferAttribute(tint, 3, true)); g.setAttribute("big", new THREE.BufferAttribute(big, 1));
    const m = keep(new THREE.ShaderMaterial({ ...GLOW, depthTest: false, uniforms: { ratio: { value: 1 }, much: { value: 0 }, go: { value: new THREE.Vector2() } }, fragmentShader: DOT, vertexShader: "attribute vec3 tint0; attribute float big; uniform float ratio, much; uniform vec2 go; varying vec3 tint; varying float seen; void main() { tint = tint0; seen = much * (.25 + .4 * big); gl_PointSize = (1.6 + big * 1.5) * ratio; gl_Position = vec4(mod(position.xy + 1. + go * 2., 2.) - 1., .999, 1.); }" })); add(new THREE.Points(g, m), 0); return m;
  })();
  // The clouds of gas between the stars, and the sky each star has behind it.
  const gas = keep(cloudPicture(renderer)), clouds = keep(createClouds(gas.texture, 200, 0.34)), sky_ = keep(createBackdrop(renderer, gas.texture)); add(clouds.mesh, 0.5); add(sky_.mesh, 0.4); let baked = false, homeSky = { key: "", much: 0 };
  // The finer ones: a square of them laid again and again round where he looks, each with its own place in the galaxy.
  const grains = WIDES.map((wide, level) => {
    const { tint, big } = starsOf(FEW, 61 + level), dice = sameDice(900 + level), at = Float32Array.from({ length: FEW * 3 }, (_, n) => (n % 3 === 2 ? 0 : dice())), cells = [], g = keep(new THREE.InstancedBufferGeometry()); for (let a = 0; a < GRID; a += 1) for (let b = 0; b < GRID; b += 1) cells.push(a - 3, b - 3);
    g.setAttribute("position", new THREE.BufferAttribute(at, 3)); g.setAttribute("tint0", new THREE.BufferAttribute(tint, 3, true)); g.setAttribute("big", new THREE.BufferAttribute(big, 1)); g.setAttribute("cell", new THREE.InstancedBufferAttribute(new Float32Array(cells), 2)); g.instanceCount = GRID * GRID;
    const m = keep(new THREE.ShaderMaterial({ ...GLOW, depthTest: false, uniforms: { ratio: { value: 1 }, much: { value: 0 }, k: { value: 1 }, off: { value: new THREE.Vector2() }, mid: { value: new THREE.Vector2() } }, fragmentShader: DOT, vertexShader: `
      attribute vec3 tint0; attribute float big; attribute vec2 cell; uniform float ratio, much, k; uniform vec2 off, mid; varying vec3 tint; varying float seen;
      float dice(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      void main() { vec2 at = mod(cell + mid, 512.), p = position.xy; float turn = dice(at); if (turn > .5) p = p.yx; if (fract(turn * 7.) > .5) p.x = 1. - p.x; if (fract(turn * 23.) > .5) p.y = 1. - p.y;
        tint = tint0; seen = much * (.3 + .5 * big) * (1. - smoothstep(2.4, 3.1, length(cell + p + off))); gl_PointSize = (1.7 + big * 2.) * ratio; gl_Position = seen > .003 ? projectionMatrix * modelViewMatrix * vec4((cell + p + off) * k, 0., 1.) : vec4(9., 9., 9., 1.); }` }));
    add(new THREE.Points(g, m), 1); return { m, wide };
  });
  // Every star he can press.
  const dots = (() => {
    const g = keep(new THREE.BufferGeometry()), put = (name, n) => { const one = new THREE.BufferAttribute(new Float32Array(MOST * n), n).setUsage(THREE.DynamicDrawUsage); g.setAttribute(name, one); return one; }, at = put("position", 3), tint = put("tint0", 3), size = put("size", 1), seen = put("seen0", 1);
    const m = keep(new THREE.ShaderMaterial({ ...GLOW, depthTest: false, uniforms: { ratio: { value: 1 } }, fragmentShader: "varying vec3 tint; varying float seen; void main() { float d = length(gl_PointCoord - .5) * 2.; float a = (exp(-d * d * 26.) * 1.3 + exp(-d * 4.2) * .5 * smoothstep(1., .6, d)) * seen; gl_FragColor = vec4(mix(tint, vec3(1.), exp(-d * d * 60.) * .7) * a, 1.); }", vertexShader: "attribute vec3 tint0; attribute float size, seen0; uniform float ratio; varying vec3 tint; varying float seen; void main() { tint = tint0; seen = seen0; gl_PointSize = size * ratio; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }" }));
    add(new THREE.Points(g, m), 2); return { g, m, show: (rows) => { const n = Math.min(MOST, rows.length); for (let i = 0; i < n; i += 1) { const one = rows[i]; at.setXYZ(i, one.rx, one.ry, 0); tint.setXYZ(i, ...one.tint); size.setX(i, one.size); seen.setX(i, one.seen); } g.setDrawRange(0, n); for (const one of [at, tint, size, seen]) one.needsUpdate = true; } };
  })();
  // The star he is at, never less than a dot; and the Ring round it, half of it behind and half before (works/real/ring.js), made the first time there is one.
  const fire = fireOf(), mate = fireOf(); own.push(fire, mate); add(fire.mesh, 4); add(mate.mesh, 4);
  const oddSuns = keep(createOddSuns(4, () => SLANT)); scene.add(oddSuns.group);
  // Black holes; the comets and asteroids of the star he is at.
  const holes = keep(createHoles(renderer)), comets = keep(createComets(3.2)), rocks = keep(createRocks(3.4)); scene.add(holes.group, comets.group, rocks.group); holes.order(2.5);
  const exotics = keep(createExotics()); scene.add(exotics.group);
  let greatRing = null; const ringHere = (fine) => { if (!greatRing) { greatRing = createRing(renderer, { fine }); greatRing.order(3.5, 4.5); scene.add(greatRing.back, greatRing.front); } return greatRing; };

  // The other great works (works/real/), each made the first time he is at the star it stands at. `TURNED`: how each is turned to him there, from facing him squarely.
  const made = new Map(), workHere = (key) => { if (!made.has(key)) { const one = MADE[key](renderer), n = made.size; one.order(4.1 + n * 0.03); scene.add(one.back); made.set(key, { one, turn: new THREE.Quaternion().setFromEuler(new THREE.Euler(...(TURNED[key] || [0, 0, 0]))) }); } return made.get(key); };
  const TURNED = { lighthouse: [0.42, 0, -0.1], voice: [0.45, 0, 0.12], yard: [0.42, -0.5, 0.08], house: [0.5, 0, -0.12], moon: [0.12, 0, -0.1] }, facing = new THREE.Quaternion(), way = new THREE.Vector3();
  const drawWorks = (works, star, { x, y, far }) => {
    for (const [key, { one }] of made) if (!works.some((it) => it.key === key)) one.back.visible = false;
    for (const { key, x: a, y: b, size, built, much, seconds, push } of works) {
      if (!MADE[key]) continue; const { one, turn } = workHere(key), dx = star.x - a, dy = star.y - b, d = Math.hypot(dx, dy) || 1; way.set((dx / d) * 0.9, (dy / d) * C * 0.9 + 0.18, -(dy / d) * S * 0.35 + 0.08).applyQuaternion(camera.quaternion);
      one.set({ x: (a - x) / far, y: (b - y) / far, size: (AROUND.includes(key) ? star.size : size) / far, facing: facing.copy(camera.quaternion).multiply(turn), sun: way.toArray(), eye: camera.position, tint: star.tint, built, seconds, much, ...(push === undefined ? {} : { push }) });
    }
  };

  let nearBy = null; const weaponsHere = () => (nearBy ??= createNear(renderer));

  // --- What goes round it
  const ring = keep(new THREE.BufferGeometry()).setFromPoints(Array.from({ length: 361 }, (_, n) => new THREE.Vector3(Math.cos((n * Math.PI) / 180), Math.sin((n * Math.PI) / 180), 0))), ball = keep(new THREE.SphereGeometry(1, 72, 48)), dotBall = keep(new THREE.SphereGeometry(1, 28, 18));
  const bands = (() => { const g = keep(new THREE.RingGeometry(1.32, 2.3, 160, 1)), p = g.attributes.position, far = new Float32Array(p.count); for (let n = 0; n < p.count; n += 1) far[n] = Math.hypot(p.getX(n), p.getY(n)); g.setAttribute("far", new THREE.BufferAttribute(far, 1)); return g; })();
  // (Those of the giant with vast rings, world/exotic.js: from near its clouds to six times as far out as it is wide.)
  const vastBands = (() => { const g = keep(new THREE.RingGeometry(1.45, 6.2, 220, 1)), p = g.attributes.position, far = new Float32Array(p.count); for (let n = 0; n < p.count; n += 1) far[n] = Math.hypot(p.getX(n), p.getY(n)); g.setAttribute("far", new THREE.BufferAttribute(far, 1)); return g; })();
  const BALL_V = "uniform vec3 sun; varying vec3 n, own, from; void main() { own = position; from = normalize(transpose(mat3(modelViewMatrix)) * sun); n = normalize(mat3(modelViewMatrix) * position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }";
  // The rings of one: `seed` makes their pattern; `hoop`: from where to where they go, in its own radii, and how thick they are.
  const BANDS = "uniform float seed; uniform vec3 hoop; float h1(float x) { return fract(sin(x * 91.7 + seed) * 4375.5); } float w1(float x) { float i = floor(x), f = fract(x); return mix(h1(i), h1(i + 1.), f * f * (3. - 2. * f)); } float band(float r) { if (r < hoop.x || r > hoop.y) return 0.; float a = .25 + .75 * w1(r * 34.) * w1(r * 9. + 3.) + .15 * w1(r * 110.); a *= smoothstep(hoop.x, hoop.x + .16, r) * (1. - smoothstep(hoop.y - .1, hoop.y - .02, r)); float gap = mix(hoop.x, hoop.y, .55 + .25 * h1(7.)); a *= 1. - .92 * smoothstep(.032, .012, abs(r - gap)); if (hoop.y > 3.) { a *= .30 + 1.15 * smoothstep(.22, .62, w1(r * 3.1 + 5.)); for (int n = 0; n < 6; n++) { float at = 1.95 + float(n) * .68 + .3 * h1(float(n) + 20.), half_ = .035 + .10 * h1(float(n) + 40.); a *= 1. - .97 * smoothstep(half_ + .02, half_, abs(r - at)); } a *= .55 + .8 * w1(r * 61.); } return clamp(a * hoop.z, 0., .92); }";
  const BALL_F = `uniform sampler2D skin; uniform vec3 sun, rim, plain, tone; uniform float windy, seconds, worn, much, gas, ringed, wide; varying vec3 n, own, from; ${NOISE} ${BANDS} ${WINDS}
    float grain(vec3 p, float by) { float top = 1.9375, k = clamp(ceil(log2(wide * 1.3 / by)), 1., 5.); return (cloudy(p, int(k)) - .5) * (2. - exp2(1. - k)) / top; }
    void main() { float la = asin(clamp(own.z, -1., 1.)), lo = atan(own.y, own.x); vec2 uv = vec2(lo / 6.2831853 + .5, .5 - la / 3.14159265), dx = dFdx(uv), dy = dFdy(uv); dx.x -= floor(dx.x + .5); dy.x -= floor(dy.x + .5);
      // (Close to a giant its belts are torn finer than its skin shows: that is bent by the same winds, and streaked, as finely as there are dots to show it, wide of them to half the ball. Not on its night side, where nobody could see it.)
      float streak = 0.; if (windy < .5 && gas > .01 && dot(n, sun) > -.13) { vec3 q = vec3(own.xy * 3., own.z * 11.); float a = cloudy(q + 3., 4) - .5, b = grain(q * vec3(1.6, 1.6, 2.1) + a * 3. + 20., 23.); uv += vec2(b * .035, a * .012 + b * .010) * gas; streak = grain(vec3(own.xy * 6. + b * 2.5, own.z * 58. + a * 9.), 58.) * gas; }
      vec3 c = mix(plain, windy > .5 ? winds(skin, la, lo, dx, dy, own, seconds) : textureGrad(skin, uv, dx, dy).rgb, worn) * tone * (1. + streak * .62);
      float face = max(0., n.z), lit = dot(n, sun), day = smoothstep(-.12, .3, lit) * max(.02, lit * .85 + .15); vec3 light = c * (day * 1.18 + .012) * (.62 + .38 * pow(face, .5)); float air = pow(1. - face, 2.6) * smoothstep(-.25, .5, lit);
      if (ringed > .5 && own.z * from.z < 0.) { float t = -own.z / from.z; light *= 1. - .82 * band(length(own.xy + from.xy * t)); }
      light += rim * air * .75;
      #ifdef LIGHTNING
      if (windy > .5) light += sparks(own, seconds, 1.4 / wide / max(face, .2)) * (.45 + .55 * face) * smoothstep(.06, .42, face) * worn;
      #endif
      gl_FragColor = vec4(light * much, much); }`;
  const blank = keep(new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1)); blank.needsUpdate = true;
  const ballLook = (uniforms, more = {}) => new THREE.ShaderMaterial({ transparent: true, premultipliedAlpha: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms, vertexShader: BALL_V, fragmentShader: BALL_F, ...more });
  let round = [];
  // Settles once all that a first picture is drawn with is ready on the graphics card. Till then a picture would make the whole game wait for it. (What is only at some stars isn't waited for.)
  const seldom = new Set([holes.group, oddSuns.group, exotics.group]), prepare = () => { const list = [...gas.meshes, ...sky_.meshes]; for (const one of scene.children) if (!seldom.has(one)) one.traverse((it) => { if (it.material) list.push(it); }); list.push(fire.sheet); return madeReady(renderer, list, scene, camera); };
  const clear = () => { for (const { group, line, gone } of round) { scene.remove(group); if (line) { scene.remove(line); line.material.dispose(); } gone(); } round = []; };
  // `worlds`: [{ size, out (how far from the star), plain, rim, tone, rings, moon }]
  const build = (worlds) => {
    clear();
    round = worlds.map((one) => {
      const blows = windNumbers(), m = ballLook({ skin: { value: blank }, sun: { value: new THREE.Vector3(0, 0, 1) }, rim: { value: new THREE.Color(...(one.rim || [0, 0, 0])) }, plain: { value: new THREE.Color(...one.plain) }, tone: { value: new THREE.Color(...(one.tone || [1, 1, 1])) }, ...blows.uniforms, seconds: { value: 0 }, worn: { value: 0 }, much: { value: 1 }, gas: { value: 0 }, wide: { value: 1 }, ringed: { value: one.rings ? 1 : 0 }, seed: { value: one.ringSeed || 0 }, hoop: { value: new THREE.Vector3(...(one.hoop || [1.34, 2.3, 1])) } });
      const group = new THREE.Group(), mesh = new THREE.Mesh(ball, m); mesh.renderOrder = 5; mesh.frustumCulled = false; group.add(mesh); const lightning = withLightning(mesh, (more) => ballLook(m.uniforms, more)); let hoop = null;
      if (one.rings) { hoop = new THREE.Mesh(one.vast ? vastBands : bands, new THREE.ShaderMaterial({ transparent: true, premultipliedAlpha: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { tint: { value: new THREE.Color(...one.rings) }, much: { value: 1 }, sun: m.uniforms.sun, seed: m.uniforms.seed, hoop: m.uniforms.hoop }, vertexShader: "uniform vec3 sun; attribute float far; varying float r; varying vec2 q; varying vec3 from; void main() { r = far; q = position.xy; from = normalize(transpose(mat3(modelViewMatrix)) * sun); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }", fragmentShader: `uniform vec3 tint; uniform float much; varying float r; varying vec2 q; varying vec3 from; ${BANDS} void main() { float a = band(r) * much; if (a < .003) discard; float along = dot(vec3(q, 0.), from), off = length(vec3(q, 0.) - from * along), lit = along < 0. ? smoothstep(.94, 1.04, off) : 1.; vec3 own = hoop.y > 3. ? mix(tint * (.72 + .5 * w1(r * 7.)), mix(vec3(.66, .70, .72), vec3(.66, .42, .28), smoothstep(.55, .8, w1(r * 2.3 + 11.))), smoothstep(2.2, 4.6, r)) : tint; gl_FragColor = vec4(own * a * (.75 + .25 * w1(r * 60.)) * mix(.05, 1., lit), a); }` })); hoop.renderOrder = 6; hoop.frustumCulled = false; group.add(hoop); }
      const lean = one.lean || 0; const lies = new THREE.Quaternion().setFromEuler(new THREE.Euler(lean, lean * 0.4, 0)); scene.add(group); let line = null;
      if (one.out && !one.field && !one.ship) { line = new THREE.LineLoop(ring, new THREE.ShaderMaterial({ ...GLOW, depthTest: false, uniforms: { much: { value: 0.2 }, tint: { value: new THREE.Color(0.62, 0.68, 0.76) } }, vertexShader: "void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }", fragmentShader: "uniform float much; uniform vec3 tint; void main() { gl_FragColor = vec4(tint * much, 1.); }" })); line.renderOrder = 3; line.frustumCulled = false; scene.add(line); }
      let texture = null; return { one, group, lies, mesh, hoop, m, line, wear: (skin) => { texture?.gone(); texture = cloudTexture(skin, 8); m.uniforms.skin.value = texture.map; m.uniforms.worn.value = 1; blows.wear(skin); }, gone: () => { texture?.gone(); blows.gone(); lightning.gone(); m.dispose(); hoop?.material.dispose(); } };
    });
    return round;
  };

  // (The Ring lies flatter than the worlds go round, so that he sees far into it.)
  const worldsAt = (spot, far_) => round.flatMap(({ one }, n) => (one.field && lastPlaces[n] ? [{ ...spot(lastPlaces[n]), size: one.size / far_, much: lastPlaces[n].field }] : [])); let lastPlaces = [];
  // Where the other of a pair is from the first, and where the light of both comes from, taken together.
  const mateAt = ({ size, pair }, round_, seconds) => { const from = Math.max(size + pair.size + 0.0016, round_ ? round_.size * 2.3 : 0), a = seconds * 0.05 + pair.turn; return { x: from * Math.cos(a), y: from * Math.sin(a) }; };
  // (No two stars have the same spots.)
  const ownOf = ({ x, y }) => Math.abs(x * 7.13 + y * 3.71) % 17;
  const lightOf = (star, round_) => (seconds) => { if (!star?.pair) return { x: 0, y: 0 }; const its = mateAt(star, round_, seconds); return { x: its.x / 2, y: its.y / 2 }; };
  const point = new THREE.Vector3(), LEANS = new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.42, 0.16, 0)), leans = new THREE.Euler(), lying = new THREE.Quaternion();
  // (`about`: how far round the black hole he is at he has gone, { turn, tilt }, and `much` of the sky's own turning with it: twice its width for once round.)
  const STILL = { turn: 0, tilt: 0, much: 0 };
  // `view`: { x, y, far }. `stars`: rows for `dots`. `star`: the one he is at, { x, y, tint, much }. `places`: where each of its worlds is, { x, y, much, sun, spin }.
  const draw = ({ view, stars, star, places, lines, sky, hoop: round_ = null, works = [], seconds = 0, home, homeMuch = 0, gap = 16, loose = 0, ball: near = null, few = 1, weapons = null, about = STILL }) => {
    stand(); faced.setFromAxisAngle(ACROSS, SLANT - STEEPEST); leans.setFromQuaternion(lying.copy(faced).multiply(LEANS)); lastPlaces = places; const { x, y, far } = view, l = ln(far), spot = (at) => ({ x: (at.x - x) / far, y: (at.y - y) / far }); back.uniforms.much.value = sky * (1 + about.much); const go = back.uniforms.go.value.set((-about.turn / Math.PI) * about.much, about.tilt * 0.28 * about.much); if (!baked) { gas.bake(); baked = true; }
    // (A star with another beside it is two dots; a black hole is none.)
    const seen = []; for (const row of stars) { if (row.one.hole) continue; seen.push(row); if (row.one.pair) { const k = ((row.size * 0.2) / row.at.k); seen.push({ ...row, rx: row.rx + k, ry: row.ry - k * 0.5, size: row.size * 0.62, tint: LIGHT[row.one.pair] }); } } dots.show(seen);
    holes.draw(stars.filter(({ one }) => one.hole).map((row) => ({ one: row.one, x: row.rx, y: row.ry, at: row.at, size: row.size, much: row.seen * holeSeen(row.size), ...(row.one.key === home?.key ? { turn: about.turn, tilt: about.tilt } : null) })).filter(({ much }) => much > 0), width, height, seconds, ratio);
    clouds.show(cloudsAround(view)); if (homeSky.key !== home.key) homeSky = { key: home.key, much: 0 }; homeSky.much = Math.min(1, homeSky.much + gap / 900); sky_.draw(home, homeMuch * homeSky.much, width * ratio, height * ratio, go);
    const at_ = spot(home); comets.draw({ star: at_, far, much: loose, lines, w: width, h: height, seconds, light: lightOf(star, round_) }); rocks.draw({ star: at_, far, much: loose, fields: worldsAt(spot, far), ball: near && { ...near, ...spot(near), size: near.size / far }, seconds, tall: height / 2 / HALF_LENS, ratio, few });
    for (const { m, wide } of grains) { const much = clamp((wide * 5.6 - far) / (wide * 2.4), 0, 1), cx = x / wide, cy = y / wide, a = Math.floor(cx), b = Math.floor(cy); m.uniforms.much.value = much; m.uniforms.k.value = wide / far; m.uniforms.off.value.set(a - cx, b - cy); m.uniforms.mid.value.set(((a % 512) + 512) % 512, ((b % 512) + 512) % 512); }
    const odd = Boolean(ODD_SUNS[star?.look]); fire.mesh.visible = Boolean(star) && !odd && star.much > 0.003;
    oddSuns.draw(odd ? { look: star.look, x: (star.x - x) / far, y: (star.y - y) / far, px: Math.max(1.2, (star.size / far / HALF_LENS) * height / 2), w: width, h: height, much: star.much, seconds } : null);
    if (fire.mesh.visible) { fire.mesh.position.set((star.x - x) / far, (star.y - y) / far, 0); fire.size(Math.max(2.1, ((star.size || STAR) / far / HALF_LENS) * height / 2), width, height); fire.m.uniforms.tint.value.setRGB(...star.tint); fire.m.uniforms.much.value = star.much; fire.wear(star.look, ownOf(star)); fire.m.uniforms.seconds.value = seconds; }
    // (The other of a pair goes round it: before it for half of the way, and behind it for the other half.)
    const { pair } = star; mate.mesh.visible = Boolean(pair) && fire.mesh.visible; if (mate.mesh.visible) { const its = mateAt(star, round_, seconds); mate.mesh.position.set((star.x + its.x - x) / far, (star.y + its.y - y) / far, 0); mate.mesh.renderOrder = its.y > 0 ? 3.99 : 4.01; mate.size(Math.max(1.6, (pair.size / far / HALF_LENS) * height / 2), width, height); mate.m.uniforms.tint.value.setRGB(...pair.tint); mate.m.uniforms.much.value = star.much; mate.m.uniforms.solid.value = 1; mate.wear(pair.look, ownOf(star) + 5.3); mate.m.uniforms.seconds.value = seconds; }
    fire.m.uniforms.solid.value = 1; if (round_) ringHere(round_.fine).set({ x: (star.x - x) / far, y: (star.y - y) / far, size: round_.size / far, lean: leans, eye: camera.position, tint: star.tint, built: round_.built, seconds: round_.seconds, much: round_.much }); else if (greatRing) greatRing.back.visible = greatRing.front.visible = false;
    drawWorks(works, star, view);
    round.forEach(({ one, group, lies, mesh, hoop, m, line }, n) => {
      const at = places[n]; group.visible = at.much > 0.003; if (line) { line.visible = lines > 0.003; if (line.visible) { line.position.set((star.x - x) / far, (star.y - y) / far, 0); line.scale.setScalar(one.out / far); line.material.uniforms.much.value = lines * (at.near ? 0.62 : 0.26); } }
      if (!group.visible) return; group.position.set((at.x - x) / far, (at.y - y) / far, 0); group.quaternion.copy(faced).multiply(lies); group.scale.setScalar(Math.max(one.size / far, (1.5 / height) * 2 * HALF_LENS)); mesh.rotation.z = at.spin; mesh.visible = !at.hidden; mesh.geometry = (one.size / far / HALF_LENS) * height / 2 * ratio < 11 ? dotBall : ball; m.uniforms.much.value = at.much; m.uniforms.wide.value = (one.size / far / HALF_LENS) * height / 2 * ratio; m.uniforms.gas.value = one.solid ? 0 : smooth(26, 110, (one.size / far / HALF_LENS) * height / 2); m.uniforms.seconds.value = seconds; m.uniforms.sun.value.set(...at.sun); if (hoop) hoop.material.uniforms.much.value = at.much * (at.rings ?? 1);
    });
    // (What stands round the exotic ones. A tail is blown straight away from the light.)
    exotics.draw(round.flatMap(({ one }, n) => {
      const kind = one.twin ? "twin" : one.of ? "" : one.type?.exotic || "", at = places[n]; if (!kind || !(at.much > 0.003)) return []; const size = one.size / far, tall = (size / HALF_LENS) * height / 2, much = at.much * smooth(3, 14, tall), here = spot(at), away = at.sun.map((n) => -n);
      if (kind === "tail") return [{ kind, ...here, size, along: away, seconds, much }]; if (["broken", "aurora", "living"].includes(kind)) return [{ kind, ...here, size, along: at.sun.slice(0, 2), seconds, much: at.much * (at.near ? 1 - smooth(13, 30, tall) : 1) }]; if (kind !== "twin") return [];
      // (The one farther away from him is drawn smaller, and closer to the middle: the air they share goes by where he sees it.)
      const main = places[round.findIndex((it) => it.one === one.of)], from = spot(main), big = one.of.size / far, nearer = (1 + from.y * S) / (1 + here.y * S), apart = [here.x * nearer - from.x, (here.y * nearer - from.y) * C, (from.y - here.y) * S]; return [{ kind, ...from, size: big, along: apart, apart: Math.hypot(...apart) / big, other: (one.size / one.of.size) * nearer, seconds, much }];
    }));
    renderer.render(scene, camera);
    // (The Sunderers, and a world that comes apart: weapons/drawNear.js.)
    if (weapons?.rows.length || weapons?.breaking || nearBy) { const small = (one) => ({ ...one, ...spot(one), size: one.size / far }); weaponsHere().draw(camera, { breaking: weapons?.breaking ? small(weapons.breaking) : null, rows: (weapons?.rows || []).map((one) => ({ ...small(one), least: (one.least / height) * 2 * HALF_LENS })), tint: star.tint }); }
  };
  return {
    build, prepare, draw, clear, point, comets, eye: camera, weapons: weaponsHere,
    // What else is round the star he is at: { key, x, y }, its worlds and the day.
    around: (star, worlds, date) => { comets.build(star, date); rocks.build(worlds); },
    resize: (w, h, r) => { width = w; height = h; ratio = r; renderer.setPixelRatio(r); renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); for (const m of [back, dots.m, ...grains.map((one) => one.m)]) m.uniforms.ratio.value = r; },
    destroy: () => { clear(); comets.clear(); greatRing?.dispose(); nearBy?.dispose(); for (const { one } of made.values()) one.dispose(); for (const one of own) one.dispose(); renderer.dispose(); renderer.forceContextLoss(); },
  };
};
