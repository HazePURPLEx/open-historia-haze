/*! Open Historia — the Liss who live in the tide city of the test page, on the scene maker's own people © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The look is that of "Design how the aliens look" (scripts/space-age/alien-looks/liss-people.js on claude/project-thread-uenqn1), which the owner likes: another colour of
// skin with markings that carry light, glowing eyes, ears drawn out to a point, bronze and a draped cloth. Everybody here is grown. Nothing in the scene maker is changed.
import * as THREE from "three";
import { skinned } from "../../../src/SceneMaker/js/people/skeleton.js";

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const NOISE = "float dice_(vec3 p) { p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); } float wave_(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(mix(dice_(i), dice_(i + vec3(1, 0, 0)), f.x), mix(dice_(i + vec3(0, 1, 0)), dice_(i + vec3(1, 1, 0)), f.x), f.y), mix(mix(dice_(i + vec3(0, 0, 1)), dice_(i + vec3(1, 0, 1)), f.x), mix(dice_(i + vec3(0, 1, 1)), dice_(i + vec3(1, 1, 1)), f.x), f.y), f.z); } float cloudy_(vec3 p) { return wave_(p) * .5 + wave_(p * 2.03 + 7.) * .27 + wave_(p * 4.1 + 3.) * .15 + wave_(p * 8.3) * .08; }";
// Tide lines: rings that spread from the temples over the face and from the shoulders down the arms, broken here and there.
const TIDE = `${NOISE} float tide(float r, float step_, float wide, vec3 p) { float k = r / step_ + (wave_(p * .7) - .5) * .8, n = floor(k), f = abs(fract(k) - .5), long_ = wave_(p * .8 + n * 9.7), w = wide * smoothstep(.34, .8, long_), px = fwidth(r / step_); return smoothstep(w + px, w - px * .5, f) * smoothstep(.0, .05, w); }`;
const colourOf = (hex) => { const c = new THREE.Color(hex); return V(c.r, c.g, c.b); };

const dye = (m, { skin, pale, lips, light, bright, ref }, whole) => {
  const before = m.onBeforeCompile, key = m.customProgramCacheKey?.() || "head";
  m.onBeforeCompile = (s, r) => {
    before(s, r); if (whole) s.vertexShader = s.vertexShader.replace("#include <skinning_vertex>", THREE.ShaderChunk.skinning_vertex.replace("transformed = ", "skinned.w = 1.; transformed = ")); Object.assign(s.uniforms, { liss: { value: colourOf(skin) }, lissPale: { value: colourOf(pale) }, lissLips: { value: colourOf(lips) }, lissLight: { value: colourOf(light) }, lissBright: { value: bright }, lissRef: { value: ref } });
    const on = whole ? `vec3 h = vec3(abs(vHead.x), vHead.yz); { float r = length((h - vec3(2.75, -.15, .1)) * vec3(1., .92, 1.)); float zone = smoothstep(3.55, 3.0, r) * smoothstep(1.5, 1.9, r) * smoothstep(-2.6, -1.6, h.y); mark = tide(r, .27, .17, h * vec3(1., 1.1, 1.)) * zone; { float a = .10 + .42 * pow(smoothstep(.75, 2.9, h.y), 1.6), w = .045 * smoothstep(.72, 1.25, h.y) * smoothstep(3.2, 1.6, h.y); mark = max(mark, smoothstep(w + .012, w - .012, abs(h.x - a)) * step(1.5, h.z) * smoothstep(.004, .012, w)); } { vec2 q = h.xy - vec2(1.62, -.52); float a = q.y + .20 * q.x * q.x - .32 * q.x, w = .035 * smoothstep(1.05, .2, abs(q.x)); mark = max(mark, smoothstep(w + .012, w - .012, abs(a)) * smoothstep(.004, .01, w) * step(1., h.z)); } mark *= 1. - vLow * .3; }
      { float e = (h.x - 1.) / .526, r = max(0., 1. - e * e), mid = .0195 * e; eye = h.z > 2.1 && abs(e) < 1. ? smoothstep(-.012, .02, mid + .182 * pow(r, .75) - h.y) * smoothstep(-.012, .02, h.y - mid + .149 * pow(r, .7)) : 0.; float d = distance(h.xy, iris.xy) / iris.z, a = atan(h.y - iris.y, h.x - iris.x); iris_ = smoothstep(1.06, .9, d); pupil = smoothstep(.36, .28, length((h.xy - iris.xy) / iris.z * vec2(1.35, .8))); iris_ *= (.62 + .5 * wave_(vec3(a * 9., d * 2.5, 1.))) * mix(1.35, .6, d); shade_ = smoothstep(.16, -.05, h.y - mid - .02); }`
      : `vec3 h = vec3(abs(vRest3.x), vRest3.yz); { float r = length(h - vec3(.15, 1.44, 0.)); mark = tide(r, .024, .17, h * vec3(11.)) * smoothstep(.06, .1, r) * smoothstep(.5, .16, r) * smoothstep(.10, .16, h.x); }`;
    s.fragmentShader = s.fragmentShader.replace("void main() {", `uniform vec3 liss, lissPale, lissLips, lissLight; uniform float lissBright, lissRef; ${TIDE}\nvoid main() { float mark = 0., eye = 0., iris_ = 0., pupil = 0., shade_ = 1.;`)
      .replace("#include <metalnessmap_fragment>", `#include <metalnessmap_fragment>\n{ ${on} vec3 c = diffuseColor.rgb; float l = dot(c, vec3(.3, .59, .11)), k = l / lissRef, red = clamp((c.r - c.g) / max(c.r, .001) * 2.2 - ${whole ? "1.05" : "9."}, 0., 1.) * smoothstep(.12, .4, k); float pearl = cloudy_(${whole ? "vHead * 1.3" : "vRest3 * 42."}); vec3 to = liss * pow(k, .85) * (.86 + .3 * pearl); to = mix(to, to * vec3(.75, .8, 1.02), ${whole ? "0." : ".0"}); to = mix(to, lissLips * pow(k, .8) * 1.35, red); to = mix(to, lissPale * (.6 + .4 * min(k, 1.3)), mark * ${whole ? ".66" : ".5"} * (1. - red)); diffuseColor.rgb = to; if (eye > 0.) diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.05, .022, .012) + .18 * l, eye); roughnessFactor = mix(roughnessFactor, roughnessFactor * .74, 1. - eye); }`)
      .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance += lissLight * mark * lissBright * " + (whole ? ".6" : ".35") + "; totalEmissiveRadiance += (vec3(.30, .10, .02) * .5 + vec3(1.5, .62, .08) * iris_ * 1.25) * eye * (1. - .92 * pupil) * mix(.45, 1., shade_);");
  };
  m.customProgramCacheKey = () => `${key}-liss-${whole}`; m.needsUpdate = true;
};
// Bronze: rings laid over the body, a few millimetres off its skin. `where`: GLSL that gives how far inside a ring a point is (above 0: on it), in the body's own places.
const BANDS = { her: "float t = dot(q - vec3(.16, 1.418, .02), vec3(.175, -.223, -.032)) / .0814; on = max(on, .075 - abs(t - .56)); vec3 e = q - vec3(.335, 1.195, -.012); float f = dot(e, vec3(.125, -.135, .235)) / .0891; on = max(on, (.27 - abs(f - .70)) * .4); if (q.x < .085) on = max(on, (.0135 - abs(q.y - 1.442 - .32 * q.z)) * 3.); if (q.z > .0) { float d = length((q.xy - vec2(0., 1.462)) * vec2(.82, 1.)); on = max(on, min(d - .078, .104 + .026 * smoothstep(.05, .0, q.x) - d) * 2.); }",
  him: "float t = dot(q - vec3(.208, 1.548, 0.), vec3(.167, -.233, -.04)) / .0838; on = max(on, .05 - abs(t - .60)); vec3 e = q - vec3(.375, 1.315, -.04); float f = dot(e, vec3(.13, -.13, .26)) / .1014; on = max(on, (.09 - abs(f - .85)) * .4); if (q.x < .095) on = max(on, (.009 - abs(q.y - 1.577 - .32 * q.z)) * 3.);" };
const bronze = (p, who) => {
  const m = new THREE.MeshStandardMaterial({ color: "#c08a4e", metalness: 1, roughness: 0.34, side: THREE.DoubleSide });
  m.onBeforeCompile = (s) => { skinned(s); s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute vec3 rest; varying vec3 vRest3;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvRest3 = rest; transformed += normal * .0055;").replace("#include <project_vertex>", "#include <project_vertex>\n{ vec4 near_ = projectionMatrix * vec4(mvPosition.xy, mvPosition.z + .02, 1.); gl_Position.z = near_.z / near_.w * gl_Position.w; }"); s.fragmentShader = s.fragmentShader.replace("void main() {", `varying vec3 vRest3; ${NOISE}\nfloat bandAt(vec3 q) { float on = -1.; if (q.y > 1.62) return on; ${BANDS[who]} return on; }\nvoid main() { vec3 q_ = vec3(abs(vRest3.x), vRest3.yz); float on_ = bandAt(q_); if (on_ < 0.) discard;`).replace("#include <normal_fragment_maps>", "{ float rim = smoothstep(.012, .0, on_), px = fwidth(on_) * 34., h = rim * 1.1 + .7 * smoothstep(.3, .7, abs(fract(on_ * 34.) - .5) * 2.) * smoothstep(.8, .2, px) + .3 * cloudy_(vRest3 * 200.); vec3 a = dFdx(-vViewPosition), b = dFdy(-vViewPosition), r1 = cross(b, normal), r2 = cross(normal, a); float det = dot(a, r1); normal = normalize(abs(det) * normal - sign(det) * (dFdx(h) * r1 + dFdy(h) * r2) * .0011); diffuseColor.rgb *= .5 + .75 * cloudy_(vRest3 * 70.); }"); };
  m.customProgramCacheKey = () => `bronze-${who}`; const one = new THREE.SkinnedMesh(p.body.geometry, m); one.bind(p.skeleton, new THREE.Matrix4()); one.frustumCulled = false; one.castShadow = false; one.receiveShadow = true; p.root.add(one);
};
// A long cloth laid over one shoulder and across to the other hip, in the same way: the whole body pushed out by its folds, and only the band of it drawn.
const drape = (p, who, tint, worn = null) => {
  // (`worn`: over what they wear, which spans the hollows; without it over the body, for the bare shoulder.)
  const g = new THREE.BufferGeometry(), of = worn ? worn.mesh.geometry : p.body.geometry; for (const [k, a] of Object.entries(of.attributes)) g.setAttribute(k, a); if (worn) { const V = worn.data.V, from = worn.data.pos, rest = new Float32Array(V.length * 3); for (let n = 0; n < V.length; n += 1) for (let c = 0; c < 3; c += 1) rest[n * 3 + c] = from[V[n] * 3 + c]; g.setAttribute("rest", new THREE.BufferAttribute(rest, 3)); g.setIndex(of.index); } else g.setIndex([...p.figure.data.bodyI]); const up = who === "him" ? 0.1335 : 0, wide = who === "him" ? 1.18 : 1;
  const m = new THREE.MeshPhysicalMaterial({ color: tint, roughness: 0.58, side: THREE.FrontSide, sheen: 0.6, sheenRoughness: 0.5, sheenColor: new THREE.Color(tint).lerp(new THREE.Color("#ffffff"), 0.5), iridescence: 0.35, iridescenceIOR: 1.4 });
  const PLACE = `vec3 q = vec3(rest.x / ${wide.toFixed(2)}, rest.y - ${up.toFixed(4)}, rest.z); vec2 a = vec2(.118, 1.47), b = vec2(-.19, .98), d = normalize(b - a); vec2 o = q.xy - a; float s = dot(o, vec2(-d.y, d.x)), t = dot(o, d); s += .02 * sin(t * 9.) * step(0., q.z);`;
  m.onBeforeCompile = (s) => { skinned(s); s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>\nattribute vec3 rest; attribute float arm; varying vec3 vRest3; varying vec4 vBand; ${NOISE} float fold(float s, float t) { return sin(s * 105. + 2.2 * sin(t * 7.) + cloudy_(vec3(s * 14., t * 5., 1.)) * 5.); }`).replace("#include <begin_vertex>", `#include <begin_vertex>\nvRest3 = rest; { ${PLACE} float w = .062 + .05 * smoothstep(.05, .5, t)${worn ? "" : " - .012 * smoothstep(.1, .16, t)"}; vBand = vec4(s, t, w, arm); transformed += normal * (${worn ? ".006" : ".013"} + .008 * smoothstep(w, 0., abs(s)) + .0045 * fold(s, t)); }`).replace("#include <project_vertex>", "#include <project_vertex>\n{ vec4 near_ = projectionMatrix * vec4(mvPosition.xy, mvPosition.z + .055, 1.); gl_Position.z = near_.z / near_.w * gl_Position.w; }");
    s.fragmentShader = s.fragmentShader.replace("void main() {", `varying vec3 vRest3; varying vec4 vBand; ${NOISE} float fold(float s, float t) { return sin(s * 105. + 2.2 * sin(t * 7.) + cloudy_(vec3(s * 14., t * 5., 1.)) * 5.); }\nvoid main() { float s_ = vBand.x, t_ = vBand.y, in_ = vBand.z - abs(s_); if (in_ < 0. || t_ < -.05 || t_ > .60 || abs(vRest3.x) > ${(0.205 * wide).toFixed(3)}) discard; float hem = smoothstep(.0085, .0065, in_)${worn ? "" : " * smoothstep(.13, .09, t_)"};`)
      .replace("#include <color_fragment>", "{ float weave_ = .82 + .36 * wave_(vRest3 * vec3(700., 260., 700.)); diffuseColor.rgb *= weave_ * (.62 + .30 * (fold(s_, t_) + 1.)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.45, .26, .10), hem); if (!gl_FrontFacing) diffuseColor.rgb *= .5; }").replace("#include <metalnessmap_fragment>", "float metalnessFactor = hem * .9;")
      .replace("#include <normal_fragment_maps>", "{ float h = fold(s_, t_) + .5 * fold(s_ * 1.7, t_ + 3.); vec3 a = dFdx(-vViewPosition), b = dFdy(-vViewPosition), r1 = cross(b, normal), r2 = cross(normal, a); float det = dot(a, r1); normal = normalize(abs(det) * normal - sign(det) * (dFdx(h) * r1 + dFdy(h) * r2) * .0042); }"); };
  m.customProgramCacheKey = () => `drape-${who}-${Boolean(worn)}`; const one = new THREE.SkinnedMesh(g, m); one.bind(p.skeleton, new THREE.Matrix4()); one.frustumCulled = false; one.receiveShadow = true; p.root.add(one);
};
// The hem, the waist and the neck of what they wear are trimmed with the same metal thread.
const trim = (w, lines) => { const m = w.mat, before = m.onBeforeCompile, key = m.customProgramCacheKey(); m.onBeforeCompile = (s, r) => { before(s, r); s.vertexShader = s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nvSpot = position;").replace("#include <common>", "#include <common>\nvarying vec3 vSpot;"); s.fragmentShader = s.fragmentShader.replace("void main() {", `varying vec3 vSpot; ${NOISE}\nvoid main() { float gold = 0.;`).replace("#include <metalnessmap_fragment>", `#include <metalnessmap_fragment>\n{ vec3 q = vec3(abs(vSpot.x), vSpot.yz); ${lines} float weave_ = .65 + .7 * wave_(vSpot * vec3(420., 900., 420.)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.42, .24, .09) * weave_, gold); metalnessFactor = gold * .85; roughnessFactor = mix(roughnessFactor, .42, gold); }`); }; m.customProgramCacheKey = () => key + "-trim" + lines.length; m.needsUpdate = true; };
// Long pointed ears: the head's own ears, drawn out and back to a point, so that they keep their folds and their skin. `ear`: where its top and its lobe are
// ([y, z], in the head's own places) and how far out the skull reaches beside them.
const WAY = V(0.78, 0.5, -0.4).normalize();
const point = (geometry, { top, low, skull }, long = 0.105) => {
  const at = geometry.attributes.position, was = at.array.slice(), up = [top[0] - low[0], top[1] - low[1]], tall = Math.hypot(...up), u = up.map((c) => c / tall), way = WAY, ease = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, moved = new Set();
  for (let n = 0; n < at.count; n += 1) {
    const x = Math.abs(was[n * 3]), side = Math.sign(was[n * 3]), y = was[n * 3 + 1] - low[0], z = was[n * 3 + 2] - low[1], t = (y * u[0] + z * u[1]) / tall, c = y * -u[1] + z * u[0]; if (t < 0.2 || t > 1.12 || Math.abs(c) > 0.032) continue;
    const off = ease(0.002, 0.011, x - (skull[1] + (skull[0] - skull[1]) * t)), s = ease(0.18, 1.02, t) * off; if (s < 0.002) continue; const far = long * s ** 1.35, thin = 1 - 0.7 * s ** 2, dc = c * (thin - 1), mid = skull[0] + 0.013, dx = (mid - x) * 0.6 * s;
    at.setXYZ(n, side * (x + way.x * far + dx), was[n * 3 + 1] + way.y * far - dc * u[1], was[n * 3 + 2] + way.z * far + dc * u[0]); moved.add(n);
  }
  // (The light on them: worked out again, seams of the picture on it closed.)
  const key = (n) => `${Math.round(was[n * 3] * 2e5)},${Math.round(was[n * 3 + 1] * 2e5)},${Math.round(was[n * 3 + 2] * 2e5)}`, sum = new Map(), a = V(), b = V(), c = V(), ix = geometry.index.array;
  for (let k = 0; k < ix.length; k += 3) { const f = [ix[k], ix[k + 1], ix[k + 2]]; if (!f.some((n) => moved.has(n))) continue; a.fromBufferAttribute(at, f[0]); b.fromBufferAttribute(at, f[1]).sub(a); c.fromBufferAttribute(at, f[2]).sub(a); b.cross(c); for (const n of f) { const q = key(n); if (!sum.has(q)) sum.set(q, V()); sum.get(q).add(b); } }
  const normal = geometry.attributes.normal; for (const n of moved) { const v = sum.get(key(n)); if (v) { v.normalize(); normal.setXYZ(n, v.x, v.y, v.z); } } at.needsUpdate = normal.needsUpdate = true;
};

// Hair goes behind them: what would lie over an ear is pressed to the skull under it.
const tuck = (geometry, { top, low, skull }, long = 0.105) => {
  const at = geometry.attributes.position, a = [skull[0] + 0.008, low[0] + (top[0] - low[0]) * 0.62, low[1] + (top[1] - low[1]) * 0.62], ease = (p, q, x) => { const t = Math.min(1, Math.max(0, (x - p) / (q - p))); return t * t * (3 - 2 * t); };
  for (let n = 0; n < at.count; n += 1) {
    const x = Math.abs(at.getX(n)), side = Math.sign(at.getX(n)), y = at.getY(n) - a[1], z = at.getZ(n) - a[2]; if (x < skull[1] - 0.004 || Math.abs(y) > 0.13 || Math.abs(z) > 0.13) continue; const s = Math.min(1.05, Math.max(0, (y * WAY.y + z * WAY.z) / (WAY.y ** 2 + WAY.z ** 2) / long)), d = Math.hypot(y - WAY.y * long * s, z - WAY.z * long * s), w = ease(0.034, 0.02, d); if (!w) continue;
    const lid = skull[0] + 0.002 + WAY.x * long * s * 0.5; if (x > lid) at.setX(n, side * (x + (lid + (x - lid) * 0.12 - x) * w));
  } at.needsUpdate = true;
};

const TRIM = "gold = max(gold, smoothstep(.026, .022, abs(q.y - 1.165 - .05 * smoothstep(.0, .2, q.x)))); ";
// Skins by home world: blue most of all. `ref`: how light the head's own skin is, worked out when they are made.
const SKINS = {
  blue: { skin: "#5b8fbf", pale: "#d6ecf2", lips: "#4a5590", light: "#bfe9ff", bright: 0.7 }, deep: { skin: "#4a78ad", pale: "#cfe6f2", lips: "#3d4a80", light: "#a9dcff", bright: 0.8 }, sea: { skin: "#5f9db0", pale: "#dcf1ee", lips: "#3f6478", light: "#c4f3ee", bright: 0.6 },
  green: { skin: "#5c9670", pale: "#dcefc0", lips: "#35604f", light: "#e6ffb8", bright: 0.35 }, red: { skin: "#b05a42", pale: "#f3cfae", lips: "#7a2f2a", light: "#ffcf96", bright: 0.22 },
};
const PAINT = { liner: 0.5, shadow: 0.2, lashes: 0.5, lips: 0.2, cheeks: 0 };
// The three heads they are made on. `ear`: where its ears' top and foot are in a body of this height ([y, z]), and how far out the skull reaches beside them; so a head keeps its height.
const HEADS = {
  "woman-30-south-asian-1": { who: "her", shape: { height: 186, legs: 0.7, neck: 0.15, weight: -0.25, muscle: 0.12, shoulders: 0.1, waist: -0.15, bust: -0.15, age: 34 }, face: { cheekbones: 0.6, eyeTilt: 0.35, jaw: 0.1, cheekHollow: 0.3, browAngle: 0.25 }, ear: { top: [1.753, 0.012], low: [1.693, 0.034], skull: [0.0765, 0.066] } },
  "man-28-latino-1": { who: "him", shape: { height: 190, legs: 0.6, muscle: 0.2, shoulders: 0.12, weight: -0.2, waist: -0.2, age: 34 }, face: { cheekbones: 0.5, eyeTilt: 0.3, jaw: -0.1 }, ear: { top: [1.808, 0.022], low: [1.747, 0.044], skull: [0.076, 0.068] } },
  "woman-30-black-1": { who: "her", shape: { height: 180, legs: 0.7, neck: 0.1, weight: -0.1, muscle: 0.25, shoulders: 0.15, bust: -0.1, age: 34 }, face: { cheekbones: 0.5, eyeTilt: 0.3 }, ear: { top: [1.708, 0.028], low: [1.653, 0.046], skull: [0.0725, 0.064] } },
};
const gown = (piece, colour) => ({ onepiece: piece, colours: { onepiece: colour } });
export const LISS = Object.freeze({
  speaker: { head: "woman-30-south-asian-1", skin: "blue", hair: "combedwaves", hairColour: "#9fd6cf", ...gown("evening", "#e9e4d8"), drape: "#7fb0b5" },
  red: { head: "man-28-latino-1", skin: "red", hair: "waves", hairColour: "#d9c7a4", colours: { top: "#5a2320", bottom: "#5a2320" }, drape: "#d9b98e" },
  green: { head: "woman-30-black-1", skin: "green", hair: "braids", hairColour: "#d5e2c4", ...gown("jumpsuit", "#c9b98f"), drape: "#8a6a3a" },
  keeper: { head: "man-28-latino-1", skin: "deep", hair: "longback", hairColour: "#c9dcd8", colours: { top: "#e4dccb", bottom: "#c7bba4" }, drape: "#2f6f74" },
  weaver: { head: "woman-30-black-1", skin: "sea", hair: "bun", hairColour: "#e8e0cf", ...gown("evening", "#c98a4a"), drape: "#e6d9bd" },
  captain: { head: "woman-30-south-asian-1", skin: "red", hair: "ponytail", hairColour: "#f0dcc0", ...gown("jumpsuit", "#3f6a6c"), drape: "#c98f57" },
  singer: { head: "man-28-latino-1", skin: "green", hair: "waves", hairColour: "#e6e6cf", colours: { top: "#8a5a34", bottom: "#d8ccb0" }, drape: "#c9b98f" },
});
/** One of them, dressed: for createFolk (cast.js). */
export const makeLiss = async (from, who, row) => {
  const person = from.create(who); await person.settled; if (!row) return person; const it = LISS[row.liss], on = HEADS[it.head], her = who === "her"; person.setShape(on.shape);
  await person.setLook({ hair: it.hair, hairColour: it.hairColour, head: it.head, heads: { [it.head]: { shape: on.face, paint: her ? PAINT : {}, eyes: "#94652a" } }, colours: { shoes: "#6e4a2c", ...it.colours }, wear: { onepiece: "none", under: her ? "bra" : "trunks", top: her ? "none" : "vest", bottom: her ? "none" : "pyjamas", over: "none", shoes: her ? "sandals" : "smart", earrings: "none", necklace: "none", ...(her ? { onepiece: it.onepiece } : {}) } }); await person.settled;
  const tone = person.skin.userData.u.tone.value, tint = { ...SKINS[it.skin], ref: 0.3 * tone.r + 0.59 * tone.g + 0.11 * tone.b }; for (const one of [person.skin, person.bodySkin]) dye(one, tint, false); if (person.whole) dye(person.whole.mesh.material, tint, true);
  bronze(person, who); drape(person, who, it.drape); drape(person, who, it.drape, person.worn.onepiece || person.worn.top); if (person.worn.onepiece) trim(person.worn.onepiece, TRIM); if (person.whole) { point(person.whole.mesh.geometry, on.ear); tuck(person.worn.hair.mesh.geometry, on.ear); }
  return person;
};
