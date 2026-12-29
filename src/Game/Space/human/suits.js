/*! Open Historia — the suits people wear where there is no air © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One family: white and grey plates over dark cloth, small orange marks, thin blue light. One shape for everybody (public/space-age/suits/, made by scripts/space-age/suits), laid over the scene maker's
// people on their own bones, so whoever wears it walks, talks and looks about as they always do, and their own face is behind the glass. `suited(row, base, how)` is a look for arms/people.js.
// `how`: { role: "worker" | "pilot" | "guard", dust: the colour of the ground there, worn: how much of it lies on them, 0 to 1 }.
import { BufferAttribute, BufferGeometry, Color, DoubleSide, FrontSide, LatheGeometry, Matrix4, MeshPhysicalMaterial, MeshStandardMaterial, NoColorSpace, Quaternion, SkinnedMesh, SphereGeometry, SRGBColorSpace, TextureLoader, Vector2, Vector3 } from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { skinned } from "../../../SceneMaker/js/people/skeleton.js";
import { newcomer } from "../../../SceneMaker/js/people/newcomer.js";

/** The one build everybody has in a suit (it is made round these two), and how much higher they stand on its soles. */
export const SHAPE = Object.freeze({ him: { height: 183, weight: 0, muscle: 0.1 }, her: { height: 173, weight: 0, muscle: 0.1 } }), SOLE = 0.03;
// What each role leaves off, and how its plates, its marks and its glass are.
export const ROLES = Object.freeze({
  worker: { without: [], plate: "#ffffff", mark: "#ffffff", glass: 0.16 },
  pilot: { without: ["thigh", "shin", "belt-things", "mast", "tank"], plate: "#c2c7cb", mark: "#ffffff", glass: 0.16 },
  guard: { without: ["mast"], plate: "#878d94", mark: "#ffffff", glass: 0.55 },
});
const HEAD = new Vector3(0, 1.764, 0.03), BOWL = new Vector3(0.158, 0.186, 0.182), CORE = "spine02";

let held = null, used = 0;
const fetched = (base) => {
  used += 1; if (held) return held; const at = `${base}space-age/suits/`, pictures = new TextureLoader(), open = (name, space) => pictures.loadAsync(`${at}suit-${name}.webp`).then((t) => { t.colorSpace = space; t.anisotropy = 8; return t; });
  held = Promise.all([new GLTFLoader().loadAsync(`${at}suit.glb`), open("skin", SRGBColorSpace), open("bumps", NoColorSpace), open("rough", NoColorSpace)]).then(([{ scene }, skin, bumps, rough]) => { let mesh = null; scene.traverse((one) => { if (one.isMesh) mesh = one; }); return { shape: mesh.geometry, ...mesh.userData, skin, bumps, rough }; });
  held.catch(() => { held = null; }); return held;
};
const givenUp = () => { used -= 1; if (used > 0 || !held) return; const it = held; held = null; it.then(({ shape, skin, bumps, rough }) => { shape.dispose(); for (const one of [skin, bumps, rough]) one.dispose(); }).catch(() => {}); };

