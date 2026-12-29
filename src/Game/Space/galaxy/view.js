/*! Open Historia — the galaxy, drawn from wherever the zoom looks at it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The galaxy lies flat and is looked down on from a slant, as on the plan's own picture (docs/integration/space-age/galaxy-and-near-stars.webp).
// Its light (the haze of the arms, the dust in them, the glow of the middle) is worked out once on the graphics card and kept as one picture; over it lie
// the stars as points, and further in finer ones come up, thick where the picture is bright, so there is always something nearer to see.
// His regions lie over it in gold, brighter as they fill, with the lights of their worlds coming on one by one (`show`).
// Whoever moves the map (zoom/zoomView.js) says from where it is seen (`hold`), once a picture: nothing here moves by itself or hears his hand.
import * as THREE from "three";
import { ARMS, EDGE, KPC, REGION_COUNT, REGION_CORNERS, REGIONS, starsOf } from "../../../runtime/space/age/galaxyShape.js";

import { FAR_CLOUDS, cloudPicture, createClouds } from "../zoom/clouds.js";
import { madeReady } from "../zoom/madeReady.js";

const CLOSE = 700, HALF = 17 * KPC, SLANT = 44 * Math.PI / 180, LENS = 32, STARS = 130000, LIGHTS = 70, GRAIN = 900, DEEP = 0x05070a, GOLD = 0xd6a54b;
const RAD = Math.PI / 180, clamp = (v, a, b) => Math.min(b, Math.max(a, v));

// The light of it, in kiloparsecs from the middle. (Colours on a map of the sky, worked out for each point of it: no surface of the game's is shaded so.)
const LIGHT = `
precision highp float; varying vec2 spot;
uniform vec4 bend[${ARMS.length}]; uniform vec4 reach[${ARMS.length}]; uniform vec3 look[${ARMS.length}];
float dice(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float wave(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(dice(i), dice(i + vec2(1, 0)), f.x), mix(dice(i + vec2(0, 1)), dice(i + vec2(1, 1)), f.x), f.y); }
float cloud(vec2 p) { float v = 0., a = .5; for (int i = 0; i < 6; i++) { v += a * wave(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 7.3; a *= .5; } return v; }
float wound(float from, float to, float t) { return exp(-(to - from) * t); }
void main() {
  vec2 p = spot * 17.; float r0 = length(p);
  vec2 q = p + (vec2(cloud(p * .55 + 3.), cloud(p * .55 + 19.)) - .5) * (.35 + .11 * r0); float r = length(q), round = atan(-q.x, -q.y);
  float light = 0., dust = 0., fresh = 0.;
  for (int a = 0; a < ${ARMS.length}; a++) for (int k = -1; k <= 1; k++) {
    float b = round + float(k) * 6.2831853; if (b < reach[a].z || b > reach[a].w) continue;
    float near = clamp(b, reach[a].x, reach[a].y), at = bend[a].y * wound(bend[a].x, near, near <= bend[a].x ? bend[a].z : bend[a].w) * wound(near, b, look[a].x), wide = look[a].z * (.55 + at / 13.);
    float ends = smoothstep(reach[a].z, reach[a].z + .8, b) * smoothstep(reach[a].w, reach[a].w - .9, b) * (.55 + .9 * cloud(vec2(b * 2.6 + float(a) * 9., at * .6))), off = (r - at) / wide, in_ = (r - at + wide * .95) / (wide * .5);
    light += look[a].y * ends * exp(-.5 * off * off); fresh += look[a].y * ends * exp(-2.2 * off * off); dust += look[a].y * ends * exp(-.5 * in_ * in_) * smoothstep(.34, .62, cloud(p * .9 + float(a) * 5.));
  }
  float fade = smoothstep(16.3, 10.5, r0), thick = cloud(p * 1.5), fine = cloud(p * 4.5 + 11.), knots = smoothstep(.64, .8, cloud(p * 2.7 + 40.));
  vec2 bar = mat2(.8660, -.5, .5, .8660) * p; float mid = exp(-pow(bar.x * bar.x / 1.15 + bar.y * bar.y / 7.5, .62) * 1.5), heart = exp(-r0 * 1.7);
  float disc = exp(-r0 / 4.1) * fade;
  vec3 c = vec3(1., .80, .55) * (mid * .72 + heart * .75) + vec3(.80, .74, .70) * disc * (.32 + .3 * thick) + vec3(.40, .60, 1.) * light * fade * (.05 + .85 * thick * thick * (.45 + fine) + .10 * fine);
  c += vec3(.95, .34, .36) * knots * fresh * fade * .55 * smoothstep(2.6, 4.5, r0);
  float web = smoothstep(.50, .60, cloud(p * 1.9 + 70. + fine * .8)) * light; float lane = clamp(web * .38 + dust * 1.05 * smoothstep(.30, .62, thick * .65 + fine * .5) + .30 * smoothstep(.55, .75, fine) * smoothstep(9., 3., r0), 0., 1.) * smoothstep(1.2, 3., r0) * fade;
  c *= 1. - lane * vec3(.62, .74, .84); c = 1. - exp(-c * 1.35);
  float stars = clamp(mid + heart + disc * .7 + light * fade * .75, 0., 1.) * (1. - lane * .7);
  gl_FragColor = vec4(sqrt(c), stars);
}`;
// Up close the picture has nothing finer left, so the clouds in it get some of their own.
const HAZE = `uniform sampler2D picture; uniform float much, near; varying vec2 spot;
float dice(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float wave(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(dice(i), dice(i + vec2(1, 0)), f.x), mix(dice(i + vec2(0, 1)), dice(i + vec2(1, 1)), f.x), f.y); }
void main() {
  vec3 c = texture2D(picture, spot * .5 + .5).rgb; float grey = dot(c, vec3(.3, .5, .2)); c = max(mix(vec3(grey), c, 1.2), 0.);
  if (near > .3) { vec2 p = spot * 90.; float n = wave(p) * .5 + wave(p * 2.3 + 5.) * .3 + wave(p * 5.1 + 9.) * .2; c *= mix(1., .35 + 1.3 * n, (near - .3) * 1.1); }
  gl_FragColor = vec4(pow(c, vec3(2.3 - 1.15 * much)) * (.45 + .55 * much), 1.);
}`;
const FLAT = "varying vec2 spot; void main() { spot = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }";
const DOT = "varying vec3 tint; varying float seen; void main() { float d = length(gl_PointCoord - .5) * 2.; float a = smoothstep(1., .15, d); if (a * seen < .004) discard; gl_FragColor = vec4(tint * a * seen, 1.); }";

export const createGalaxyView = (canvas) => {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.setClearColor(DEEP, 1); renderer.outputColorSpace = THREE.LinearSRGBColorSpace;   // (its colours are written as they are to be seen)
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(LENS, 1, 100, 1e6), own = [], keep = (one) => { own.push(one); return one; };
  let width = 1, height = 1, ratio = 1, frame = 0, gone = false, lost = false, begun = false, prepared = false;
  // `now`: the spot in the middle and how far off it is looked at from. `whole`: from where all of it is seen.
  const whole = () => { const tall = 2 * Math.tan(LENS / 2 * RAD), side = tall * Math.max(.2, width / height); return clamp(Math.max(2 * EDGE * 1.1 / side, 2 * EDGE * .86 / tall), 60000, 420000); };
  const now = { x: 0, y: -2500, far: 200000 };

  // --- What there is to see ----------------------------------------------------------------------------------------------------------
  const size = renderer.capabilities.maxTextureSize >= 4096 ? 3072 : 2048;
  const picture = keep(new THREE.WebGLRenderTarget(size, size, { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, anisotropy: Math.min(8, renderer.capabilities.getMaxAnisotropy()) }));
  const sheet = keep(new THREE.PlaneGeometry(2, 2));
  const light = (() => {
    const from = (d) => d * RAD, tan = (d) => Math.tan(d * RAD);
    const paint = new THREE.ShaderMaterial({ vertexShader: "varying vec2 spot; void main() { spot = uv * 2. - 1.; gl_Position = vec4(position.xy, 0., 1.); }", fragmentShader: LIGHT, depthTest: false, depthWrite: false, blending: THREE.NoBlending, uniforms: {
      bend: { value: ARMS.map((a) => new THREE.Vector4(from(a.at), a.r, tan(a.before), tan(a.after))) }, reach: { value: ARMS.map((a) => new THREE.Vector4(from(a.seen[0]), from(a.seen[1]), from(a.from), from(a.to))) }, look: { value: ARMS.map((a) => new THREE.Vector3(tan(a.on), a.bright, a.wide)) } } });
    const mesh = new THREE.Mesh(sheet, keep(paint)), stage = new THREE.Scene(); mesh.frustumCulled = false; stage.add(mesh); return { mesh, stage };
  })();
  const bake = () => { renderer.setRenderTarget(picture); renderer.render(light.stage, camera); renderer.setRenderTarget(null); gas.bake(); };
  const add = (geometry, material, order, more = {}) => { const mesh = Object.assign(new THREE.Mesh(keep(geometry), keep(material)), { renderOrder: order, frustumCulled: false }, more); scene.add(mesh); return mesh; };
  const glow = { depthTest: false, depthWrite: false, transparent: true, blending: THREE.AdditiveBlending };
  const haze = add(sheet, new THREE.ShaderMaterial({ ...glow, vertexShader: FLAT, uniforms: { picture: { value: picture.texture }, much: { value: 1 }, near: { value: 0 } }, fragmentShader: HAZE }), 1); haze.scale.set(HALF, HALF, 1);

  // The coloured clouds along the arms (zoom/clouds.js).
  const gas = keep(cloudPicture(renderer)), clouds = keep(createClouds(gas.texture, FAR_CLOUDS.length, 0.8)); clouds.show(FAR_CLOUDS); clouds.mesh.renderOrder = 1.5; scene.add(clouds.mesh);

  // Every star keeps to one spot of the map, however near he looks from: all of them lie on the ground the regions are drawn on, or they would slide
  // over it as he comes closer. The thickness of the middle is where each would be seen against that ground, from the slant he always looks at.
  const laid = (at) => { for (let i = 0; i < at.length; i += 3) { at[i + 1] += at[i + 2] * Math.tan(SLANT); at[i + 2] = 0; } return at; };
  // The faintest, round the galaxy and past its edge.
  const sky = (() => {
    const SKY = 3600, { tint, big } = starsOf(SKY, 99), flat = new Float32Array(SKY * 3); for (let i = 0; i < SKY; i += 1) { const v = Math.sin(i * 91.7) * 43758.5, w = Math.sin(i * 17.3 + 4) * 24634.6; flat[i * 3] = ((v - Math.floor(v)) * 2 - 1) * EDGE * 3.2; flat[i * 3 + 1] = ((w - Math.floor(w)) * 2 - .8) * EDGE * 2.4; }
    const g = keep(new THREE.BufferGeometry()); g.setAttribute("position", new THREE.BufferAttribute(flat, 3)); g.setAttribute("tint0", new THREE.BufferAttribute(tint, 3, true)); g.setAttribute("big", new THREE.BufferAttribute(big, 1));
    const m = keep(new THREE.ShaderMaterial({ ...glow, uniforms: { ratio: { value: 1 }, much: { value: 1 } }, vertexShader: "attribute vec3 tint0; attribute float big; uniform float ratio, much; varying vec3 tint; varying float seen; void main() { tint = tint0; seen = .30 * much; gl_PointSize = (.9 + big * .5) * ratio; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }", fragmentShader: DOT }));
    const points = Object.assign(new THREE.Points(g, m), { renderOrder: 0, frustumCulled: false }); scene.add(points); return m;
  })();
  const stars = (() => {
    const { at, tint, big } = starsOf(STARS), g = keep(new THREE.BufferGeometry()); g.setAttribute("position", new THREE.BufferAttribute(laid(at), 3)); g.setAttribute("tint0", new THREE.BufferAttribute(tint, 3, true)); g.setAttribute("big", new THREE.BufferAttribute(big, 1));
    // (Nearer, each is a little larger; no star is ever more than a few points across.)
    const m = keep(new THREE.ShaderMaterial({ ...glow, uniforms: { ratio: { value: 1 }, near: { value: 0 }, much: { value: 1 } }, vertexShader: "attribute vec3 tint0; attribute float big; uniform float ratio, near, much; varying vec3 tint; varying float seen; void main() { tint = tint0; seen = (.36 + .6 * near) * much; gl_PointSize = (1.0 + big * (.55 + 1.5 * near)) * ratio; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }", fragmentShader: DOT }));
    scene.add(Object.assign(new THREE.Points(g, m), { renderOrder: 2, frustumCulled: false })); return m;
  })();
  // The finer ones: one square of them laid again and again round where he looks, turned another way each time, and only where the picture has stars.
  const GRID = 7, grains = [24000, 6000].map((wide, level) => {
    const { tint, big } = starsOf(GRAIN, 31 + level), at = new Float32Array(GRAIN * 3), g = keep(new THREE.InstancedBufferGeometry()), cells = [], mix = (n) => { const x = Math.sin(n) * 43758.5453; return x - Math.floor(x); };
    for (let i = 0; i < GRAIN; i += 1) at.set([mix(i * 12.99 + level), mix(i * 78.23 + level * 3), mix(i * 37.7 + 1)], i * 3);
    for (let a = 0; a < GRID; a += 1) for (let b = 0; b < GRID; b += 1) cells.push(a - 3, b - 3);
    g.setAttribute("position", new THREE.BufferAttribute(at, 3)); g.setAttribute("tint0", new THREE.BufferAttribute(tint, 3, true)); g.setAttribute("big", new THREE.BufferAttribute(big, 1)); g.setAttribute("cell", new THREE.InstancedBufferAttribute(new Float32Array(cells), 2)); g.instanceCount = GRID * GRID;
    const m = keep(new THREE.ShaderMaterial({ ...glow, uniforms: { ratio: { value: 1 }, much: { value: 0 }, wide: { value: wide / GRID * 1.6 }, mid: { value: new THREE.Vector2() }, here: { value: new THREE.Vector2() }, picture: { value: picture.texture } }, fragmentShader: DOT, vertexShader: `
      attribute vec3 tint0; attribute float big; attribute vec2 cell; uniform float ratio, much, wide; uniform vec2 mid, here; uniform sampler2D picture; varying vec3 tint; varying float seen;
      float dice(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      void main() {
        vec2 at = cell + mid, p = position.xy; float turn = dice(at); if (turn > .5) p = p.yx; if (fract(turn * 7.) > .5) p.x = 1. - p.x; if (fract(turn * 23.) > .5) p.y = 1. - p.y;
        vec2 spot = (at + p) * wide; float thick = texture2D(picture, spot / ${(2 * HALF).toFixed(1)} + .5).a;
        tint = tint0; seen = much * (1. - smoothstep(2.2, 3., distance(spot, here) / wide)) * step(dice(p + at * .37), thick * 1.15 + .02); seen *= .35 + .5 * big; gl_PointSize = (1. + big * 1.35) * ratio; gl_Position = seen > 0. ? projectionMatrix * modelViewMatrix * vec4(spot, 0., 1.) : vec4(2., 2., 2., 1.);
      }` }));
    const points = Object.assign(new THREE.Points(g, m), { renderOrder: 2, frustumCulled: false }); scene.add(points); return { m, points, wide };
  });

  // The 480, as thin lines; the one under the pointer and the one he has pressed.
  const lines = (() => {
    const seen = new Set(), at = []; for (const { x, y } of REGIONS) REGION_CORNERS.forEach((a, n) => { const b = REGION_CORNERS[(n + 1) % 6], ends = [[x + a.x, y + a.y], [x + b.x, y + b.y]], key = ends.map(([u, v]) => `${Math.round(u)}:${Math.round(v)}`).sort().join("|"); if (seen.has(key)) return; seen.add(key); at.push(ends[0][0], ends[0][1], 0, ends[1][0], ends[1][1], 0); });
    const g = keep(new THREE.BufferGeometry()); g.setAttribute("position", new THREE.Float32BufferAttribute(at, 3)); const m = keep(new THREE.LineBasicMaterial({ color: 0xaeb9c6, transparent: true, opacity: .13, depthTest: false, depthWrite: false })); scene.add(Object.assign(new THREE.LineSegments(g, m), { renderOrder: 3, frustumCulled: false })); return m;
  })();
  const six = (k) => REGION_CORNERS.map(({ x, y }) => [x * k, y * k]);
  const face = (() => { const c = six(1), at = []; for (let n = 0; n < 6; n += 1) at.push(0, 0, 0, ...c[n], 0, ...c[(n + 1) % 6], 0); return new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(at, 3)); })();
  // (The same with how near each point is to its rim, so that a line along it is as thin from everywhere.)
  const sides = (() => { const one = face.clone(); one.setAttribute("mid", new THREE.Float32BufferAttribute(Array.from({ length: 18 }, (_, n) => (n % 3 ? 1 : 0)), 1)); return one; })();
  const plain = (color, opacity) => new THREE.MeshBasicMaterial({ color, opacity, transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide });
  const under = add(face, plain(0xffffff, .07), 4, { visible: false }), pressed = add(face, plain(GOLD, .16), 4, { visible: false }), edge = add(sides, new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, transparent: true, vertexShader: "attribute float mid; varying float edge; void main() { edge = mid; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }", fragmentShader: "varying float edge; void main() { float a = 1. - smoothstep(2., 3.2, (1. - edge) / fwidth(edge)); if (a <= 0.) discard; gl_FragColor = vec4(1., .84, .5, a); }" }), 5, { visible: false });

  // What is his: each region's own six sides, gold by how full it is, and lights in it that come on as it fills. `full`: 0 where he has nobody, else
  // from a little to 1; one number to a region, told to every corner of it. `theirs`: 1 where they have gone their own way (theirs.js): sea green, not gold.
  // `tone`: the colour of a great people he has met, where it is theirs (powers.js), and `brim` of its edge.
  const gold = (() => {
    const c = six(1), at = [], mid = [], lights = [], when = [], mix = (n) => { const x = Math.sin(n) * 43758.5453; return x - Math.floor(x); };
    for (const { n: own, x, y } of REGIONS) {
      for (let n = 0; n < 6; n += 1) { const b = c[(n + 1) % 6]; at.push(x, y, 0, x + c[n][0], y + c[n][1], 0, x + b[0], y + b[1], 0); mid.push(0, 1, 1); }
      for (let n = 0; n < LIGHTS; n += 1) { const s = own * 97.3 + n * 7.7, k = Math.floor(mix(s) * 6), a = c[k], b = c[(k + 1) % 6]; let u = mix(s + 1.3), v = mix(s + 2.9); if (u + v > 1) { u = 1 - u; v = 1 - v; } lights.push(x + (a[0] * u + b[0] * v) * .95, y + (a[1] * u + b[1] * v) * .95, 0); when.push((n + .5) / LIGHTS); }
    }
    const put = (values, wide) => new THREE.BufferAttribute(new Float32Array(values), wide), ground = keep(new THREE.BufferGeometry()), points = keep(new THREE.BufferGeometry());
    ground.setAttribute("position", put(at, 3)); ground.setAttribute("mid", put(mid, 1)); ground.setAttribute("full", put(new Array(REGION_COUNT * 18).fill(0), 1)); ground.setAttribute("theirs", put(new Array(REGION_COUNT * 18).fill(0), 1)); ground.setAttribute("tone", put(new Array(REGION_COUNT * 54).fill(0), 3)); ground.setAttribute("brim", put(new Array(REGION_COUNT * 54).fill(0), 3));
    points.setAttribute("position", put(lights, 3)); points.setAttribute("when", put(when, 1)); points.setAttribute("full", put(new Array(REGION_COUNT * LIGHTS).fill(0), 1)); points.setAttribute("theirs", put(new Array(REGION_COUNT * LIGHTS).fill(0), 1)); points.setAttribute("tone", put(new Array(REGION_COUNT * LIGHTS * 3).fill(0), 3));
    const over = { depthTest: false, depthWrite: false, transparent: true }, near = { value: 0 }, much = { value: 1 };
    const cover = keep(new THREE.ShaderMaterial({ ...over, uniforms: { near, lit: much }, vertexShader: "attribute float mid, full, theirs; attribute vec3 tone, brim; varying float edge, much, gone; varying vec3 own, side; void main() { edge = mid; much = full; gone = theirs; own = tone; side = brim; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
      fragmentShader: "uniform float near, lit; varying float edge, much, gone; varying vec3 own, side; void main() { if (much <= 0.) discard; float px = fwidth(edge), rim = (1. - smoothstep(.8, 1.7, (1. - edge) / px)) * lit; float a = mix((.13 + .37 * much) * (1. - .72 * near), .5 + .4 * much, rim); float far = step(.01, own.r + own.g + own.b); vec3 lies = mix(mix(vec3(.66, .47, .18), vec3(.93, .74, .38), max(much * .7, rim * .6)), mix(vec3(.10, .42, .42), vec3(.42, .80, .74), max(much * .7, rim * .6)), gone); gl_FragColor = vec4(mix(lies, mix(own * .75, side, rim), far), a); }" }));
    const dots = keep(new THREE.ShaderMaterial({ ...glow, uniforms: { ratio: { value: 1 }, near, lit: much }, fragmentShader: DOT, vertexShader: "attribute float when, full, theirs; attribute vec3 tone; uniform float ratio, near, lit; varying vec3 tint; varying float seen; void main() { tint = mix(mix(vec3(1., .84, .52), vec3(.60, .95, .88), theirs), tone * 1.15 + .1, step(.01, tone.r + tone.g + tone.b)); seen = full > 0. && when <= full ? (.5 + .5 * near) * lit : 0.; gl_PointSize = (1.5 + 2.6 * near) * ratio; gl_Position = seen > 0. ? projectionMatrix * modelViewMatrix * vec4(position, 1.) : vec4(2., 2., 2., 1.); }" }));
    const mesh = Object.assign(new THREE.Mesh(ground, cover), { renderOrder: 2.5, frustumCulled: false, visible: false }), sparks = Object.assign(new THREE.Points(points, dots), { renderOrder: 2.6, frustumCulled: false, visible: false }); scene.add(mesh, sparks);
    return { dots, near, much, set: (rows) => { const all = ground.attributes.full, each = points.attributes.full, face = ground.attributes.theirs, dot = points.attributes.theirs, tones = [ground.attributes.tone, points.attributes.tone, ground.attributes.brim], rgb = (text) => [1, 3, 5].map((from) => parseInt(text.slice(from, from + 2), 16) / 255); for (const one of [all, each, face, dot, ...tones]) one.array.fill(0); for (const { n, share, left, colour, edge } of rows) { const own = colour ? rgb(colour) : [0, 0, 0], side = edge ? rgb(edge) : own.map((one) => one * 1.25); for (const [wide, one, is] of [[18, tones[0], own], [LIGHTS, tones[1], own], [18, tones[2], side]]) for (let k = (n - 1) * wide; k < n * wide; k += 1) one.array.set(is, k * 3); if (left) { face.array.fill(1, (n - 1) * 18, n * 18); dot.array.fill(1, (n - 1) * LIGHTS, n * LIGHTS); } const much = Math.max(.02, share); all.array.fill(much, (n - 1) * 18, n * 18); each.array.fill(much, (n - 1) * LIGHTS, n * LIGHTS); } for (const one of [all, each, face, dot, ...tones]) one.needsUpdate = true; mesh.visible = rows.length > 0; sparks.visible = rows.length > 0; } };
  })();

  // --- Looking -------------------------------------------------------------------------------------------------------------------------
  const stand = (at) => { camera.position.set(at.x, at.y - Math.sin(SLANT) * at.far, Math.cos(SLANT) * at.far); camera.up.set(0, 1, 0); camera.lookAt(at.x, at.y, 0); camera.near = at.far * .05; camera.far = at.far * 6 + 2 * EDGE; camera.updateProjectionMatrix(); camera.updateMatrixWorld(); };
  const paint = () => {
    if (gone || lost || !prepared) return;
    // (Nearer than that only its light is left, as something far behind him: every star and line of it goes out before it, as from there on they would
    // stay where they are on the screen while all else grows. The stars he flies among are zoom/sky.js's.)
    const near = clamp(Math.log(whole() / now.far) / Math.log(whole() / 9000), 0, 1), out = clamp((now.far - CLOSE) / CLOSE, 0, 1), dots = out * out * (3 - 2 * out); stand({ ...now, far: Math.max(CLOSE, now.far) });
    haze.material.uniforms.much.value = 1 - .7 * near; haze.material.uniforms.near.value = near; stars.uniforms.near.value = near; gold.near.value = near; clouds.m.uniforms.much.value = (0.5 + 0.25 * near) * (0.25 + 0.75 * dots); sky.uniforms.much.value = dots; stars.uniforms.much.value = dots; gold.much.value = dots; lines.opacity = (.2 + .06 * near) * dots;
    for (const { m, points, wide } of grains) { const much = clamp((wide * 1.2 - now.far) / (wide * .5), 0, 1) * dots; m.uniforms.much.value = much; points.visible = much > .01; m.uniforms.here.value.set(now.x, now.y); m.uniforms.mid.value.set(Math.floor(now.x / m.uniforms.wide.value), Math.floor(now.y / m.uniforms.wide.value)); }
    renderer.render(scene, camera);
  };
  // (What changes on it while the map stands still: the picture again, once, however much has changed.)
  const ask = () => { if (!frame && !gone && begun) frame = requestAnimationFrame(() => { frame = 0; paint(); }); };
  const mark = (mesh, region) => { mesh.visible = Boolean(region); if (region) mesh.position.set(region.x, region.y, 0); };
  // (A graphics card that was taken away gives back nothing of the picture of the light: it is worked out again.)
  const fell = (event) => { event.preventDefault(); lost = true; }, back = () => { lost = false; if (prepared) bake(); ask(); };
  canvas.addEventListener("webglcontextlost", fell); canvas.addEventListener("webglcontextrestored", back);
  // (Out of sight, as it is close to a planet, it has no size of its own; it is as large as what it lies in, and how far off the whole of it is seen
  // from is asked for there too.)
  const fit = () => {
    let box = canvas.getBoundingClientRect(); if (!box.width || !box.height) box = canvas.parentElement?.getBoundingClientRect() || box; if (!box.width || !box.height) return;
    width = box.width; height = box.height; ratio = Math.min(2, globalThis.devicePixelRatio || 1);
    renderer.setPixelRatio(ratio); renderer.setSize(width, height, false); camera.aspect = width / height; for (const m of [sky, stars, gold.dots, ...grains.map((one) => one.m)]) m.uniforms.ratio.value = ratio; ask();
  };
  const watch = new ResizeObserver(fit); watch.observe(canvas); if (canvas.parentElement) watch.observe(canvas.parentElement); fit();
  // (Nothing of it is drawn till the graphics card has all it is drawn with ready, or the whole game would wait for it: zoom/madeReady.js.)
  const ready = (() => { const list = [light.mesh, ...gas.meshes]; scene.traverse((one) => { if (one.material) list.push(one); }); return madeReady(renderer, list, scene, camera).then(() => { if (gone) return; prepared = true; if (!lost) bake(); ask(); }); })();

  return {
    ready,
    // One picture from there, now: { x, y, far }, in light years. And from how far off the whole of it is seen.
    hold: (at) => { Object.assign(now, at); begun = true; paint(); }, far: () => whole(),
    // His regions: [{ n, share, left }]. The one he has open, and the one under his pointer: one of REGIONS, or null.
    show: (rows) => { gold.set(rows); ask(); }, choose: (region) => { mark(pressed, region); mark(edge, region); ask(); }, over: (region) => { mark(under, region); ask(); },
    // (Its graphics are given back at once, as the stars' and the globe's are: a browser keeps some sixteen, and takes the oldest, which is the map's
    // own, where every visit left one behind. The Atlas then stood on black: BUGS.md B-598.)
    dispose: () => { gone = true; if (frame) cancelAnimationFrame(frame); watch.disconnect(); canvas.removeEventListener("webglcontextlost", fell); canvas.removeEventListener("webglcontextrestored", back); for (const one of own) one.dispose(); renderer.dispose(); renderer.forceContextLoss(); },
  };
};
