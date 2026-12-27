/*! Open Historia — the stars, orbits and planets between a world and the galaxy © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One picture over the galaxy's: every star he can press, the finer ones round where he looks, and the star he is at with all that goes round it. All of
// it is placed from the middle of the view and measured by how far off he is, so that the graphics card only ever has numbers near 1 to deal with.
import * as THREE from "three";
import { sameDice, starsOf } from "../../../runtime/space/age/galaxyShape.js";
import { AROUND, MADE } from "../works/real/index.js";
import { createRing } from "../works/real/ring.js";
import { C, HALF_LENS, S, STAR, clamp, ln, smooth } from "./levels.js";

export const LIGHT = Object.freeze({ red: [1, 0.55, 0.36], orange: [1, 0.74, 0.46], yellow: [1, 0.93, 0.78], white: [0.82, 0.9, 1], dead: [0.9, 0.94, 1] });
// (Light is added to what lies under this picture.)
const GLOW = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor };
const DOT = "varying vec3 tint; varying float seen; void main() { float d = length(gl_PointCoord - .5) * 2.; float a = (smoothstep(1., .0, d) * .35 + smoothstep(.42, .1, d)) * seen; if (a < .004) discard; gl_FragColor = vec4(tint * a, 1.); }";
// A star: a disc with its own light round it (`hot`: as bright as one looks to who sees the ground it shines on; `solid`: 1 where it hides what is behind it). `size(px, w, h)`: how large the disc is, in a picture of w by h. (The pictures of the great works have it too.)
export const fireOf = () => {
  const m = new THREE.ShaderMaterial({ ...GLOW, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor, depthTest: false, uniforms: { solid: { value: 0 }, tint: { value: new THREE.Color() }, size: { value: 1 }, wide: { value: new THREE.Vector2(1, 1) }, disc: { value: 0.1 }, much: { value: 1 }, hot: { value: 0 } }, vertexShader: "uniform vec2 wide; varying vec2 p; void main() { p = position.xy; vec4 at = projectionMatrix * modelViewMatrix * vec4(0., 0., 0., 1.); gl_Position = at + vec4(p * wide * at.w, 0., 0.); }",
    fragmentShader: `uniform vec3 tint; uniform float disc, much, hot, solid; varying vec2 p;
    float dice(vec2 q) { q = fract(q * vec2(123.34, 456.21)); q += dot(q, q + 45.32); return fract(q.x * q.y); } float wave(vec2 q) { vec2 i = floor(q), f = fract(q); f = f * f * (3. - 2. * f); return mix(mix(dice(i), dice(i + vec2(1, 0)), f.x), mix(dice(i + vec2(0, 1)), dice(i + vec2(1, 1)), f.x), f.y); }
    void main() { float d = length(p), r = d / disc, edge = fwidth(r); float ball = 1. - smoothstep(1. - edge, 1. + edge, r), z = sqrt(max(0., 1. - r * r)); vec2 q = p / disc * (1.6 - .6 * z) * 7.; float boil = mix(.84 + .3 * (wave(q) * .6 + wave(q * 2.7 + 9.) * .4), 1.05 + .12 * (wave(q * 6.) - .5), hot);
      vec3 c = mix(tint * vec3(1., .74, .5), mix(tint, vec3(1.), .62), pow(z, .55 - .3 * hot)) * boil * ball; float out_ = max(0., r - 1.); c += tint * (exp(-out_ * 1.5) * .55 + .16 / (1. + out_ * out_ * .55)) * (1. - ball) * smoothstep(1., .35, d); c += (dice(gl_FragCoord.xy * .013) - .5) / 255. * step(.004, c.r); gl_FragColor = vec4(c * much, ball * solid * much); }` });
  m.extensions = { derivatives: true }; const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m); mesh.frustumCulled = false;
  return { m, mesh, size: (px, w, h) => { const glow = px * 9; m.uniforms.wide.value.set((glow / w) * 2, (glow / h) * 2); m.uniforms.disc.value = px / glow; }, dispose: () => { m.dispose(); mesh.geometry.dispose(); } };
};
const MOST = 1500, WIDES = [48, 192, 768], FEW = 420, GRID = 7;

export const createStars = (canvas) => {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, premultipliedAlpha: true, powerPreference: "high-performance" }); renderer.setClearColor(0, 0); renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(32, 1, 0.02, 60), own = [], keep = (one) => { own.push(one); return one; }; camera.position.set(0, -S, C); camera.up.set(0, 1, 0); camera.lookAt(0, 0, 0);
  let width = 1, height = 1, ratio = 1;
  const add = (one, order) => { one.renderOrder = order; one.frustumCulled = false; scene.add(one); return one; };

  // Far behind everything once he is among the stars: the same from wherever he looks, so it never moves.
  const back = (() => {
    const many = 1500, dice = sameDice(41), { tint, big } = starsOf(many, 99), flat = new Float32Array(many * 3); for (let i = 0; i < many * 3; i += 1) flat[i] = i % 3 === 2 ? 0 : dice() * 2 - 1;
    const g = keep(new THREE.BufferGeometry()); g.setAttribute("position", new THREE.BufferAttribute(flat, 3)); g.setAttribute("tint0", new THREE.BufferAttribute(tint, 3, true)); g.setAttribute("big", new THREE.BufferAttribute(big, 1));
    const m = keep(new THREE.ShaderMaterial({ ...GLOW, depthTest: false, uniforms: { ratio: { value: 1 }, much: { value: 0 } }, fragmentShader: DOT, vertexShader: "attribute vec3 tint0; attribute float big; uniform float ratio, much; varying vec3 tint; varying float seen; void main() { tint = tint0; seen = much * (.25 + .4 * big); gl_PointSize = (1.6 + big * 1.5) * ratio; gl_Position = vec4(position.xy, .999, 1.); }" })); add(new THREE.Points(g, m), 0); return m;
  })();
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
  const fire = fireOf(); own.push(fire); add(fire.mesh, 4);
  let greatRing = null; const ringHere = (fine) => { if (!greatRing) { greatRing = createRing(renderer, { fine }); greatRing.order(3.5, 4.5); scene.add(greatRing.back, greatRing.front); } return greatRing; };

  // The other great works (works/real/), each made the first time he is at the star it stands at. `TURNED`: how each is turned to him there, from facing him squarely.
  const made = new Map(), workHere = (key) => { if (!made.has(key)) { const one = MADE[key](renderer), n = made.size; one.order(4.1 + n * 0.03); scene.add(one.back); made.set(key, { one, turn: new THREE.Quaternion().setFromEuler(new THREE.Euler(...(TURNED[key] || [0, 0, 0]))) }); } return made.get(key); };
  const TURNED = { lighthouse: [0.42, 0, -0.1], voice: [0.45, 0, 0.12], yard: [0.42, -0.5, 0.08], house: [0.5, 0, -0.12] }, facing = new THREE.Quaternion(), way = new THREE.Vector3();
  const drawWorks = (works, star, { x, y, far }) => {
    for (const [key, { one }] of made) if (!works.some((it) => it.key === key)) one.back.visible = false;
    for (const { key, x: a, y: b, size, built, much, seconds } of works) {
      if (!MADE[key]) continue; const { one, turn } = workHere(key), dx = star.x - a, dy = star.y - b, d = Math.hypot(dx, dy) || 1; way.set((dx / d) * 0.9, (dy / d) * C * 0.9 + 0.18, -(dy / d) * S * 0.35 + 0.08).applyQuaternion(camera.quaternion);
      one.set({ x: (a - x) / far, y: (b - y) / far, size: (AROUND.includes(key) ? star.size : size) / far, facing: facing.copy(camera.quaternion).multiply(turn), sun: way.toArray(), eye: camera.position, tint: star.tint, built, seconds, much });
    }
  };

  // --- What goes round it
  const ring = keep(new THREE.BufferGeometry()).setFromPoints(Array.from({ length: 361 }, (_, n) => new THREE.Vector3(Math.cos((n * Math.PI) / 180), Math.sin((n * Math.PI) / 180), 0))), ball = keep(new THREE.SphereGeometry(1, 72, 48));
  const bands = (() => { const g = keep(new THREE.RingGeometry(1.32, 2.3, 160, 1)), p = g.attributes.position, far = new Float32Array(p.count); for (let n = 0; n < p.count; n += 1) far[n] = Math.hypot(p.getX(n), p.getY(n)); g.setAttribute("far", new THREE.BufferAttribute(far, 1)); return g; })();
  const BALL_V = "varying vec3 n; varying vec3 own; void main() { own = position; n = normalize(mat3(modelViewMatrix) * position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }";
  const BALL_F = `uniform sampler2D skin; uniform vec3 sun, rim, plain, tone; uniform float worn, much, gas; varying vec3 n; varying vec3 own;
    void main() { float la = asin(clamp(own.z, -1., 1.)), lo = atan(own.y, own.x); vec2 uv = vec2(lo / 6.2831853 + .5, .5 - la / 3.14159265); vec3 c = mix(plain, texture2D(skin, uv).rgb, worn) * tone;
      float face = max(0., n.z), lit = dot(n, sun), day = smoothstep(-.12, .3, lit) * max(.02, lit * .85 + .15); vec3 light = c * (day * 1.18 + .012) * (.62 + .38 * pow(face, .5)); float air = pow(1. - face, 2.6) * smoothstep(-.25, .5, lit);
      light += rim * air * .75; gl_FragColor = vec4(light * much, much); }`;
  const blank = keep(new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1)); blank.needsUpdate = true;
  let round = [];
  const clear = () => { for (const { group, line, gone } of round) { scene.remove(group); if (line) { scene.remove(line); line.material.dispose(); } gone(); } round = []; };
  const skinTexture = ({ w, h, data }) => { const four = new Uint8Array(w * h * 4); for (let n = 0; n < w * h; n += 1) { four[n * 4] = data[n * 3]; four[n * 4 + 1] = data[n * 3 + 1]; four[n * 4 + 2] = data[n * 3 + 2]; four[n * 4 + 3] = 255; } const t = new THREE.DataTexture(four, w, h); t.wrapS = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t; };
  // `worlds`: [{ size, out (how far from the star), plain, rim, tone, rings, moon }]
  const build = (worlds) => {
    clear();
    round = worlds.map((one) => {
      const m = new THREE.ShaderMaterial({ transparent: true, premultipliedAlpha: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { skin: { value: blank }, sun: { value: new THREE.Vector3(0, 0, 1) }, rim: { value: new THREE.Color(...(one.rim || [0, 0, 0])) }, plain: { value: new THREE.Color(...one.plain) }, tone: { value: new THREE.Color(...(one.tone || [1, 1, 1])) }, worn: { value: 0 }, much: { value: 1 }, gas: { value: 0 } }, vertexShader: BALL_V, fragmentShader: BALL_F });
      const group = new THREE.Group(), mesh = new THREE.Mesh(ball, m); mesh.renderOrder = 5; mesh.frustumCulled = false; group.add(mesh); let hoop = null;
      if (one.rings) { hoop = new THREE.Mesh(bands, new THREE.ShaderMaterial({ transparent: true, premultipliedAlpha: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { tint: { value: new THREE.Color(...one.rings) }, much: { value: 1 } }, vertexShader: "attribute float far; varying float r; void main() { r = far; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }", fragmentShader: "uniform vec3 tint; uniform float much; varying float r; float h(float x) { return fract(sin(x * 91.7) * 4375.5); } float w(float x) { float i = floor(x), f = fract(x); return mix(h(i), h(i + 1.), f * f * (3. - 2. * f)); } void main() { float a = .25 + .75 * w(r * 34.) * w(r * 9. + 3.) + .15 * w(r * 110.); a *= smoothstep(1.32, 1.5, r) * (1. - smoothstep(2.18, 2.28, r)) * (1. - .92 * smoothstep(.03, .012, abs(r - 1.98))); a = clamp(a, 0., .92) * much; gl_FragColor = vec4(tint * a * (.75 + .25 * w(r * 60.)), a); }" })); hoop.renderOrder = 6; hoop.frustumCulled = false; group.add(hoop); }
      const lean = one.lean || 0; group.rotation.set(lean, lean * 0.4, 0); scene.add(group); let line = null;
      if (one.out) { line = new THREE.LineLoop(ring, new THREE.ShaderMaterial({ ...GLOW, depthTest: false, uniforms: { much: { value: 0.2 }, tint: { value: new THREE.Color(0.62, 0.68, 0.76) } }, vertexShader: "void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }", fragmentShader: "uniform float much; uniform vec3 tint; void main() { gl_FragColor = vec4(tint * much, 1.); }" })); line.renderOrder = 3; line.frustumCulled = false; scene.add(line); }
      let texture = null; return { one, group, mesh, hoop, m, line, wear: (skin) => { texture?.dispose(); texture = skinTexture(skin); m.uniforms.skin.value = texture; m.uniforms.worn.value = 1; }, gone: () => { texture?.dispose(); m.dispose(); hoop?.material.dispose(); } };
    });
    return round;
  };

  // (The Ring lies flatter than the worlds go round, so that he sees far into it.)
  const point = new THREE.Vector3(), LEANS = new THREE.Euler(-0.42, 0.16, 0);
  // `view`: { x, y, far }. `stars`: rows for `dots`. `star`: the one he is at, { x, y, tint, much }. `places`: where each of its worlds is, { x, y, much, sun, spin }.
  const draw = ({ view, stars, star, places, lines, sky, hoop: round_ = null, works = [] }) => {
    const { x, y, far } = view, l = ln(far); back.uniforms.much.value = sky; dots.show(stars);
    for (const { m, wide } of grains) { const much = clamp((wide * 5.6 - far) / (wide * 2.4), 0, 1), cx = x / wide, cy = y / wide, a = Math.floor(cx), b = Math.floor(cy); m.uniforms.much.value = much; m.uniforms.k.value = wide / far; m.uniforms.off.value.set(a - cx, b - cy); m.uniforms.mid.value.set(((a % 512) + 512) % 512, ((b % 512) + 512) % 512); }
    fire.mesh.visible = Boolean(star) && star.much > 0.003;
    if (fire.mesh.visible) { fire.mesh.position.set((star.x - x) / far, (star.y - y) / far, 0); fire.size(Math.max(2.1, ((star.size || STAR) / far / HALF_LENS) * height / 2), width, height); fire.m.uniforms.tint.value.setRGB(...star.tint); fire.m.uniforms.much.value = star.much; }
    fire.m.uniforms.solid.value = round_ ? 1 : 0; if (round_) ringHere(round_.fine).set({ x: (star.x - x) / far, y: (star.y - y) / far, size: round_.size / far, lean: LEANS, eye: camera.position, tint: star.tint, built: round_.built, seconds: round_.seconds, much: round_.much }); else if (greatRing) greatRing.back.visible = greatRing.front.visible = false;
    drawWorks(works, star, view);
    round.forEach(({ one, group, mesh, hoop, m, line }, n) => {
      const at = places[n]; group.visible = at.much > 0.003; if (line) { line.visible = lines > 0.003; if (line.visible) { line.position.set((star.x - x) / far, (star.y - y) / far, 0); line.scale.setScalar(one.out / far); line.material.uniforms.much.value = lines * (at.near ? 0.62 : 0.26); } }
      if (!group.visible) return; group.position.set((at.x - x) / far, (at.y - y) / far, 0); group.scale.setScalar(Math.max(one.size / far, (1.5 / height) * 2 * HALF_LENS)); mesh.rotation.z = at.spin; mesh.visible = !at.hidden; m.uniforms.much.value = at.much; m.uniforms.sun.value.set(...at.sun); if (hoop) hoop.material.uniforms.much.value = at.much * (at.rings ?? 1);
    });
    renderer.render(scene, camera);
  };
  return {
    build, draw, clear, point,
    resize: (w, h, r) => { width = w; height = h; ratio = r; renderer.setPixelRatio(r); renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); for (const m of [back, dots.m, ...grains.map((one) => one.m)]) m.uniforms.ratio.value = r; },
    destroy: () => { clear(); greatRing?.dispose(); for (const { one } of made.values()) one.dispose(); for (const one of own) one.dispose(); renderer.dispose(); renderer.forceContextLoss(); },
  };
};