// The suit is made round his body. On hers each piece goes where the same bone of hers is, as long and as wide as it is there.
const fitted = (shape, joints, bones, figure) => {
  const p = shape.attributes.position, n = shape.attributes.normal, J = shape.attributes.skinIndex, W = shape.attributes.skinWeight, out = new Float32Array(p.count * 3), turned = new Float32Array(p.count * 3), a = new Vector3(), b = new Vector3(), c = new Vector3(), sum = new Vector3(), way = new Vector3(), slim = figure.joints[bones.indexOf("neck01") * 6 + 1] / joints.neck01[1];
  const ways = bones.map((name, k) => { const was = joints[name], now = figure.joints.subarray(k * 6, k * 6 + 6), limb = /leg|arm0|wrist|foot|toe/.test(name), d0 = a.set(was[3] - was[0], was[4] - was[1], was[5] - was[2]).clone(), d1 = b.set(now[3] - now[0], now[4] - now[1], now[5] - now[2]).clone(), long = d1.length() / d0.length(); const wide = /^upperleg/.test(name) ? Math.max(slim, Math.min(1.02, Math.abs(figure.joints[bones.indexOf("upperleg02.L") * 6] / joints["upperleg02.L"][0]))) : slim; return { wide, from: new Vector3(...was.slice(0, 3)), to: new Vector3(now[0], now[1], now[2]), along: d0.clone().normalize(), stretch: limb ? long / wide : 1, turn: limb ? new Quaternion().setFromUnitVectors(d0.normalize(), d1.normalize()) : new Quaternion(), core: !limb && /spine|root/.test(name) }; });
  // (Her hips are wider than his beside her height, so her thighs are too: `wide`. The trunk is stiff: it goes by where the hips and the neck are.)
  const hip = bones.indexOf("root"), neck = bones.indexOf("neck01"), H0 = joints.root, N0 = joints.neck01, H1 = figure.joints.subarray(hip * 6, hip * 6 + 3), N1 = figure.joints.subarray(neck * 6, neck * 6 + 3);
  for (let k = 0; k < p.count; k += 1) {
    sum.set(0, 0, 0); way.set(0, 0, 0);
    for (let e = 0; e < 4; e += 1) {
      const w = W.getComponent(k, e); if (!w) continue; const it = ways[J.getComponent(k, e)]; a.fromBufferAttribute(p, k); c.fromBufferAttribute(n, k);
      if (it.core) { const t = (a.y - H0[1]) / (N0[1] - H0[1]), z = H0[2] + (N0[2] - H0[2]) * t, z1 = H1[2] + (N1[2] - H1[2]) * t; a.set(a.x * slim, H1[1] + (N1[1] - H1[1]) * Math.min(1, t) + Math.max(0, a.y - N0[1]) * 1, z1 + (a.z - z) * (a.y > N0[1] + 0.02 ? 1 : slim)); }
      else { a.sub(it.from).multiplyScalar(it.wide); const l = a.dot(it.along) * (it.stretch - 1); a.addScaledVector(it.along, l).applyQuaternion(it.turn).add(it.to); c.applyQuaternion(it.turn); }
      sum.addScaledVector(a, w); way.addScaledVector(c, w);
    }
    way.normalize(); out.set([sum.x, sum.y, sum.z], k * 3); turned.set([way.x, way.y, way.z], k * 3);
  }
  const g = new BufferGeometry(); for (const [k, one] of Object.entries(shape.attributes)) if (k !== "position" && k !== "normal") g.setAttribute(k, one); g.setAttribute("position", new BufferAttribute(out, 3)); g.setAttribute("normal", new BufferAttribute(turned, 3)); g.setIndex(shape.index); return g;
};
// How far off his own places the helmet of whoever wears it is.
const moved = (joints, figure) => { const k = figure.data.meta.bones.indexOf("neck01") * 6, J = figure.joints; return new Vector3(0, J[k + 1] - joints.neck01[1], J[k + 2] - joints.neck01[2]); };

