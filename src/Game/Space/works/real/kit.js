/*! Open Historia — what the great works are made of, as they would look © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Shapes, plates and lights for the works that stand beside their star or round it (tower.js, yard.js and so on). A work is made in a frame of its own: x to the
// right, y up, z towards him, about two high, with its middle at 0. It is lit by its star alone: `sun` says where that is. Plates, seams, windows and dust are
// worked out from where a point is, so no picture is fetched. The Ring (ring.js) has more ground than this can do, and is by itself.
import * as THREE from "three";

// What all the parts of one work share: which way its star lies, that star's colour, where he looks from, how much of it stands and how clearly it is seen.
export const shared = (metres = 0) => ({ sun: { value: new THREE.Vector3(-0.8, 0.3, 0.5) }, tint: { value: new THREE.Color(1, 0.95, 0.85) }, eye: { value: new THREE.Vector3(0, 0, 9) }, much: { value: 1 }, built: { value: 1 }, seconds: { value: 0 }, ...(metres ? { decks: { value: metres } } : {}) });
export const OVER = { transparent: true, premultipliedAlpha: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor };
export const ADDED = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor };

export const NOISE = `
  float dice(vec3 p) { p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
  float wave(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
    return mix(mix(mix(dice(i), dice(i + vec3(1, 0, 0)), f.x), mix(dice(i + vec3(0, 1, 0)), dice(i + vec3(1, 1, 0)), f.x), f.y), mix(mix(dice(i + vec3(0, 0, 1)), dice(i + vec3(1, 0, 1)), f.x), mix(dice(i + vec3(0, 1, 1)), dice(i + vec3(1, 1, 1)), f.x), f.y), f.z); }
  float cloudy(vec3 p, int turns) { float sum = 0., by = .5, all = 0.; for (int n = 0; n < 9; n++) { if (n >= turns) break; sum += wave(p) * by; all += by; by *= .5; p = p * 2.03 + 17.3; } return sum / all; }`;
// The same noise, for whatever asks for it many times. `still` is always 0 (nobody sets it): without it Windows' compiler writes every turn of every loop out, each time the noise is asked for, and takes many seconds to make
// one drawing ready, while the game waits (2026-12-29). A number it can't know beforehand keeps the loops loops. A long loop beside it does well to end at `n < 27 + still` too.
export const LOOPED = `uniform highp int still; ${NOISE.replace("if (n >= turns)", "if (n >= turns + still)")}`;
export const SEEN = "vec3 seenAs(vec3 c) { return 1. - exp(-c * 1.6); }";
// Where a point is in the work's own frame (`o`), in the world from the work's middle (`p`), and which way it faces (`n`).
export const VERTEX = `varying vec3 o, p, n, m, heart; void main() { heart = modelMatrix[3].xyz; vec4 at = vec4(position, 1.); vec3 f = normal;
  #ifdef USE_INSTANCING
    at = instanceMatrix * at; vec3 big = vec3(dot(instanceMatrix[0].xyz, instanceMatrix[0].xyz), dot(instanceMatrix[1].xyz, instanceMatrix[1].xyz), dot(instanceMatrix[2].xyz, instanceMatrix[2].xyz)); f = mat3(instanceMatrix) * (f / big);
  #endif
  o = at.xyz; m = normalize(f); vec4 w = modelMatrix * at; p = w.xyz; n = normalize(mat3(modelMatrix) * f); gl_Position = projectionMatrix * viewMatrix * w; }`;

// Plated metal or stone. `plates`: how many to a length of one; `lamps`: how many of a hundred small windows are lit; `glows`: light of its own, for what is hot;
// `round`: it goes round its star, which is at the middle of its frame. `grow`: how far along the building of it a point is, 0 to 1, in terms of `o`; `bare`: nothing at all of it till it is built, not even its frame; `more`: GLSL that may change c (its colour), rough, own (its own light) f (its face) or shade (how much of its star's light comes to it).
// What is seen of a plate from close by, for what is as large as a town: decks and hatches in metres, and rows of lit windows. `metres`: how long one of its own lengths is.
const decksOf = (metres) => `{ vec2 k = q / how.z * ${metres.toFixed(1)}; float wide_ = max(fwidth(k.x), fwidth(k.y)); vec2 big = k / vec2(74., 46.), mid = k / vec2(19., 12.); float A = 1. - smoothstep(8., 40., wide_), B = 1. - smoothstep(2., 11., wide_), C = 1. - smoothstep(.7, 3.2, wide_);
  float t1 = dice(vec3(floor(big), 5.)), t2 = dice(vec3(floor(mid), 9.)), t3 = dice(vec3(floor(k / vec2(5.1, 3.7)), 2.)); c *= 1. + (t1 - .5) * .55 * A + (t2 - .5) * .5 * B + (t3 - .5) * .28 * C; rough = clamp(rough + (t2 - .5) * .3 * B, .16, 1.);
  float cut_ = max(seam(big, .035) * A, max(seam(mid, .06) * .8 * B, seam(k / vec2(5.1, 3.7), .09) * .45 * C)); c *= 1. - .72 * cut_; f = normalize(f + (vec3(t1, t2, t3) - .5) * .13 * A);
  vec2 cell_ = k / vec2(6.4, 8.2), at_ = fract(cell_) - .5, id_ = floor(cell_); float deck = step(.52, dice(vec3(floor(id_.y / 3.), floor(id_.x / 34.), 21.))) * step(.36, dice(vec3(floor(id_.x / 9.), id_.y, 4.))), lit_ = step(.38, dice(vec3(id_, 8.))) * deck, seen_ = 1. - smoothstep(2.5, 9., wide_); float pane = smoothstep(.36, .27, abs(at_.x)) * smoothstep(.2, .13, abs(at_.y));
  vec3 warm_ = mix(vec3(1., .72, .4), vec3(.72, .86, 1.), step(.8, dice(vec3(floor(id_ / vec2(9., 3.)), 1.)))); own += warm_ * lit_ * mix(.035, pane, seen_) * (.45 + .9 * dice(vec3(id_, 3.))) * 1.15; } lamps_ = 0.;`;
export const hull = (all, { paint = [0.42, 0.44, 0.47], rough = 0.5, metal = 0.6, plates = 9, seams = 0.5, lamps = 0, lamp = [1, 0.76, 0.46], glows = [0, 0, 0], grow = "o.y * .5 + .5", more = "", both = false, round = false, bare = false, uniforms = {} } = {}) => new THREE.ShaderMaterial({
  ...OVER, side: both ? THREE.DoubleSide : THREE.FrontSide, vertexShader: VERTEX,
  uniforms: { ...all, paint: { value: new THREE.Vector3(...paint) }, how: { value: new THREE.Vector4(rough, metal, plates, seams) }, lit: { value: new THREE.Vector4(...lamp, lamps / 100) }, glows: { value: new THREE.Vector3(...glows) }, ...uniforms },
  fragmentShader: `precision highp float; varying vec3 o, p, n, m, heart; uniform vec3 sun, tint, eye, paint, glows; uniform vec4 how, lit; uniform float much, built, seconds; ${NOISE} ${SEEN}
  float seam(vec2 q, float wide) { vec2 f = abs(fract(q) - .5) * 2., d = fwidth(q) * 2.; vec2 s = smoothstep(1. - wide - d, 1. - wide + d * .5, f) * min(vec2(1.), wide * 1.6 / max(d, .0001)); return max(s.x, s.y); }
  void main() { vec3 toSun = ${round ? "normalize(heart - p)" : "sun"}, a = abs(m), f = normalize(n), v = normalize(eye - p); if (!gl_FrontFacing) f = -f; vec2 q = (a.y > a.x && a.y > a.z ? o.xz : a.x > a.z ? o.zy : o.xy) * how.z;
    float whole = 1.; if ((${grow}) > built) { whole = ${bare ? "0." : "seam(q * .5, .16)"}; if (whole < .05) discard; }
    vec2 cell = floor(q * vec2(1., 1.7)), part = floor(q * vec2(3., 4.1)); float tone = dice(vec3(cell, 3.)), small = dice(vec3(part, 7.)), dust = cloudy(o * how.z * .7, 4), far = max(fwidth(q.x), fwidth(q.y)), fine = 1. - smoothstep(.25, 1.2, far);
    vec3 c = paint * (1. + ((tone - .5) * .5 + (small - .5) * .3 * fine + (dust - .5) * .7)); float rough = clamp(how.x + (tone - .5) * .22 + (dust - .5) * .3, .12, 1.), shut = max(seam(q * vec2(1., 1.7), .05), .6 * seam(q * vec2(3., 4.1), .06) * fine) * how.w; c *= 1. - .6 * shut;
    vec3 own = glows; float shade = 1., lamps_ = 1.; ${more}${all.decks ? decksOf(all.decks.value) : ""}
    vec2 w = q * vec2(9., 7.); vec2 id = floor(w), in_ = fract(w) - .5; float on = step(1. - lit.w, dice(vec3(id, 11.))) * step(.32, dice(vec3(floor(id / 5.), 5.))), dot_ = mix(smoothstep(.42, .2, max(abs(in_.x), abs(in_.y) * 1.5)), .3, smoothstep(.5, 1.6, far * 8.)); own += lamps_ * lit.rgb * on * dot_ * (.5 + dice(vec3(id, 2.))) * 1.5;
    float nl = dot(f, toSun), day = max(nl, 0.) * shade, nv = max(dot(f, v), .001); vec3 h = normalize(toSun + v); float g = rough * rough, nh = max(dot(f, h), 0.), t = nh * nh * (g * g - 1.) + 1., shine = min(g * g / (3.14159 * t * t) * .25 / max(.12, mix(nv, 1., g) * mix(day, 1., g)), 14.);
    vec3 back = mix(vec3(.04), c, how.y), lift = back + (1. - back) * pow(1. - nv, 5.); vec3 light = tint * day * (c * (1. - .6 * how.y) * 2.1 + lift * shine * 2.2);
    light += c * (vec3(.05, .06, .08) * (1. + .6 * f.y) + tint * .035 * max(0., .4 + nl)) + lift * vec3(.05, .06, .08) * pow(1. - nv, 3.);
    light += own; if (whole < 1.) light *= .7; gl_FragColor = vec4(seenAs(light) * much * whole, much * whole); }` });

// The star itself, for a work that goes round one: it isn't drawn (it is already there), but hides what is behind it. A star is one in size there.
export const HEART = () => plain(new THREE.SphereGeometry(0.985, 48, 32), new THREE.MeshBasicMaterial({ colorWrite: false, transparent: true }));
export const leant = (parts, x, y, z) => { const g = new THREE.Group(); g.add(...parts); g.rotation.set(x, y, z); return g; };

// Many of one shape. `rows`: [{ at, to } (a beam between two points), or { at, turn (Euler), size }], `thick` of a beam.
const UP = new THREE.Vector3(0, 1, 0);
export const many = (shape, material, rows) => {
  const mesh = new THREE.InstancedMesh(shape, material, rows.length), m = new THREE.Matrix4(), q = new THREE.Quaternion(), a = new THREE.Vector3(), b = new THREE.Vector3(), s = new THREE.Vector3(), way = new THREE.Vector3(), e = new THREE.Euler();
  rows.forEach((one, n) => {
    a.set(...one.at); if (one.to) { b.set(...one.to); way.copy(b).sub(a); const long = way.length(); q.setFromUnitVectors(UP, way.divideScalar(long || 1)); a.add(b).multiplyScalar(0.5); s.set(one.thick, long, one.deep || one.thick); }
    else { if (one.way) q.setFromUnitVectors(UP, way.set(...one.way).normalize()); else q.setFromEuler(e.set(...(one.turn || [0, 0, 0]))); if (one.spin) q.multiply(new THREE.Quaternion().setFromAxisAngle(UP, one.spin)); const size = one.size ?? 1; if (Array.isArray(size)) s.set(...size); else s.setScalar(size); }
    mesh.setMatrixAt(n, m.compose(a, q, s));
  }); mesh.frustumCulled = false; return mesh;
};
export const BEAM = () => new THREE.CylinderGeometry(1, 1, 1, 7, 1, true), BOX = () => new THREE.BoxGeometry(1, 1, 1);
export const plain = (shape, material) => { const mesh = new THREE.Mesh(shape, material); mesh.frustumCulled = false; return mesh; };

// Lights: each a small hot heart with its own shine round it, always turned to him. `rows`: [{ at, size, tint, when (it is there once so much of the work stands) }].
export const lights = (all, rows, { heart = 26, wide = 1, beats = 0, over = false } = {}) => {
  const g = new THREE.InstancedBufferGeometry(), flat = new THREE.PlaneGeometry(2, 2); g.index = flat.index; g.setAttribute("position", flat.attributes.position);
  const put = (name, n, of) => g.setAttribute(name, new THREE.InstancedBufferAttribute(Float32Array.from(rows.flatMap(of)), n)); put("at", 3, (one) => one.at); put("hue", 3, (one) => one.tint || [1, 0.8, 0.5]); put("size", 2, (one) => [one.size, one.when ?? 0]); g.instanceCount = rows.length;
  const m = new THREE.ShaderMaterial({ ...ADDED, depthTest: !over, uniforms: all, vertexShader: `attribute vec3 at, hue; attribute vec2 size; uniform float built, seconds; varying vec2 q; varying vec3 c; void main() { q = position.xy; c = hue * step(size.y, built) * (1. + ${beats.toFixed(2)} * sin(seconds * .9 + at.x * 9. + at.y * 5.)); vec4 w = modelViewMatrix * vec4(at, 1.); w.xy += q * size.x * length(modelMatrix[0].xyz); gl_Position = projectionMatrix * w; }`,
    fragmentShader: `uniform float much; varying vec2 q; varying vec3 c; void main() { float d = length(q); if (d > 1.) discard; float a = exp(-d * d * ${(heart * 4).toFixed(1)}) * 1.5 + (exp(-d * 5.5) * .55 + .05 / (.12 + d * 3.)) * smoothstep(1., .3, d) * ${wide.toFixed(2)}; vec3 l = mix(c, vec3(dot(c, vec3(.34))) * 1.6, exp(-d * d * 160.) * .6) * a; gl_FragColor = vec4(l * much, 0.); }` });
  return plain(g, m);
};

// A work out of its parts. `turns`: [[mesh, (seconds) => ...]] for what moves. `behind`, `before`: which of them are drawn before the star and after it, for those round one.
export const workOf = (all, parts, { front = null, moves = () => {} } = {}) => {
  const group = (list) => { const g = new THREE.Group(); for (const one of list) g.add(one); return g; }, back = group(parts), before = front ? group(front) : null, both = before ? [back, before] : [back];
  const each = (take) => { for (const one of both) one.traverse((it) => { if (it.isMesh || it.isPoints) take(it); }); };
  return {
    back, front: before,
    // (Its parts one after another as they were given, all of them between the two orders.)
    order: (first, second = first) => { [[back, first], [before, second]].forEach(([g, from]) => { let n = 0; g?.traverse((it) => { if (it.isMesh || it.isPoints) { it.renderOrder = from + (n += 0.001); } }); }); },
    // `facing`: how the one who looks is turned (a quaternion), so that its own frame is his; `sun`: the way to its star, in the world.
    set: ({ x = 0, y = 0, z = 0, size = 1, facing, sun, eye, tint = [1, 0.95, 0.85], built = 1, seconds = 0, much = 1 }) => {
      for (const one of both) { one.position.set(x, y, z); one.scale.setScalar(size); if (facing) one.quaternion.copy(facing); one.visible = much > 0.003; }
      if (sun) all.sun.value.set(...sun).normalize(); all.eye.value.set(eye.x, eye.y, eye.z); all.tint.value.setRGB(...tint.map((v) => 0.35 + 0.65 * v)); all.much.value = much; all.built.value = built; all.seconds.value = seconds; moves(seconds, built);
    },
    dispose: () => each((it) => { it.geometry.dispose(); it.material.dispose(); it.dispose?.(); }),
  };
};
