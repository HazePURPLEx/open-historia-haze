// TRIAL, not used by the game: a person drawn smoother. Everything here is laid over somebody who is already dressed and can be taken off again.
import { Color, ShaderChunk, SkinnedMesh } from "three";
import { build, shadowMaterials } from "../materials.js";
import { ground, softLocks } from "./softLocks.js";

const LIT = ShaderChunk.lights_physical_pars_fragment;
/** Hair of solid locks: strands are painted along each lock, a wide sheen lies across them, nothing is cut out or see-through. ha: how far along the lock, 1 for the locks on top, the lock's own number, 1 on its outside. `strands`: how clearly single strands are seen. */
const hairSkin = (tint, { strands = 1, sheen = 1 } = {}) => build({ roughness: .55, metalness: 0 }, {
  vhead: "attribute vec3 tan; attribute vec4 ha; varying vec3 vTan; varying vec4 vHa;", vertex: "vHa = ha;", turn: "vTan = normalize(normalMatrix * (bindMatrixInverse * vec4(qturn(dqR, tan), 0.)).xyz);",
  head: /* glsl */`varying vec3 vTan; varying vec4 vHa; uniform vec3 tint; uniform float strands, sheen; vec3 hairT, hairS1, hairS2; float hairD, hairJ, hairThin, strand;
    float h1(float n) { return fract(sin(n * 127.1) * 43758.5453); } float n1(float x) { float i = floor(x), f = fract(x); f = f * f * (3. - 2. * f); return mix(h1(i), h1(i + 1.), f); }
    float line(float x, float seed) { float w = fwidth(x); return mix(n1(x + seed * 91.), .5, smoothstep(.35, 1.1, w)); }`,
  colour: /* glsl */`{ float a = vP.x + .10 * sin(vP.y * 11. + vHa.z * 40.), s = vHa.z; strand = line(a * 5., s) * .42 + line(a * 13., s + .3) * .34 + line(a * 31., s + .6) * .24;
    float lum = dot(tint, vec3(.30, .59, .11)), fair = smoothstep(.03, .35, lum), edge = 1. - smoothstep(.55, 1., abs(vP.x)) * .55, open = mix(.55, 1., vHa.y) * edge * mix(.72, 1., vHa.w);
    vec3 deep = pow(tint, vec3(1.22, 1.34, 1.46)) * mix(.42, .74, fair); hairD = mix(.45, 1., open); hairJ = (strand - .5) * .22 * strands; hairThin = .10;
    vec3 c = mix(deep, tint * mix(1., .74, fair), smoothstep(.05, .95, open)); c = mix(c, c * mix(vec3(1.), vec3(.78, .66, .50), fair), smoothstep(.52, .18, strand) * .55 * strands); c *= 1. + (strand - .5) * mix(1.05, .60, fair) * strands; c *= .94 + .12 * vHa.z; c *= mix(mix(vec3(.66), vec3(.77, .72, .67), fair), vec3(1.), smoothstep(.0, .24, vHa.x)); c *= mix(vec3(1.), vec3(1.04, 1.03, 1.01), smoothstep(.45, 1., vHa.x) * fair); diffuseColor.rgb = c;
    hairS1 = (vec3(.016) + tint * .035) * sheen; hairS2 = (pow(tint, vec3(.75)) * .11 + .012) * sheen; }`,
  normal: /* glsl */`{ hairT = normalize(vTan - normal * dot(vTan, normal)); vec3 px = dFdx(-vViewPosition), py = dFdy(-vViewPosition), r1 = cross(py, normal), r2 = cross(normal, px); float det = dot(px, r1); vec3 g = sign(det) * (dFdx(strand) * r1 + dFdy(strand) * r2) * .0011 * strands; normal = normalize(abs(det) * normal - g); }`,
  ao: "reflectedLight.indirectDiffuse *= hairD; reflectedLight.directDiffuse *= mix(.7, 1., hairD); reflectedLight.indirectSpecular *= hairD * hairD * .5 * mix(vec3(1.), sqrt(tint), .6);", hair: true,
}, { tint: { value: tint }, strands: { value: strands }, sheen: { value: sheen } }, "hair-soft");