const cloth = ({ skin, bumps, rough }, { plate, mark }, { dust, worn }) => {
  const m = new MeshStandardMaterial({ map: skin, normalMap: bumps, roughnessMap: rough, metalnessMap: rough, aoMap: rough, metalness: 1, roughness: 1, side: FrontSide }); m.normalScale = new Vector2(1, 1);
  m.onBeforeCompile = (s) => {
    skinned(s); Object.assign(s.uniforms, { plate: { value: new Color(plate) }, mark: { value: new Color(mark) }, dust: { value: new Color(dust) }, worn: { value: worn } });
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute vec4 _coat; varying vec2 vCoat;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvCoat = _coat.xy;");
    s.fragmentShader = s.fragmentShader.replace("void main() {", "uniform vec3 plate, mark, dust; uniform float worn; varying vec2 vCoat; float dusty = 0.;\nvoid main() {")
      .replace("#include <map_fragment>", "{ vec4 it = texture2D(map, vMapUv); diffuseColor.rgb = it.rgb * mix(vec3(1.), plate, vCoat.x) * mix(vec3(1.), mark, vCoat.y); float low = texture2D(normalMap, vMapUv).z; dusty = low < .5 ? clamp(low * 2.7 * worn, 0., 1.) : 0.; diffuseColor.rgb = mix(diffuseColor.rgb, dust * (.75 + .5 * dot(it.rgb, vec3(.333))), dusty * .72); }")
      .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, .95, dusty);").replace("#include <metalnessmap_fragment>", "#include <metalnessmap_fragment>\nmetalnessFactor *= 1. - dusty;")
      .replace("#include <normal_fragment_maps>", "vec3 bump = texture2D(normalMap, vNormalMapUv).xyz; float lit_ = smoothstep(.5, .56, bump.z); bump.xy = bump.xy * 2. - 1.; bump.z = sqrt(max(.02, 1. - dot(bump.xy, bump.xy))); normal = normalize(tbn * bump);")
      .replace("#include <emissivemap_fragment>", "totalEmissiveRadiance += texture2D(map, vMapUv).rgb * lit_ * 1.5;");
  };
  m.customProgramCacheKey = () => "suit"; return m;
};
const rest = new Matrix4(), laid = (person, geometry, material, shadow = true) => { const one = new SkinnedMesh(geometry, material); one.bind(person.skeleton, rest); one.frustumCulled = false; one.castShadow = shadow; one.receiveShadow = true; return one; };
const onBone = (g, bone) => { const many = g.attributes.position.count, at = new Uint8Array(many * 4), w = new Uint8Array(many * 4); for (let k = 0; k < many; k += 1) { at[k * 4] = bone; w[k * 4] = 255; } g.setAttribute("skinIndex", new BufferAttribute(at, 4)); g.setAttribute("skinWeight", new BufferAttribute(w, 4, true)); return g; };
const bent = (m, key) => { const was = m.onBeforeCompile; m.onBeforeCompile = (s, r) => { skinned(s); was?.call(m, s, r); }; m.customProgramCacheKey = () => `suit-${key}`; return m; };

// The glass: clear, with the light of the sky on it, and darker towards its edge.
const glass = (person, off, bone, much) => {
  const g = new SphereGeometry(1, 48, 32, Math.PI / 2 - 1.45, 2.9, Math.PI / 2 - 0.70, 1.5); g.rotateY(-Math.PI / 2); g.scale(BOWL.x + 0.005, BOWL.y + 0.005, BOWL.z + 0.005); g.translate(HEAD.x, HEAD.y + off.y, HEAD.z + off.z); g.computeVertexNormals();
  const m = bent(new MeshPhysicalMaterial({ color: "#20262b", roughness: 0.04, metalness: 0, transparent: true, opacity: much, depthWrite: false, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 1.7 }), "glass"), was = m.onBeforeCompile;
  m.onBeforeCompile = (s, r) => { was(s, r); s.fragmentShader = s.fragmentShader.replace("#include <opaque_fragment>", "{ float f = pow(1. - clamp(dot(normal, normalize(vViewPosition)), 0., 1.), 3.); float shine = max(outgoingLight.r, max(outgoingLight.g, outgoingLight.b)); diffuseColor.a = clamp(opacity + f * .55 + shine * .5, 0., 1.); }\n#include <opaque_fragment>"); };
  const one = laid(person, onBone(g, bone), m, false); one.renderOrder = 20; one.receiveShadow = false; return one;
};
// What closes the suit round the neck, below the glass.
const collar = (person, off, bone) => { const g = new LatheGeometry([[0.132, 0.012], [0.118, 0.006], [0.100, 0.012], [0.084, 0.022], [0.070, 0.026], [0.050, 0.010]].map(([r, y]) => new Vector2(r, y)), 40); g.rotateX(0.262); g.translate(0, 1.592 + off.y, 0.012 + off.z); return laid(person, onBone(g, bone), bent(new MeshStandardMaterial({ color: "#24272b", roughness: 0.95, side: DoubleSide }), "collar"), false); };
// A soft cap with what he hears by; it goes with the head, and hides whatever hair there is.
const cap = (person) => {
  const from = person.whole?.mesh || person.head, g = new BufferGeometry(); for (const k of ["position", "normal", "skinIndex", "skinWeight"]) g.setAttribute(k, from.geometry.attributes[k]); g.setIndex(from.geometry.index);
  const { bones } = person.figure.data.meta, at = bones.indexOf("head") * 6, J = person.figure.joints, [, ey, ez] = person.eyes.left, eye = new Vector3(0, J[at + 1] + ey, J[at + 2] + ez), m = bent(new MeshStandardMaterial({ color: "#2c2f33", roughness: 0.93, side: DoubleSide }), "cap"), was = m.onBeforeCompile;
  m.onBeforeCompile = (s, r) => {
    was(s, r); s.uniforms.eye = { value: eye }; s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vRest3;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvRest3 = position; transformed += normal * .0065;");
    s.fragmentShader = s.fragmentShader.replace("void main() {", "varying vec3 vRest3; uniform vec3 eye;\nvoid main() { vec3 q = vRest3 - eye; float high = q.y - .066 + 5.2 * q.x * q.x, back = -q.z - .062 - .12 * max(0., q.y), in_ = max(high, back); { vec2 k = max(vec2(.018) - vec2(-high, -back), 0.); in_ = max(max(high, back), length(max(vec2(high, back) + .018, 0.)) - .018); } if (in_ < 0. || q.y < -.135) discard;")
      .replace("#include <color_fragment>", "{ float side = abs(q.x) - .030 - .10 * max(0., q.y - .07), seam = smoothstep(.0014, .0003, abs(side)), hem = smoothstep(.0082, .0074, in_), roll = sin(clamp(in_ / .0082, 0., 1.) * 3.1416), knit = .5 + .5 * sin((q.x + q.y) * 2600.) * sin((q.x - q.y) * 2600.); diffuseColor.rgb *= .86 + .28 * knit; diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * 1.7, smoothstep(.0006, -.0006, side)); diffuseColor.rgb *= 1. - .55 * seam; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.052, .054, .058) * (.35 + 1.1 * roll), hem); }");
  };
  return { mesh: laid(person, g, m, false), eye };
};
const heard = (person, eye) => {
  const parts = [], bone = person.figure.data.meta.bones.indexOf("head"), side = person.mouth?.lobeL ? person.mouth.lobeL[0] : 0.075, dark = bent(new MeshStandardMaterial({ color: "#17191c", roughness: 0.6 }), "heard");
  for (const s of [-1, 1]) { const g = new SphereGeometry(1, 20, 14); g.scale(0.017, 0.030, 0.027); g.translate(s * (side + 0.010), eye.y - 0.012, eye.z - 0.098); parts.push(laid(person, onBone(g, bone), dark, false)); } return parts;
};

