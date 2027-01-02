/*! Open Historia — things of people's that are shaped and painted finely: their files, and what they are made of © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Made by scripts/space-age/suits/bake.py: public/space-age/<name>.glb has two shapes, one for near by and one of a tenth of the triangles for far off, each with three pictures beside it (scripts/space-age/suits/far.py takes those for far off from the near ones, so that nobody sees one change into the other).
// -skin: colour. -bumps: which way it faces in red and green; in blue where dust lies, up to 0.45, and what glows, from 0.55. -rough: shade, how dull, how much metal. -under: how much it darkens the ground it stands on, seen from above, if it stands on any. For suits.js and vehicles.js.
import { Color, MeshStandardMaterial, NoColorSpace, SRGBColorSpace, TextureLoader } from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

const kept = new Map(), emptied = (it) => { for (const { shape, skin, bumps, rough } of [it.near, it.far]) for (const one of [shape, skin, bumps, rough]) one.dispose(); it.under?.dispose(); };
const fetched = async (stem) => {
  const pictures = new TextureLoader(), open = (name, space) => pictures.loadAsync(`${stem}-${name}.webp`).then((t) => { t.colorSpace = space; t.anisotropy = 8; return t; });
  const all = (from) => [open(`${from}skin`, SRGBColorSpace), open(`${from}bumps`, NoColorSpace), open(`${from}rough`, NoColorSpace)], [{ scene }, ...own] = await Promise.all([new GLTFLoader().loadAsync(`${stem}.glb`), ...all(""), ...all("far-")]);
  const [near, far] = scene.children.map((mesh, n) => { mesh.material.dispose(); const [skin, bumps, rough] = own.slice(n * 3); return { shape: mesh.geometry, skin, bumps, rough, ...mesh.userData }; }); return { near, far, under: near.under ? await open("under", NoColorSpace) : null };
};
/** A thing out of its files, once for all who ask: { near, far: { shape, skin, bumps, rough, parts, … }, done() }. Whoever is through with it calls `done`; after the last one it is emptied. */
export const shaped = async (base, name) => {
  const stem = `${base}space-age/${name}`, one = kept.get(stem) || { it: fetched(stem), used: 0 }; kept.set(stem, one); one.used += 1; let through = false;
  try { return { ...await one.it, done() { if (through) return; through = true; one.used -= 1; if (!one.used) { kept.delete(stem); one.it.then(emptied); } } }; } catch (error) { kept.delete(stem); throw error; }
};

/** What it is made of. `pictures`: its near or its far. `plate`, `mark`: tints of its plates and its marks; `dust`: the colour of the ground there; `worn`: how much of it lies on it, 0 to 1; `bent(shader)`: what bends it with the bones of whoever wears it. */
export const stuffOf = (pictures, { plate = "#ffffff", mark = "#ffffff", dust, worn, bent = null }) => {
  const m = new MeshStandardMaterial({ map: pictures.skin, normalMap: pictures.bumps, roughnessMap: pictures.rough, metalnessMap: pictures.rough, aoMap: pictures.rough, metalness: 1, roughness: 1 });
  m.onBeforeCompile = (s) => {
    bent?.(s); Object.assign(s.uniforms, { plate: { value: new Color(plate) }, mark: { value: new Color(mark) }, dust: { value: new Color(dust) }, worn: { value: worn } });
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute vec4 _coat; varying vec2 vCoat;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvCoat = _coat.xy;");
    s.fragmentShader = s.fragmentShader.replace("void main() {", "uniform vec3 plate, mark, dust; uniform float worn; varying vec2 vCoat; float dusty = 0.;\nvoid main() {")
      .replace("#include <map_fragment>", "{ vec3 it = texture2D(map, vMapUv).rgb; diffuseColor.rgb = it * mix(vec3(1.), plate, vCoat.x) * mix(vec3(1.), mark, vCoat.y); float low = texture2D(normalMap, vMapUv).z; dusty = low < .5 ? clamp(low * 2.7 * worn, 0., 1.) : 0.; diffuseColor.rgb = mix(diffuseColor.rgb, dust * (.75 + .5 * dot(it, vec3(.333))), dusty * .72); }")
      .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, .95, dusty);").replace("#include <metalnessmap_fragment>", "#include <metalnessmap_fragment>\nmetalnessFactor *= 1. - dusty;")
      .replace("#include <normal_fragment_maps>", "vec3 bump = texture2D(normalMap, vNormalMapUv).xyz; float lit_ = smoothstep(.5, .56, bump.z); bump.xy = bump.xy * 2. - 1.; bump.z = sqrt(max(.02, 1. - dot(bump.xy, bump.xy))); normal = normalize(tbn * bump);").replace("#include <emissivemap_fragment>", "totalEmissiveRadiance += texture2D(map, vMapUv).rgb * lit_ * 1.5;");
  };
  m.customProgramCacheKey = () => `shaped-${bent ? "worn" : "stands"}`; return m;
};

/** `light(material)`: how a place lights what stands in it (scene.js), over what the thing is made of. */
export const lit = (m, light) => { const own = m.onBeforeCompile, key = m.customProgramCacheKey(); light(m); const place = m.onBeforeCompile; if (place !== own) { m.onBeforeCompile = (s, r) => { own.call(m, s, r); place.call(m, s, r); }; m.customProgramCacheKey = () => `${key}-placed`; } return m; };
