/*! Open Historia — how the Liss look © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The scene maker's own people (src/SceneMaker/js/people), dressed as Liss: their skin has another colour with lines on it that carry light, their eyes glow, their ears are drawn out to a
// point, and bronze and a long cloth are laid over the same bodies. The owner's yes to these looks: 28 December 2026. `lissLook(drawn, name, nth)` is who somebody of that name is, always the
// same; `dressAsLiss(person, it)` puts it on them once they stand there. All of them are grown up.
import { BufferAttribute, BufferGeometry, Color, DoubleSide, FrontSide, Matrix4, MeshPhysicalMaterial, MeshStandardMaterial, ShaderChunk, SkinnedMesh, Vector3 } from "three";
import { chance } from "../../../SceneMaker/js/people/anybody.js";
import { skinned } from "../../../SceneMaker/js/people/skeleton.js";
import { colourOf, LINES, NOISE, TIDE } from "./tide.js";

const V = (x = 0, y = 0, z = 0) => new Vector3(x, y, z);

export const dye = (m, { skin, pale, lips, light, bright, ref }, whole) => {
  const before = m.onBeforeCompile, key = m.customProgramCacheKey?.() || "head";
  m.onBeforeCompile = (s, r) => {
    before(s, r); if (whole) s.vertexShader = s.vertexShader.replace("#include <skinning_vertex>", ShaderChunk.skinning_vertex.replace("transformed = ", "skinned.w = 1.; transformed = ")); Object.assign(s.uniforms, { liss: { value: colourOf(skin) }, lissPale: { value: colourOf(pale) }, lissLips: { value: colourOf(lips) }, lissLight: { value: colourOf(light) }, lissBright: { value: bright }, lissRef: { value: ref } });
    const on = whole ? `vec3 h = vec3(abs(vHead.x), vHead.yz); ${LINES.slice(0, -2)} mark *= 1. - vLow * .3; }
      { float e = (h.x - 1.) / .526, r = max(0., 1. - e * e), mid = .0195 * e; eye = h.z > 2.1 && abs(e) < 1. ? smoothstep(-.012, .02, mid + .182 * pow(r, .75) - h.y) * smoothstep(-.012, .02, h.y - mid + .149 * pow(r, .7)) : 0.; float d = distance(h.xy, iris.xy) / iris.z, a = atan(h.y - iris.y, h.x - iris.x); iris_ = smoothstep(1.06, .9, d); pupil = smoothstep(.36, .28, length((h.xy - iris.xy) / iris.z * vec2(1.35, .8))); iris_ *= (.62 + .5 * wave_(vec3(a * 9., d * 2.5, 1.))) * mix(1.35, .6, d); shade_ = smoothstep(.16, -.05, h.y - mid - .02); }`
      : `vec3 h = vec3(abs(vRest3.x), vRest3.yz); { float r = length(h - vec3(.15, 1.44, 0.)); mark = tide(r, .024, .17, h * vec3(11.)) * smoothstep(.06, .1, r) * smoothstep(.5, .16, r) * smoothstep(.10, .16, h.x); }`;
    s.fragmentShader = s.fragmentShader.replace("void main() {", `uniform vec3 liss, lissPale, lissLips, lissLight; uniform float lissBright, lissRef; ${TIDE}\nvoid main() { float mark = 0., eye = 0., iris_ = 0., pupil = 0., shade_ = 1.;`)
      .replace("#include <metalnessmap_fragment>", `#include <metalnessmap_fragment>\n{ ${on} vec3 c = diffuseColor.rgb; float l = dot(c, vec3(.3, .59, .11)), k = l / lissRef, red = clamp((c.r - c.g) / max(c.r, .001) * 2.2 - ${whole ? "1.05" : "9."}, 0., 1.) * smoothstep(.12, .4, k); float pearl = cloudy_(${whole ? "vHead * 1.3" : "vRest3 * 42."}); vec3 to = liss * pow(k, .85) * (.86 + .3 * pearl); to = mix(to, to * vec3(.75, .8, 1.02), ${whole ? "0." : ".0"}); to = mix(to, lissLips * pow(k, .8) * 1.35, red); to = mix(to, lissPale * (.6 + .4 * min(k, 1.3)), mark * ${whole ? ".66" : ".5"} * (1. - red)); diffuseColor.rgb = to; if (eye > 0.) diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.05, .022, .012) + .18 * l, eye); roughnessFactor = mix(roughnessFactor, roughnessFactor * .74, 1. - eye); }`)
      .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance += lissLight * mark * lissBright * " + (whole ? ".6" : ".35") + "; totalEmissiveRadiance += (vec3(.05, .24, .25) * .5 + vec3(.22, 1.15, 1.08) * iris_ * 1.15) * eye * (1. - .92 * pupil) * mix(.45, 1., shade_);");
  };
  m.customProgramCacheKey = () => `${key}-liss-${whole}`; m.needsUpdate = true;
};
// Bronze: rings laid over the body, a few millimetres off its skin (none on the legs, which the measure of a ring round an arm would meet too). `where`: GLSL that gives how far inside a ring a point is (above 0: on it), in the body's own places.
const BANDS = { her: "float t = dot(q - vec3(.16, 1.418, .02), vec3(.175, -.223, -.032)) / .0814; on = max(on, .075 - abs(t - .56)); vec3 e = q - vec3(.335, 1.195, -.012); float f = dot(e, vec3(.125, -.135, .235)) / .0891; on = max(on, (.27 - abs(f - .70)) * .4); if (q.x < .085) on = max(on, (.0135 - abs(q.y - 1.442 - .32 * q.z)) * 3.); if (q.z > .0) { float d = length((q.xy - vec2(0., 1.462)) * vec2(.82, 1.)); on = max(on, min(d - .078, .104 + .026 * smoothstep(.05, .0, q.x) - d) * 2.); }",
  him: "float t = dot(q - vec3(.208, 1.548, 0.), vec3(.167, -.233, -.04)) / .0838; on = max(on, .05 - abs(t - .60)); vec3 e = q - vec3(.375, 1.315, -.04); float f = dot(e, vec3(.13, -.13, .26)) / .1014; on = max(on, (.09 - abs(f - .85)) * .4); if (q.x < .095) on = max(on, (.009 - abs(q.y - 1.577 - .32 * q.z)) * 3.);" };
const bronze = (p, who, collar) => {
  const bands = collar ? BANDS[who].replace("(.0135 - abs(q.y - 1.442 - .32 * q.z)) * 3.", `(${collar[1]} - abs(q.y - ${collar[0]} - .32 * q.z)) * 1.6`) : BANDS[who];   // (a broader ring round the neck: its middle and half its height)
  const m = new MeshStandardMaterial({ color: "#c08a4e", metalness: 1, roughness: 0.34, side: DoubleSide });
  m.onBeforeCompile = (s) => { skinned(s); s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute vec3 rest; varying vec3 vRest3;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvRest3 = rest; transformed += normal * .0055;").replace("#include <project_vertex>", "#include <project_vertex>\n{ vec4 near_ = projectionMatrix * vec4(mvPosition.xy, mvPosition.z + .02, 1.); gl_Position.z = near_.z / near_.w * gl_Position.w; }"); s.fragmentShader = s.fragmentShader.replace("void main() {", `varying vec3 vRest3; ${NOISE}\nfloat bandAt(vec3 q) { float on = -1.; if (q.y > 1.62 || q.y < .85) return on; ${bands} return on; }\nvoid main() { vec3 q_ = vec3(abs(vRest3.x), vRest3.yz); float on_ = bandAt(q_); if (on_ < 0.) discard;`).replace("#include <normal_fragment_maps>", "{ float rim = smoothstep(.012, .0, on_), px = fwidth(on_) * 34., h = rim * 1.1 + .7 * smoothstep(.3, .7, abs(fract(on_ * 34.) - .5) * 2.) * smoothstep(.8, .2, px) + .3 * cloudy_(vRest3 * 200.); vec3 a = dFdx(-vViewPosition), b = dFdy(-vViewPosition), r1 = cross(b, normal), r2 = cross(normal, a); float det = dot(a, r1); normal = normalize(abs(det) * normal - sign(det) * (dFdx(h) * r1 + dFdy(h) * r2) * .0011); diffuseColor.rgb *= .5 + .75 * cloudy_(vRest3 * 70.); }"); };
  m.customProgramCacheKey = () => `bronze-${who}-${collar || ""}`; const one = new SkinnedMesh(p.body.geometry, m); one.bind(p.skeleton, new Matrix4()); one.frustumCulled = false; one.castShadow = false; one.userData.clear = true; /* (it is the whole body, of which only the rings are drawn: its legs would throw a shadow on a skirt) */ one.receiveShadow = true; return one;
};
// A long cloth laid over one shoulder and across to the other hip, in the same way: the whole body pushed out by its folds, and only the band of it drawn.
const drape = (p, who, tint, worn = null) => {
  // (`worn`: over what they wear, which spans the hollows; without it over the body, for the bare shoulder.)
  const g = new BufferGeometry(), of = worn ? worn.mesh.geometry : p.body.geometry; for (const [k, a] of Object.entries(of.attributes)) g.setAttribute(k, a); if (worn) { const V = worn.data.V, from = worn.data.pos, rest = new Float32Array(V.length * 3); for (let n = 0; n < V.length; n += 1) for (let c = 0; c < 3; c += 1) rest[n * 3 + c] = from[V[n] * 3 + c]; g.setAttribute("rest", new BufferAttribute(rest, 3)); g.setIndex(of.index); } else g.setIndex([...p.figure.data.bodyI]); const up = who === "him" ? 0.1335 : 0, wide = who === "him" ? 1.18 : 1;
  const m = new MeshPhysicalMaterial({ color: tint, roughness: 0.58, side: FrontSide, sheen: 0.6, sheenRoughness: 0.5, sheenColor: new Color(tint).lerp(new Color("#ffffff"), 0.5) });
  const PLACE = `vec3 q = vec3(rest.x / ${wide.toFixed(2)}, rest.y - ${up.toFixed(4)}, rest.z); vec2 a = vec2(.118, 1.47), b = vec2(-.19, .98), d = normalize(b - a); vec2 o = q.xy - a; float s = dot(o, vec2(-d.y, d.x)), t = dot(o, d); s += .02 * sin(t * 9.) * step(0., q.z);`;
  m.onBeforeCompile = (s) => { skinned(s); s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>\nattribute vec3 rest; attribute float arm; varying vec3 vRest3; varying vec4 vBand; ${NOISE} float fold(float s, float t) { return sin(s * 105. + 2.2 * sin(t * 7.) + cloudy_(vec3(s * 14., t * 5., 1.)) * 5.); }`).replace("#include <begin_vertex>", `#include <begin_vertex>\nvRest3 = rest; { ${PLACE} float w = .062 + .05 * smoothstep(.05, .5, t)${worn ? "" : " - .012 * smoothstep(.1, .16, t)"}; vBand = vec4(s, t, w, arm); transformed += normal * (${worn ? ".006" : ".013"} + .008 * smoothstep(w, 0., abs(s)) + .0045 * fold(s, t)); }`).replace("#include <project_vertex>", "#include <project_vertex>\n{ vec4 near_ = projectionMatrix * vec4(mvPosition.xy, mvPosition.z + .055, 1.); gl_Position.z = near_.z / near_.w * gl_Position.w; }");
    s.fragmentShader = s.fragmentShader.replace("void main() {", `varying vec3 vRest3; varying vec4 vBand; ${NOISE} float fold(float s, float t) { return sin(s * 105. + 2.2 * sin(t * 7.) + cloudy_(vec3(s * 14., t * 5., 1.)) * 5.); }\nvoid main() { float s_ = vBand.x, t_ = vBand.y, in_ = vBand.z - abs(s_); if (in_ < 0. || t_ < -.05 || t_ > .60 || abs(vRest3.x) > ${(0.205 * wide).toFixed(3)}) discard; float hem = smoothstep(.0085, .0065, in_)${worn ? "" : " * smoothstep(.13, .09, t_)"};`)
      .replace("#include <color_fragment>", "{ float weave_ = .82 + .36 * wave_(vRest3 * vec3(700., 260., 700.)); diffuseColor.rgb *= weave_ * (.62 + .30 * (fold(s_, t_) + 1.)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.62, .42, .17), hem); if (!gl_FrontFacing) diffuseColor.rgb *= .5; }").replace("#include <metalnessmap_fragment>", "float metalnessFactor = hem * .9;")
      .replace("#include <normal_fragment_maps>", "{ float h = fold(s_, t_) + .5 * fold(s_ * 1.7, t_ + 3.); vec3 a = dFdx(-vViewPosition), b = dFdy(-vViewPosition), r1 = cross(b, normal), r2 = cross(normal, a); float det = dot(a, r1); normal = normalize(abs(det) * normal - sign(det) * (dFdx(h) * r1 + dFdy(h) * r2) * .0042); }"); };
  m.customProgramCacheKey = () => `drape-${who}-${Boolean(worn)}`; const one = new SkinnedMesh(g, m); one.bind(p.skeleton, new Matrix4()); one.frustumCulled = false; one.receiveShadow = true; return one;
};
// The hem, the waist and the neck of what they wear are trimmed with the same metal thread.
export const trim = (w, lines) => { const m = w.mat, before = m.onBeforeCompile, key = m.customProgramCacheKey(); m.onBeforeCompile = (s, r) => { before(s, r); s.vertexShader = s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nvSpot = position;").replace("#include <common>", "#include <common>\nvarying vec3 vSpot;"); s.fragmentShader = s.fragmentShader.replace("void main() {", `varying vec3 vSpot; ${NOISE}\nvoid main() { float gold = 0.;`).replace("#include <metalnessmap_fragment>", `#include <metalnessmap_fragment>\n{ vec3 q = vec3(abs(vSpot.x), vSpot.yz); ${lines} float weave_ = .65 + .7 * wave_(vSpot * vec3(420., 900., 420.)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.42, .24, .09) * weave_, gold); metalnessFactor = gold * .85; roughnessFactor = mix(roughnessFactor, .42, gold); }`); }; m.customProgramCacheKey = () => key + "-trim" + lines.length; m.needsUpdate = true; };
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

// Where a head's own ears are: the lobe, as heads.js knows it, and from there up to the top; and how far out the skull reaches beside them.
const earOf = (person) => { const { lobe: [x, y, z] } = person.whole.fit.lies, at = person.figure.data.meta.bones.indexOf("head") * 6, { joints } = person.figure, up = joints[at + 1], out = joints[at + 2], low = [y + up, z + out]; return { low, top: [low[0] + 0.0595, low[1] - 0.021], skull: [Math.abs(x) + 0.0005, Math.abs(x) - 0.0085] }; };

// --- Who somebody is ---------------------------------------------------------------------------------------------------------------------------------------
// They come in different colours, whatever their family. `skin`, `pale` (their lines), `lips`, `light` (what the lines give off), `bright`; the hair, the clothes and the cloth over the shoulder go with it.
const COLOURS = Object.freeze([
  { skin: "#5b8fbf", pale: "#d6ecf2", lips: "#4a5590", light: "#bfe9ff", bright: 0.7, hair: ["#9fd6cf", "#e4eaea"], cloth: ["#f1eee6", "#1f4e79"], over: ["#f1ece0", "#e9e6dc"] },
  { skin: "#3d8289", pale: "#d9f3ea", lips: "#2b5f68", light: "#a8fff0", bright: 0.45, hair: ["#dfe9e2", "#1f4e63"], cloth: ["#1f4e79", "#f1eee6"], over: ["#f1ece0", "#e9e6dc"] },
  { skin: "#c9d3d8", pale: "#79d3cc", lips: "#8a7f94", light: "#7fe9df", bright: 0.4, hair: ["#eef0ec", "#7fb8bd"], cloth: ["#2a5d86", "#efe9da"], over: ["#f1ece0", "#e9e6dc"] },
]);
// (Of the heads there are, by their keys: heads-list.js.)
const HEADS = Object.freeze({
  her: ["woman-30-south-asian-1", "woman-30-black-1", "woman-30-white-1", "woman-28-white-1", "woman-30-white-2", "woman-28-latina-1", "woman-27-middle-eastern-1", "woman-28-thai-1", "woman-28-east-asian-1", "woman-28-white-3", "woman-35-latina-1", "woman-27-middle-eastern-2"],
  him: ["man-35-white-1", "man-30-black-1", "man-28-latino-1", "man-30-east-asian-1", "man-25-white-1"],
});
const HAIR = Object.freeze({ her: ["combedwaves", "braids", "sleek", "bun", "flowing"], him: ["waves", "longback", "slicked", "tied"] });
// (How far over the body the cloth falls is the same for all; whoever has one wears it over the left shoulder.)
// `nth`: which of their names it is (runtime/space/age/races.js). Colours, faces, hair and clothes go round by that, so that those who stand together differ; without it they are drawn by the name.
export const lissLook = (drawn, name, nth = -1) => {
  const go = chance(`liss ${drawn} ${name}`), her = drawn === "her", n = nth >= 0 ? nth + (her ? 0 : 1) : Math.floor(go() * 720), one = (list, by = 1) => list[Math.floor(n / by) % list.length], way = one(COLOURS), head = one(HEADS[drawn]);
  const hair = one(HAIR[drawn]), hairColour = one(way.hair, 3), cloth = one(way.cloth, 3), piece = n % 2 ? "jumpsuit" : "evening", some = (from, to) => from + (to - from) * go();
  return {
    kind: "liss", who: drawn, tint: { skin: way.skin, pale: way.pale, lips: way.lips, light: way.light, bright: way.bright }, drape: n % 4 === 3 ? "" : one(way.over, 2),
    shape: { height: Math.round(her ? some(176, 188) : some(183, 195)), legs: 0.65, neck: her ? 0.12 : 0, weight: some(-0.3, -0.1), muscle: some(0.1, 0.25), shoulders: 0.12, waist: -0.17, ...(her ? { bust: some(-0.2, 0) } : {}), age: 34 },
    look: { head, heads: { [head]: { shape: { cheekbones: some(0.4, 0.6), eyeTilt: some(0.25, 0.35), jaw: her ? 0.05 : -0.1 }, ...(her ? { paint: { liner: 0.5, shadow: 0.2, lashes: 0.5, lips: 0.2, cheeks: 0 } } : {}), eyes: "#3f9c98" } }, hair, hairColour,
      wear: her ? { onepiece: piece, under: "bra", top: "none", bottom: "none", over: "none", shoes: "sandals", earrings: "none", necklace: "none" } : { top: "vest", bottom: "pyjamas", over: "none", shoes: "smart", earrings: "none", necklace: "none", under: "trunks" },
      colours: her ? { onepiece: cloth } : { top: cloth, bottom: cloth, shoes: "#1c3a55" } },
  };
};

// --- Put on --------------------------------------------------------------------------------------------------------------------------------------------------
const HEM = "gold = max(gold, smoothstep(.026, .022, abs(q.y - 1.165 - .05 * smoothstep(.0, .2, q.x)))); ";
/** What is laid over somebody goes with them. */
export const layOver = (person, meshes) => { for (const mesh of meshes) person.root.add(mesh); const dispose = person.dispose.bind(person); person.dispose = () => { for (const mesh of meshes) { mesh.geometry.dispose(); mesh.material.dispose(); } dispose(); }; };
/** How light somebody's skin is by itself, which the dye goes by. */
export const lightOf = (person) => { const { r, g, b } = person.skin.userData.u.tone.value; return 0.3 * r + 0.59 * g + 0.11 * b; };
/** Bronze and cloth over a body as it stands: [meshes]. */
export const wornBy = (person, who, tint, collar = null) => { const over = person.worn.onepiece || person.worn.top; if (person.worn.onepiece) trim(person.worn.onepiece, HEM); return [bronze(person, who, collar), ...(tint ? [drape(person, who, tint), ...(over ? [drape(person, who, tint, over)] : [])] : [])]; };
export const dressAsLiss = (person, it) => {
  const ref = lightOf(person); for (const one of [person.skin, person.bodySkin]) dye(one, { ...it.tint, ref }, false); if (person.whole) dye(person.whole.mesh.material, { ...it.tint, ref }, true);
  layOver(person, wornBy(person, it.who, it.drape));
  if (person.whole) { const ear = earOf(person); point(person.whole.mesh.geometry, ear); if (person.worn.hair) tuck(person.worn.hair.mesh.geometry, ear); }
};
