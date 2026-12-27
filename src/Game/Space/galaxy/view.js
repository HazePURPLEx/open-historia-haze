/*! Open Historia — the galaxy, drawn, dragged and zoomed © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The galaxy lies flat and is looked down on from a slant, as on the plan's own picture (docs/integration/space-age/galaxy-and-near-stars.webp).
// Its light (the haze of the arms, the dust in them, the glow of the middle) is worked out once on the graphics card and kept as one picture; over it lie
// the stars as points, and further in finer ones come up, thick where the picture is bright, so there is always something nearer to see.
// His regions lie over it in gold, brighter as they fill, with the lights of their worlds coming on one by one (`show`).
// Drawn again only while something moves: left alone it costs nothing. Any galaxy of runtime/space/age/galaxies.js is drawn so, by its own arms and light (`of`).
import * as THREE from "three";
import { MILKY } from "../../../runtime/space/age/galaxies.js";
import { KPC, REGION_CORNERS } from "../../../runtime/space/age/galaxyShape.js";

const SLANT = 44 * Math.PI / 180, LENS = 32, NEAREST = 2600, STARS = 130000, LIGHTS = 70, GRAIN = 900, DEEP = 0x05070a, GOLD = 0xd6a54b;
const RAD = Math.PI / 180, clamp = (v, a, b) => Math.min(b, Math.max(a, v));

// The light of it, in kiloparsecs from the middle. (Colours on a map of the sky, worked out for each point of it: no surface of the game's is shaded so.)
const num = (value) => Number(value).toFixed(4);
const lightOf = ({ arms: ARMS, light: { half, fade, disc, mid, warm, blue = 1, ring = null } }) => `
precision highp float; varying vec2 spot;
uniform vec4 bend[${ARMS.length}]; uniform vec4 reach[${ARMS.length}]; uniform vec3 look[${ARMS.length}];
float dice(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float wave(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(dice(i), dice(i + vec2(1, 0)), f.x), mix(dice(i + vec2(0, 1)), dice(i + vec2(1, 1)), f.x), f.y); }
float cloud(vec2 p) { float v = 0., a = .5; for (int i = 0; i < 6; i++) { v += a * wave(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 7.3; a *= .5; } return v; }
float wound(float from, float to, float t) { return exp(-(to - from) * t); }
void main() {
  vec2 p = spot * ${num(half)}; float r0 = length(p);
  vec2 q = p + (vec2(cloud(p * .55 + 3.), cloud(p * .55 + 19.)) - .5) * (.35 + .11 * r0); float r = length(q), round = atan(-q.x, -q.y);
  float light = 0., dust = 0., fresh = 0.;
  for (int a = 0; a < ${ARMS.length}; a++) for (int k = -1; k <= 1; k++) {
    float b = round + float(k) * 6.2831853; if (b < reach[a].z || b > reach[a].w) continue;
    float near = clamp(b, reach[a].x, reach[a].y), at = bend[a].y * wound(bend[a].x, near, near <= bend[a].x ? bend[a].z : bend[a].w) * wound(near, b, look[a].x), wide = look[a].z * (.55 + at / 13.);
    float ends = smoothstep(reach[a].z, reach[a].z + .8, b) * smoothstep(reach[a].w, reach[a].w - .9, b) * (.55 + .9 * cloud(vec2(b * 2.6 + float(a) * 9., at * .6))), off = (r - at) / wide, in_ = (r - at + wide * .95) / (wide * .5);
    light += look[a].y * ends * exp(-.5 * off * off); fresh += look[a].y * ends * exp(-2.2 * off * off); dust += look[a].y * ends * exp(-.5 * in_ * in_) * smoothstep(.34, .62, cloud(p * .9 + float(a) * 5.));
  }
  float fade = smoothstep(${num(fade[0])}, ${num(fade[1])}, r0), thick = cloud(p * 1.5), fine = cloud(p * 4.5 + 11.), knots = smoothstep(.64, .8, cloud(p * 2.7 + 40.));
  vec2 bar = mat2(.8660, -.5, .5, .8660) * p; float mid = exp(-pow(bar.x * bar.x / ${num(mid[0])} + bar.y * bar.y / ${num(mid[1])}, .62) * 1.5), heart = exp(-r0 * 1.7);
  float disc = exp(-r0 / ${num(disc)}) * fade;
  vec3 c = vec3(1., .80, .55) * (mid * .72 + heart * .75) * ${num(warm)} + vec3(.80, .74, .70) * disc * (.32 + .3 * thick) + vec3(.40, .60, 1.) * ${num(blue)} * light * fade * (.05 + .85 * thick * thick * (.45 + fine) + .10 * fine);
  c += vec3(.95, .34, .36) * knots * fresh * fade * .55 * smoothstep(2.6, 4.5, r0);
${ring ? `  float fire = exp(-pow((r - ${num(ring[0])}) / ${num(ring[1])}, 2.)); c += vec3(1., .50, .30) * fire * ${num(ring[2])} * (.04 + thick * thick * (.35 + fine)) + vec3(1., .30, .34) * fire * knots * .5;
` : ""}  float web = smoothstep(.50, .60, cloud(p * 1.9 + 70. + fine * .8)) * light; float lane = clamp(web * .38 + dust * 1.05 * smoothstep(.30, .62, thick * .65 + fine * .5) + .30 * smoothstep(.55, .75, fine) * smoothstep(9., 3., r0), 0., 1.) * smoothstep(1.2, 3., r0) * fade;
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

export const createGalaxyView = (canvas, { of = MILKY, onLook = () => {}, onHover = () => {}, onPick = () => {}, onPace = () => {}, onSun = () => {}, still = () => false } = {}) => {
  const { arms: ARMS, edge: EDGE, home: SUN, regions: REGIONS, regionAt, starsOf } = of, HALF = of.light.half * KPC, REGION_COUNT = REGIONS.length, FIRST = REGIONS[0].n;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.setClearColor(DEEP, 1); renderer.outputColorSpace = THREE.LinearSRGBColorSpace;   // (its colours are written as they are to be seen)
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(LENS, 1, 100, 1e6), own = [], keep = (one) => { own.push(one); return one; };
  let width = 1, height = 1, ratio = 1, frame = 0, gone = false, lost = false, last = 0, moved = 0, chosen = null, hovered = null, pad = { left: 0, right: 0 };
  // `now`: the spot in the middle and how far off it is looked at from; `aim`: where that is going.
  const whole = () => { const tall = 2 * Math.tan(LENS / 2 * RAD), side = tall * Math.max(.2, (width - pad.left - pad.right) / height); return clamp(Math.max(2 * EDGE * 1.1 / side, 2 * EDGE * .86 / tall), 60000, 420000); };
  const now = { x: 0, y: -2500, far: 200000 }, aim = { ...now }, slide = { x: 0, y: 0 };

  // --- What there is to see ----------------------------------------------------------------------------------------------------------
  const size = renderer.capabilities.maxTextureSize >= 4096 ? 3072 : 2048;
  const picture = keep(new THREE.WebGLRenderTarget(size, size, { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, anisotropy: Math.min(8, renderer.capabilities.getMaxAnisotropy()) }));
  const sheet = keep(new THREE.PlaneGeometry(2, 2));
  const bake = () => {
    const from = (d) => d * RAD, tan = (d) => Math.tan(d * RAD);
    const paint = new THREE.ShaderMaterial({ vertexShader: "varying vec2 spot; void main() { spot = uv * 2. - 1.; gl_Position = vec4(position.xy, 0., 1.); }", fragmentShader: lightOf(of), depthTest: false, depthWrite: false, blending: THREE.NoBlending, uniforms: {
      bend: { value: ARMS.map((a) => new THREE.Vector4(from(a.at), a.r, tan(a.before), tan(a.after))) }, reach: { value: ARMS.map((a) => new THREE.Vector4(from(a.seen[0]), from(a.seen[1]), from(a.from), from(a.to))) }, look: { value: ARMS.map((a) => new THREE.Vector3(tan(a.on), a.bright, a.wide)) } } });
    const mesh = new THREE.Mesh(sheet, paint), stage = new THREE.Scene(); mesh.frustumCulled = false; stage.add(mesh); renderer.setRenderTarget(picture); renderer.render(stage, camera); renderer.setRenderTarget(null); paint.dispose();
  };
  const add = (geometry, material, order, more = {}) => { const mesh = Object.assign(new THREE.Mesh(keep(geometry), keep(material)), { renderOrder: order, frustumCulled: false }, more); scene.add(mesh); return mesh; };
  const glow = { depthTest: false, depthWrite: false, transparent: true, blending: THREE.AdditiveBlending };
  const haze = add(sheet, new THREE.ShaderMaterial({ ...glow, vertexShader: FLAT, uniforms: { picture: { value: picture.texture }, much: { value: 1 }, near: { value: 0 } }, fragmentShader: HAZE }), 1); haze.scale.set(HALF, HALF, 1);

  // Every star keeps to one spot of the map, however near he looks from: all of them lie on the ground the regions are drawn on, or they would slide
  // over it as he comes closer. The thickness of the middle is where each would be seen against that ground, from the slant he always looks at.
  const laid = (at) => { for (let i = 0; i < at.length; i += 3) { at[i + 1] += at[i + 2] * Math.tan(SLANT); at[i + 2] = 0; } return at; };
  // The faintest, round the galaxy and past its edge.
  const sky = (() => {
    const SKY = 3600, { tint, big } = starsOf(SKY, 99), flat = new Float32Array(SKY * 3); for (let i = 0; i < SKY; i += 1) { const v = Math.sin(i * 91.7) * 43758.5, w = Math.sin(i * 17.3 + 4) * 24634.6; flat[i * 3] = ((v - Math.floor(v)) * 2 - 1) * EDGE * 3.2; flat[i * 3 + 1] = ((w - Math.floor(w)) * 2 - .8) * EDGE * 2.4; }
    const g = keep(new THREE.BufferGeometry()); g.setAttribute("position", new THREE.BufferAttribute(flat, 3)); g.setAttribute("tint0", new THREE.BufferAttribute(tint, 3, true)); g.setAttribute("big", new THREE.BufferAttribute(big, 1));
    const m = keep(new THREE.ShaderMaterial({ ...glow, uniforms: { ratio: { value: 1 } }, vertexShader: "attribute vec3 tint0; attribute float big; uniform float ratio; varying vec3 tint; varying float seen; void main() { tint = tint0; seen = .30; gl_PointSize = (.9 + big * .5) * ratio; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }", fragmentShader: DOT }));
    const points = Object.assign(new THREE.Points(g, m), { renderOrder: 0, frustumCulled: false }); scene.add(points); return m;
  })();
  const stars = (() => {
    const { at, tint, big } = starsOf(STARS), g = keep(new THREE.BufferGeometry()); g.setAttribute("position", new THREE.BufferAttribute(laid(at), 3)); g.setAttribute("tint0", new THREE.BufferAttribute(tint, 3, true)); g.setAttribute("big", new THREE.BufferAttribute(big, 1));
    // (Nearer, each is a little larger; no star is ever more than a few points across.)
    const m = keep(new THREE.ShaderMaterial({ ...glow, uniforms: { ratio: { value: 1 }, near: { value: 0 } }, vertexShader: "attribute vec3 tint0; attribute float big; uniform float ratio, near; varying vec3 tint; varying float seen; void main() { tint = tint0; seen = .36 + .6 * near; gl_PointSize = (1.0 + big * (.55 + 1.5 * near)) * ratio; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }", fragmentShader: DOT }));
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

  // Its regions, as thin lines; the one under the pointer and the one he has pressed.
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
  // from a little to 1; one number to a region, told to every corner of it.
  const gold = (() => {
    const c = six(1), at = [], mid = [], lights = [], when = [], mix = (n) => { const x = Math.sin(n) * 43758.5453; return x - Math.floor(x); };
    for (const { n: own, x, y } of REGIONS) {
      for (let n = 0; n < 6; n += 1) { const b = c[(n + 1) % 6]; at.push(x, y, 0, x + c[n][0], y + c[n][1], 0, x + b[0], y + b[1], 0); mid.push(0, 1, 1); }
      for (let n = 0; n < LIGHTS; n += 1) { const s = own * 97.3 + n * 7.7, k = Math.floor(mix(s) * 6), a = c[k], b = c[(k + 1) % 6]; let u = mix(s + 1.3), v = mix(s + 2.9); if (u + v > 1) { u = 1 - u; v = 1 - v; } lights.push(x + (a[0] * u + b[0] * v) * .95, y + (a[1] * u + b[1] * v) * .95, 0); when.push((n + .5) / LIGHTS); }
    }
    const put = (values, wide) => new THREE.BufferAttribute(new Float32Array(values), wide), ground = keep(new THREE.BufferGeometry()), points = keep(new THREE.BufferGeometry());
    ground.setAttribute("position", put(at, 3)); ground.setAttribute("mid", put(mid, 1)); ground.setAttribute("full", put(new Array(REGION_COUNT * 18).fill(0), 1));
    points.setAttribute("position", put(lights, 3)); points.setAttribute("when", put(when, 1)); points.setAttribute("full", put(new Array(REGION_COUNT * LIGHTS).fill(0), 1));
    const over = { depthTest: false, depthWrite: false, transparent: true }, near = { value: 0 };
    const cover = keep(new THREE.ShaderMaterial({ ...over, uniforms: { near }, vertexShader: "attribute float mid, full; varying float edge, much; void main() { edge = mid; much = full; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
      fragmentShader: "uniform float near; varying float edge, much; void main() { if (much <= 0.) discard; float px = fwidth(edge), rim = 1. - smoothstep(.8, 1.7, (1. - edge) / px); float a = mix((.13 + .37 * much) * (1. - .72 * near), .5 + .4 * much, rim); gl_FragColor = vec4(mix(vec3(.66, .47, .18), vec3(.93, .74, .38), max(much * .7, rim * .6)), a); }" }));
    const dots = keep(new THREE.ShaderMaterial({ ...glow, uniforms: { ratio: { value: 1 }, near }, fragmentShader: DOT, vertexShader: "attribute float when, full; uniform float ratio, near; varying vec3 tint; varying float seen; void main() { tint = vec3(1., .84, .52); seen = full > 0. && when <= full ? .5 + .5 * near : 0.; gl_PointSize = (1.5 + 2.6 * near) * ratio; gl_Position = seen > 0. ? projectionMatrix * modelViewMatrix * vec4(position, 1.) : vec4(2., 2., 2., 1.); }" }));
    const mesh = Object.assign(new THREE.Mesh(ground, cover), { renderOrder: 2.5, frustumCulled: false, visible: false }), sparks = Object.assign(new THREE.Points(points, dots), { renderOrder: 2.6, frustumCulled: false, visible: false }); scene.add(mesh, sparks);
    return { dots, near, set: (rows) => { const all = ground.attributes.full, each = points.attributes.full; all.array.fill(0); each.array.fill(0); for (const { n, share } of rows) { const much = Math.max(.02, share); const at = n - FIRST; all.array.fill(much, at * 18, (at + 1) * 18); each.array.fill(much, at * LIGHTS, (at + 1) * LIGHTS); } all.needsUpdate = true; each.needsUpdate = true; mesh.visible = rows.length > 0; sparks.visible = rows.length > 0; } };
  })();

  // --- Looking -------------------------------------------------------------------------------------------------------------------------
  const ray = new THREE.Raycaster(), ground = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0), hit = new THREE.Vector3(), point = new THREE.Vector2(), to = new THREE.Vector3();
  const stand = (at) => { camera.position.set(at.x, at.y - Math.sin(SLANT) * at.far, Math.cos(SLANT) * at.far); camera.up.set(0, 1, 0); camera.lookAt(at.x, at.y, 0); camera.near = at.far * .05; camera.far = at.far * 6 + 2 * EDGE; camera.setViewOffset(width, height, (pad.right - pad.left) / 2, 0, width, height); camera.updateMatrixWorld(); };
  // Where on the galaxy a point of the window is, looked at from `at`.
  const under_ = (px, py, at = now) => { stand(at); point.set(px / width * 2 - 1, 1 - py / height * 2); ray.setFromCamera(point, camera); const found = ray.ray.intersectPlane(ground, hit); const spot = found ? { x: hit.x, y: hit.y } : null; if (at !== now) stand(now); return spot; };
  const kept = (at) => { at.far = clamp(at.far, NEAREST, whole()); const out = Math.hypot(at.x, at.y), most = EDGE * clamp(1.05 - .75 * at.far / whole(), .12, 1); if (out > most) { at.x *= most / out; at.y *= most / out; } return at; };
  const screenOf = (x, y, z = 0) => { to.set(x, y, z).project(camera); return { x: (to.x + 1) / 2 * width, y: (1 - to.y) / 2 * height, on: to.z < 1 }; };

  const draw = (time = performance.now()) => {
    frame = 0; if (gone || lost) return;
    const gap = last ? Math.min(80, time - last) : 16; if (last) onPace(time - last); last = time;
    if (slide.x || slide.y) { aim.x += slide.x * gap; aim.y += slide.y * gap; const slow = Math.exp(-gap / 160); slide.x *= slow; slide.y *= slow; if (Math.hypot(slide.x, slide.y) < aim.far * 1e-6) { slide.x = 0; slide.y = 0; } }
    // (A picture that came late moves it no further than any other, or it would jump. And the middle goes as the distance does, so that the star under his
    // pointer stays under it all the way.)
    kept(aim); const step = still() ? 1 : 1 - Math.exp(-Math.min(gap, 34) / 85), far = now.far * (aim.far / now.far) ** step, part = Math.abs(aim.far - now.far) > now.far * 1e-4 ? (far - now.far) / (aim.far - now.far) : step;
    now.x += (aim.x - now.x) * part; now.y += (aim.y - now.y) * part; now.far = far;
    const going = Math.hypot(aim.x - now.x, aim.y - now.y) > now.far * 2e-4 || Math.abs(Math.log(aim.far / now.far)) > 5e-4 || slide.x || slide.y; if (!going) Object.assign(now, aim);
    stand(now); const near = clamp(Math.log(whole() / now.far) / Math.log(whole() / 9000), 0, 1);
    haze.material.uniforms.much.value = 1 - .7 * near; haze.material.uniforms.near.value = near; stars.uniforms.near.value = near; gold.near.value = near; lines.opacity = .2 + .06 * near;
    for (const { m, points, wide } of grains) { const much = clamp((wide * 1.2 - now.far) / (wide * .5), 0, 1); m.uniforms.much.value = much; points.visible = much > .01; m.uniforms.here.value.set(now.x, now.y); m.uniforms.mid.value.set(Math.floor(now.x / m.uniforms.wide.value), Math.floor(now.y / m.uniforms.wide.value)); }
    renderer.render(scene, camera); onLook({ screenOf, near, x: now.x, y: now.y, far: now.far, width, height });
    if (going) ask(); else last = 0;
  };
  const ask = () => { if (!frame && !gone) frame = requestAnimationFrame(draw); };
  const mark = (mesh, region) => { mesh.visible = Boolean(region); if (region) mesh.position.set(region.x, region.y, 0); };

  // --- His hand ------------------------------------------------------------------------------------------------------------------------
  const hands = new Map(); let grab = null, pinch = 0;
  const spotOn = (event) => { const box = canvas.getBoundingClientRect(); return [event.clientX - box.left, event.clientY - box.top]; };
  // (As near as it goes and still closer, with the Sun in sight: that is where the map of the near stars begins.)
  const zoomAt = (px, py, by) => { if (by < 1 && aim.far <= NEAREST * 1.001 && Math.hypot(aim.x - SUN.x, aim.y - SUN.y) < NEAREST) { onSun(); return; } const held = under_(px, py, aim); aim.far = clamp(aim.far * by, NEAREST, whole()); const after = under_(px, py, aim); if (held && after) { aim.x += held.x - after.x; aim.y += held.y - after.y; } slide.x = 0; slide.y = 0; kept(aim); ask(); };
  const down = (event) => { if (event.button > 0) return; canvas.setPointerCapture?.(event.pointerId); const [x, y] = spotOn(event); hands.set(event.pointerId, [x, y]); moved = 0; slide.x = 0; slide.y = 0; Object.assign(aim, now); grab = { ...under_(x, y), time: event.timeStamp }; pinch = 0; };
  const move = (event) => {
    const [x, y] = spotOn(event), was = hands.get(event.pointerId);
    if (!was) { const spot = under_(x, y), region = spot && regionAt(spot.x, spot.y); if (region !== hovered) { hovered = region; mark(under, region); canvas.style.cursor = region ? "pointer" : "grab"; onHover(region); ask(); } return; }
    hands.set(event.pointerId, [x, y]); moved += Math.hypot(x - was[0], y - was[1]);
    if (hands.size === 2) { const [a, b] = [...hands.values()], wide = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) zoomAt((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, pinch / Math.max(1, wide)); pinch = wide; return; }
    if (moved < 4 || !grab || !Number.isFinite(grab.x)) return;
    const spot = under_(x, y); if (!spot) return; canvas.style.cursor = "grabbing";
    const dx = grab.x - spot.x, dy = grab.y - spot.y, gap = Math.max(4, event.timeStamp - grab.time); grab.time = event.timeStamp;
    now.x += dx; now.y += dy; kept(now); Object.assign(aim, now); slide.x = slide.x * .5 + dx / gap * .5; slide.y = slide.y * .5 + dy / gap * .5; ask();
  };
  const up = (event) => {
    if (!hands.delete(event.pointerId)) return; canvas.style.cursor = "grab"; if (hands.size) { pinch = 0; grab = null; moved = 99; return; }
    if (still() || moved < 4 || event.timeStamp - (grab?.time || 0) > 90) { slide.x = 0; slide.y = 0; } else ask();
    if (moved < 4 && event.type === "pointerup") { const [x, y] = spotOn(event), spot = under_(x, y); onPick(spot ? regionAt(spot.x, spot.y) : null); }
  };
  const away = () => { if (hovered) { hovered = null; mark(under, null); onHover(null); ask(); } };
  const wheel = (event) => { event.preventDefault(); const [x, y] = spotOn(event), by = event.deltaY * (event.deltaMode === 1 ? 33 : event.deltaMode === 2 ? 400 : 1); zoomAt(x, y, Math.exp(clamp(by, -400, 400) * .0016)); };
  const twice = (event) => { const [x, y] = spotOn(event); zoomAt(x, y, .45); };
  const fell = (event) => { event.preventDefault(); lost = true; }, back = () => { lost = false; bake(); ask(); };
  const heard = [["pointerdown", down], ["pointermove", move], ["pointerup", up], ["pointercancel", up], ["pointerleave", away], ["wheel", wheel, { passive: false }], ["dblclick", twice], ["webglcontextlost", fell], ["webglcontextrestored", back]];
  for (const [name, take, how] of heard) canvas.addEventListener(name, take, how);
  const fit = (first = false) => {
    const box = canvas.getBoundingClientRect(), was = whole(), all = aim.far >= was * .999; width = Math.max(1, box.width); height = Math.max(1, box.height); ratio = Math.min(2, globalThis.devicePixelRatio || 1);
    renderer.setPixelRatio(ratio); renderer.setSize(width, height, false); camera.aspect = width / height; camera.updateProjectionMatrix(); for (const m of [sky, stars, gold.dots, ...grains.map((one) => one.m)]) m.uniforms.ratio.value = ratio; if (first || all) { aim.far = whole(); now.far = first ? whole() : now.far; } ask();
  };
  const watch = new ResizeObserver(() => fit()); watch.observe(canvas); canvas.style.cursor = "grab"; bake(); fit(true);

  const goTo = (at) => { slide.x = 0; slide.y = 0; Object.assign(aim, at); kept(aim); if (still()) Object.assign(now, aim); ask(); };
  return {
    goTo, whole: () => goTo({ x: 0, y: -2500, far: whole() }), zoom: (by) => zoomAt((width + pad.left - pad.right) / 2, height / 2, by), nudge: (dx, dy) => goTo({ x: aim.x + dx * aim.far * .16, y: aim.y + dy * aim.far * .16, far: aim.far }),
    toSun: () => goTo({ x: SUN.x, y: SUN.y, far: 16000 }), // (`side`: so many pixels at the right are covered.)
    toRegion: (region, side = 0) => { const fits = clamp(9200 * Math.max(1, 1.62 * height / Math.max(320, width - pad.left - pad.right - side)), 9200, 10400), far = regionAt(aim.x, aim.y) === region ? Math.min(aim.far, fits) : fits, one = 2 * Math.tan(LENS / 2 * RAD) * far / height; goTo({ x: region.x + side / 2 * one, y: region.y, far }); },
    // His regions: [{ n, share }].
    show: (rows) => { gold.set(rows); ask(); }, again: ask,
    choose: (region) => { chosen = region; mark(pressed, chosen); mark(edge, chosen); ask(); },
    // (What `toSun` goes to is whatever its map is laid out round.)
    // What lies over it at the sides (the Advisor, a card): the middle of the galaxy keeps to the middle of what is left.
    room: (next) => { if (next.left === pad.left && next.right === pad.right) return; const all = aim.far >= whole() * .999; pad = next; if (all) aim.far = whole(); ask(); },
    wheel, where: () => ({ ...now }), screenOf: (x, y, z) => { stand(now); return screenOf(x, y, z); },
    dispose: () => { gone = true; if (frame) cancelAnimationFrame(frame); watch.disconnect(); for (const [name, take, how] of heard) canvas.removeEventListener(name, take, how); for (const one of own) one.dispose(); renderer.dispose(); },
  };
};