export const takeOff = (person) => { const m = person.softHair; if (!m) return; m.removeFromParent(); m.geometry.dispose(); m.material.dispose(); person.softHair = null; if (person.worn.hair) person.worn.hair.mesh.visible = person.worn.hair.mesh.material.visible = true; };
export const softHair = (person, { strands = 1, sheen = 1, tint = null, style = {} } = {}) => {
  takeOff(person); const w = person.worn.hair, old = w.mesh.geometry, f = person.figure, at = f.meta.bones.indexOf("head") * 6, head = person.whole.mesh ?? person.whole, hp = person.whole.fit.pos, hn = head.geometry.attributes.normal;
  const skins = [{ pos: hp, nor: hn.array }, ...["over", "top", "onepiece"].map((k) => person.worn[k]).filter((x) => x?.pos).map((x) => ({ pos: x.pos, nor: x.nor }))];
  // (each new point goes with the bones of the old hair that was nearest)
  const P = old.attributes.position.array, I = old.attributes.skinIndex.array, W = old.attributes.skinWeight.array, S = .02, cells = new Map(), key = (x, y, z) => (x + 200) * 1e6 + (y + 200) * 1e3 + z + 200, q = (v) => Math.floor(v / S), top = f.meta.bones.indexOf("head"); for (let i = 0; i < P.length; i += 3) { const k = key(q(P[i]), q(P[i + 1]), q(P[i + 2])); if (!cells.has(k)) cells.set(k, i / 3); }
  const si = (x, y, z) => { if (y > f.joints[at + 1] - .02) return [[top, 0, 0, 0], [255, 0, 0, 0]]; let best = -1, least = 9; for (let r = 0; r < 9 && best < 0; r += 1) for (let a = -r; a <= r; a += 1) for (let b = -r; b <= r; b += 1) for (let c = -r; c <= r; c += 1) { if (Math.max(Math.abs(a), Math.abs(b), Math.abs(c)) !== r) continue; const i = cells.get(key(q(x) + a, q(y) + b, q(z) + c)); if (i === undefined) continue; const d = Math.hypot(P[i * 3] - x, P[i * 3 + 1] - y, P[i * 3 + 2] - z); if (d < least) { least = d; best = i; } } return best < 0 ? [[top, 0, 0, 0], [255, 0, 0, 0]] : [I.slice(best * 4, best * 4 + 4), W.slice(best * 4, best * 4 + 4)]; };
  const geo = softLocks({ centre: [0, 1.765, .027], axes: [.082, .108, .112], solid: ground(skins), si, style }), skin = hairSkin(tint ? new Color(tint) : new Color().copy(w.mat.userData.u.tint.value), { strands, sheen }), mesh = new SkinnedMesh(geo, skin); { const was = skin.onBeforeCompile; skin.onBeforeCompile = (sh, r) => { was.call(skin, sh, r); sh.fragmentShader = sh.fragmentShader.replace(/( \? )(getShadow\([^;]*\))( : 1\.0;)/g, "$1mix(1., $2, .62)$3"); }; }
  mesh.bind(w.mesh.skeleton, w.mesh.bindMatrix); mesh.frustumCulled = false; mesh.castShadow = mesh.receiveShadow = true; mesh.customDepthMaterial = shadowMaterials().depth; w.mesh.parent.add(mesh); person.softHair = mesh; w.mesh.visible = false; w.mesh.material.visible = false; return { triangles: geo.index.count / 3, before: old.index.count / 3 };
};

