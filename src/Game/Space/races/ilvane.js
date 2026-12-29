/*! Open Historia — Ilvane of the Many Faces, who leads the Liss © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One of the owner's own heads, with its own hair, ears and jewels, on a Liss body ("changes form at will", jj, 28 December 2026). Her head is one of the scene maker's (tools/scene-maker-heads,
// `woman-40-seer-1`), so she blinks and looks about; ilvane-parts.bin says which of its points are skin, hair and jewel (scripts/space-age/races/head-parts.mjs).
import { BufferAttribute, Vector2, Vector4, ShaderChunk, Vector3 } from "three";
import { lendHead } from "../../../SceneMaker/js/people/heads.js";
import { layOver, lightOf, wornBy } from "./liss.js";
import { colourOf, LINES, TIDE } from "./tide.js";

export const HEAD = "woman-40-seer-1";
lendHead("her", HEAD);
/** Who she is, as lissLook gives anybody else. */
export const ILVANE = Object.freeze({
  kind: "ilvane", who: "her", shape: { height: 186, legs: 0.7, neck: 0.15, weight: -0.25, muscle: 0.12, shoulders: 0.1, waist: -0.15, bust: -0.15, age: 34 },
  look: { head: HEAD, heads: {}, hair: "none", wear: { onepiece: "evening", under: "bra", top: "none", bottom: "none", over: "none", shoes: "sandals", earrings: "none", necklace: "none" }, colours: { onepiece: "#23252e" } },
});