/** How somebody looks who wears one: { shape, look, dress }, as arms/people.js takes it. `own`: their own look, if they have one. */
export const suited = (row, base, { role = "worker", dust = "#8a5a42", worn = 0.7 } = {}, own = null) => {
  const who = row.drawn, them = own || newcomer(who, row.name, { age: row.age, family: row.family || "" }), wear = Object.fromEntries(Object.keys(them.look.wear || {}).map((k) => [k, "none"])), as = ROLES[role] || ROLES.worker;
  return {
    shape: { ...SHAPE[who], age: them.shape?.age ?? row.age }, look: { ...them.look, hair: "none", wear: { ...wear, under: who === "him" ? "trunks" : "bra" } },
    async dress(person) {
      const it = await fetched(base), { figure } = person, { bones } = figure.data.meta, core = bones.indexOf(CORE), off = moved(it.joints, figure), g = fitted(it.shape, it.joints, bones, figure);
      if (as.without.length) { const ix = it.shape.index.array, out = []; for (const [name, from, many] of it.parts) if (!as.without.includes(name)) for (let k = from; k < from + many; k += 1) out.push(ix[k]); g.setIndex(out); }
      const { mesh: hood, eye } = cap(person), all = [laid(person, g, cloth(it, as, { dust, worn })), collar(person, off, core), hood, ...heard(person, eye), glass(person, off, core, as.glass)]; for (const one of all) person.root.add(one);
      person.bodySkin.visible = false; for (const one of Object.values(person.worn)) if (one?.mesh) one.mesh.visible = false; person.root.position.y = SOLE;
      const dispose = person.dispose.bind(person); person.dispose = () => { for (const one of all) { one.geometry.dispose(); one.material.dispose(); } dispose(); givenUp(); };
    },
  };
};