/** Skin without blotches: small differences of colour go into the skin round them, while brows, lashes, lips and eyes, which differ much, stay sharp. Light goes a little way round (`round`), and shadows on it are less deep. */
export const evenSkin = (mat, { even = .8, slopes = .45, round = .35, shade = .8, warm = .25, lively = 0 } = {}) => {
  const old = mat.userData.plain ??= { was: mat.onBeforeCompile, key: mat.customProgramCacheKey, scale: mat.normalScale.clone() }; mat.normalScale.copy(old.scale).multiplyScalar(slopes);
  mat.onBeforeCompile = (sh, r) => {
    old.was.call(mat, sh, r); const n = (v) => Number(v).toFixed(3); let f = sh.fragmentShader;
    f = f.replace("#include <map_fragment>", /* glsl */`#include <map_fragment>
      { vec3 w = vec3(.30, .59, .11), s = diffuseColor.rgb, a = texture2D(map, vMapUv, 1.0).rgb, b = texture2D(map, vMapUv, 2.0).rgb; float l = max(dot(b, w), .02), far = max(abs(dot(s - b, w)), abs(dot(a - b, w))) / l, chroma = length(s / max(dot(s, w), .01) - b / l) * .30, lips = smoothstep(1.10, 1.30, (s.r / max(s.g, .001)) / (skinOf.r / max(skinOf.g, .001))), keep = max(smoothstep(.10, .30, max(far, chroma)), lips);
        vec3 q = mix(b, skinOf * (l / dot(skinOf, w)), ${n(warm)}); diffuseColor.rgb = mix(mix(s, q, ${n(even)}), s, keep);
        ${lively ? `diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.10, .82, .84), lips * .5 * ${n(lively)}); diffuseColor.rgb = mix(diffuseColor.rgb, pow(diffuseColor.rgb, vec3(.92)) * 1.03, ${n(lively)});` : ""} }`);
    f = f.replace("#include <lights_physical_pars_fragment>", LIT.replace("reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );", `{ float d_ = dot(geometryNormal, directLight.direction); vec3 k_ = vec3(1., .72, .60) * ${n(round)}, r_ = clamp((d_ + k_) / ((1. + k_) * (1. + k_ * .5)), 0., 1.); reflectedLight.directDiffuse += r_ * directLight.color * diffuseBRDF * (1. - F); }`));
    f = f.replace(/(\( directLight\.visible && receiveShadow \) \? )(getShadow\([^;]*\))( : 1\.0;)/g, `$1mix(1., $2, ${n(shade)})$3`); sh.fragmentShader = f;
  };
  mat.customProgramCacheKey = () => `${old.key.call(mat)}-even-${[even, slopes, round, shade, warm, lively]}`; mat.needsUpdate = true;
};
export const plainSkin = (mat) => { const o = mat.userData.plain; if (!o) return; mat.onBeforeCompile = o.was; mat.customProgramCacheKey = o.key; mat.normalScale.copy(o.scale); mat.userData.plain = null; mat.needsUpdate = true; };
/** Cloth with less weave and softer small folds. */
export const plainCloth = (person, much = .15) => { for (const m of person.meshes) { const u = m.material.userData.u; if (u?.weave) { u.detail.value = much; u.worn.value = 0; u.fuzz.value = Math.max(u.fuzz.value, .30); } } };

/** The strong version's face: eyes a little larger, the nose narrower and softer, the lower face a little finer. The shape stays that of a grown woman: nothing of the skull is made rounder or shorter. `much` 0 to 1. */
export const softFace = (person, much = 1) => {
  const { mesh, fit } = person.whole, a = mesh.geometry.attributes.position, L = fit.lies, J = person.figure.joints, h = person.figure.meta.bones.indexOf("head") * 6, H = [J[h], J[h + 1], J[h + 2]], u = fit.unit, was = mesh.userData.was ??= a.array.slice(), at = (k) => L[k].map((v, c) => v + H[c]), eye = at("eye"), nose = at("nose"), lips = at("lips"), chin = at("chin"), bell = (d, w) => Math.exp(-(d / w) * (d / w));
  for (let i = 0; i < was.length; i += 3) {
    let x = was[i], y = was[i + 1], z = was[i + 2]; const side = Math.sign(x) || 1; if (z > H[2] - .01) {
      { const dx = x - eye[0] * side, dy = y - eye[1], k = .22 * much * bell(Math.hypot(dx, dy * 1.25), u * .78) * bell(Math.max(0, eye[2] - .02 - z), .02); x += dx * k * .85; y += dy * k * 1.25; }
      { const k = bell(y - nose[1] - .004, .014) * bell(x, .021) * bell(Math.max(0, nose[2] - .012 - z), .012); x -= x * .16 * k * much; y += .0012 * k * much; }
      { const k = bell(y - lips[1], .010) * bell(x, .022) * bell(Math.max(0, lips[2] - .014 - z), .010); y += (y - lips[1]) * .12 * k * much; const c = bell(Math.abs(x) - .024, .009) * bell(y - lips[1], .010) * bell(Math.max(0, lips[2] - .030 - z), .010); y += .0016 * c * much; }
      { const k = Math.max(0, Math.min(1, (lips[1] - y + .012) / (lips[1] - chin[1]))) * bell(Math.max(0, Math.abs(x) - .02), .05); x -= x * .07 * k * much * (y > chin[1] - .035 ? 1 : 0); }
    } a.array[i] = x; a.array[i + 1] = y; a.array[i + 2] = z;
  } a.needsUpdate = true;
};
export const ownFace = (person) => { const m = person.whole?.mesh; if (m?.userData.was) { m.geometry.attributes.position.array.set(m.userData.was); m.geometry.attributes.position.needsUpdate = true; m.userData.was = null; } };