// The Seer changes form: her skin, eyes, hair and marks go over from one form to the next behind a front that starts at the sign on her brow. Here her head is the game's own kind of head
// (tools/scene-maker-heads), so that she can shut her eyes meanwhile. `raw`: the colours the file came with; `body`: how strongly the lines on her arms show.
export const FORMS = {
  lilac: { skin: "#887a8a", lips: "#5a3a5c", hair: "#9a94a0", eyes: "#7a5bb8", paint: "#4b3478", pale: "#4b3478", glow: "#b79cff", raw: 1, lines: 0, own: 0, body: 1, bright: 0 },
  blue: { skin: "#4f83b8", lips: "#4a5590", hair: "#a9ddd4", eyes: "#ffb02e", paint: "#4f83b8", pale: "#d6ecf2", glow: "#bfe9ff", raw: 0, lines: 1, own: 0, body: 1, bright: 0.5 },
  green: { skin: "#4c8a62", lips: "#2f5a4a", hair: "#3a2c26", eyes: "#ffd45a", paint: "#c9973c", pale: "#e2b75a", glow: "#ffd98a", raw: 0, lines: 0, own: 1, body: 1, bright: 0.1 },
  red: { skin: "#a34837", lips: "#6a2422", hair: "#e8dcc6", eyes: "#ffc24a", paint: "#a34837", pale: "#a34837", glow: "#ffb27a", raw: 0, lines: 0, own: 0, body: 0, bright: 0 },
};
const COLOURS = ["skin", "lips", "hair", "eyes", "paint", "pale", "glow"], now = { fReach: { value: -1 }, fHow: { value: [new Vector4(), new Vector4()] }, fBright: { value: new Vector2() } }; for (const k of COLOURS) now[`f_${k}`] = { value: [new Vector3(), new Vector3()] };
const change = (a, b, reach) => { [a, b].forEach((k, n) => { const f = FORMS[k]; for (const c of COLOURS) now[`f_${c}`].value[n].copy(colourOf(f[c])); now.fHow.value[n].set(f.raw, f.lines, f.own, f.body); now.fBright.value.setComponent(n, f.bright); }); now.fReach.value = reach; };
const shift = (m, ref, whole) => {
  const before = m.onBeforeCompile, key = m.customProgramCacheKey?.() || "head";
  m.onBeforeCompile = (s, r) => {
    before(s, r); Object.assign(s.uniforms, now, { lissRef: { value: ref } }); if (whole) s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute float part; varying float part_;").replace("#include <begin_vertex>", "#include <begin_vertex>\npart_ = part;").replace("#include <skinning_vertex>", ShaderChunk.skinning_vertex.replace("transformed = ", "skinned.w = 1.; transformed = "));
    // (how far a place is from the sign, in metres over her skin; the front runs a little unevenly, as ink does in cloth)
    const far = whole ? "length((vHead - vec3(0., 1.35, 4.1)) * vec3(.034, .034, .026))" : ".185 + length((vRest3 - vec3(0., 1.46, .03)) * vec3(1., .9, 1.))", at = whole ? "vHead * .034" : "vRest3";
    s.fragmentShader = s.fragmentShader.replace("void main() {", `uniform vec3 ${COLOURS.map((k) => `f_${k}[2]`).join(", ")}; uniform vec4 fHow[2]; uniform vec2 fBright; uniform float fReach, lissRef; ${whole ? "varying float part_;" : ""} ${TIDE}\nvoid main() { float mark = 0., edge_ = 0., lit_ = 0.; vec3 p_ = ${at}; float d_ = ${far} + .030 * (cloudy_(p_ * 26.) - .5) + .012 * (cloudy_(p_ * 110.) - .5), f_ = smoothstep(fReach + .004, fReach - .012, d_); edge_ = exp(-pow((d_ - fReach) / .0045, 2.)); ${COLOURS.map((k) => `vec3 c_${k} = mix(f_${k}[0], f_${k}[1], f_);`).join(" ")} vec4 how_ = mix(fHow[0], fHow[1], f_); float bright_ = mix(fBright.x, fBright.y, f_);`)
      .replace("#include <metalnessmap_fragment>", whole ? `#include <metalnessmap_fragment>\n{ vec3 c = diffuseColor.rgb, q = pow(max(c, vec3(0.)), vec3(1. / 2.2)), h = vec3(abs(vHead.x), vHead.y, vHead.z - 1.68); float l = dot(c, vec3(.3, .59, .11)), front = smoothstep(1.4, 2., vHead.z), blue = (q.b - q.g) / max(q.b, .02), paint = smoothstep(.20, .34, blue), flesh = smoothstep(.3, .6, part_) , gem = smoothstep(1.3, 1.7, part_), low = smoothstep(-3.4, -4.3, vHead.y) * flesh;
          float e = (h.x - 1.) / .56, eye = front * smoothstep(1., .9, abs(e)) * smoothstep(1.15, .85, abs(h.y - .02) / (.33 * sqrt(max(.02, 1. - e * e)))) * (1. - lidOn), lips = front * smoothstep(1., .8, length(vec2(vHead.x / .81, (vHead.y + 2.135) / .35))) * smoothstep(.12, .2, (q.r - q.g) / max(q.r, .02)); float k = l / .046 * mix(1., 1.32, paint * (1. - eye) * (1. - lips)); ${LINES}
          vec3 skin = c_skin * pow(k, .8) * .72; skin = mix(skin, c_pale * min(1.1, pow(k, .5)) * .8, mark * .75 * front * how_.y); skin = mix(skin, c_paint * pow(l / .02, .6) * .8, paint * (1. - eye) * (1. - lips) * how_.z); skin = mix(skin, c_lips * pow(k, .8) * 1.3, lips); vec3 iris = mix(c * 1.45, c_eyes * l * 9., smoothstep(.12, .3, blue)); skin = mix(skin, iris, eye * smoothstep(.06, .16, blue + step(.42, q.g)));
          vec3 to = mix(c_hair * pow(l / .13, .9), skin, flesh); to = mix(to, c * 1.45, max(how_.x, gem)); to = mix(to, c_skin * .86, low * (1. - gem)); if (vHead.y < -3. && length(vHead.xz + vec2(0., .3)) > mix(2.25, 1.9, step(0., vHead.z))) { if (vLow > .02 && part_ > .4 && part_ < 1.3) discard; } diffuseColor.rgb = to; lit_ = mark * how_.y * front * bright_ * .4; edge_ *= 1. - gem; }`
        : `#include <metalnessmap_fragment>\n{ vec3 h = vec3(abs(vRest3.x), vRest3.yz); float r = length(h - vec3(.15, 1.44, 0.)); mark = tide(r, .024, .17, h * vec3(11.)) * smoothstep(.06, .1, r) * smoothstep(.5, .16, r) * smoothstep(.10, .16, h.x) * how_.w; float k = dot(diffuseColor.rgb, vec3(.3, .59, .11)) / lissRef; vec3 to = c_skin * pow(k, .85) * (.86 + .3 * cloudy_(vRest3 * 42.)); diffuseColor.rgb = mix(to, c_pale * (.6 + .4 * min(k, 1.3)), mark * .5); roughnessFactor *= .74; lit_ = mark * bright_ * .35; }`)
      .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance += c_pale * lit_ + f_glow[1] * edge_ * .24 * (.35 + cloudy_(p_ * 160.));");
  };
  m.customProgramCacheKey = () => `${key}-form-${whole}`; m.needsUpdate = true;
};

const parts = async (url) => { const got = await fetch(url); if (!got.ok) throw new Error(`${url}: ${got.status}`); return new Uint8Array(await got.arrayBuffer()); };
/** Her own colours on a body that has her head on. `base`: where the game's files are. Gives how she changes: `form(from, to, reach)`, `reach` in metres from the sign on her brow; from -0.1, nothing of `to`, to 1, all of it. */
export const dressAsIlvane = async (person, base) => {
  const { mesh } = person.whole, ref = lightOf(person), part = await parts(`${base}space-age/races/ilvane-parts.bin`), many = mesh.geometry.attributes.position.count; if (part.length > many) throw new Error("ilvane-parts.bin is of another head");
  // (what heads.js adds behind them is the inside of her mouth)
  mesh.geometry.setAttribute("part", new BufferAttribute(Float32Array.from({ length: many }, (_, n) => (part[n] ?? 100) / 100), 1));
  // (Her hair hangs beside the neck and is none of it: it doesn't fade into the body's skin.)
  const { low } = mesh.geometry.attributes; for (let n = 0; n < part.length; n += 1) if (part[n] < 40) low.array[n] = 0; low.needsUpdate = true;
  change("lilac", "lilac", 2); shift(mesh.material, ref, true); shift(person.bodySkin, ref, false); layOver(person, wornBy(person, "her", "", [1.434, ".0235"])); return { form: change };
};
