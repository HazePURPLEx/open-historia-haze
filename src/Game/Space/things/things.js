/*! Open Historia — a thing one can hold, as it is drawn: in the hand, in a shop, in a chest or on a shelf at home © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What it is and does stands in runtime/space/age/things.js, under the same id; its shape is baked by scripts/space-age/things. In metres, standing on its middle.
import { Box3, Color, Group, LOD, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, Vector3 } from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";

/** The things that have a shape. `glow`: what burns in it, and how brightly. `held`: `grip`: what a closed hand closes round, in its own metres; `fist`: how the hand is turned; `lies`: how the thing is. */
export const SHAPED = Object.freeze({
  "eighth-cup": { held: { grip: [0, 0.047, 0], fist: [0.12, 0.1, 0.1], lies: [0, 2.5, 0.06] } },
  "divers-lamp": { glow: { color: "#fff3d8", edge: "#ffb562", bright: 3.2 }, held: { grip: [0, 0.2284, 0.0109], fist: [0.62, 0.12, Math.PI / 2], lies: [0, -0.25, 0] } },
  "captains-keys": { held: { grip: [0.0146, 0.0042, -0.0274], fist: [0.62, 0.12, Math.PI / 2], lies: [Math.PI / 2, 0, 0] } },
});
export const isShaped = (id) => Object.hasOwn(SHAPED, id);

// Mother of pearl: under a thin clear skin the colour changes with where one looks from. (The baked picture holds its lines, cracks and stains.)
const pearly = (m) => {
  m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace("#include <normal_fragment_maps>", "#include <normal_fragment_maps>\n{float f_=abs(dot(normal,normalize(vViewPosition)));vec3 film_=.5+.5*cos(6.2832*(f_*1.35+diffuseColor.g*2.2+vec3(0.,.36,.68)));float clean_=smoothstep(.30,.62,diffuseColor.b);diffuseColor.rgb*=mix(vec3(1.),mix(vec3(.80),vec3(1.12),film_),clean_*(1.-.45*f_));diffuseColor.rgb+=film_*pow(1.-f_,3.)*.10*clean_;}"); };
  m.customProgramCacheKey = () => "thing-pearl"; return m;
};
// Thick glass without a drawing of what lies behind it (that would cost a second picture of the whole street): clear in the middle, and what it mirrors covers what is behind.
const glassy = () => {
  const m = new MeshPhysicalMaterial({ color: "#e3f4ef", roughness: 0.05, metalness: 0, transparent: true, opacity: 0.07, depthWrite: false, ior: 1.52, specularIntensity: 1 });
  m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace("#include <opaque_fragment>", "float shine_=max(reflectedLight.directSpecular.r+reflectedLight.indirectSpecular.r,reflectedLight.directSpecular.g+reflectedLight.indirectSpecular.g);float rim_=pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);diffuseColor.a=clamp(opacity+shine_+rim_*.35,0.,1.);outgoingLight=(outgoingLight+vec3(.35,.42,.40)*rim_*.12)/max(diffuseColor.a,.02)*max(diffuseColor.a,.02);\n#include <opaque_fragment>"); }; m.customProgramCacheKey = () => "thing-glass"; return m;
};

// What burns: brightest in its middle, and warmer towards its edge.
const burning = ({ color, edge, bright }) => { const m = new MeshBasicMaterial({ color: new Color(color).multiplyScalar(bright), toneMapped: false }); m.onBeforeCompile = (s) => { s.uniforms.edge = { value: new Color(edge).multiplyScalar(bright * 0.32) }; s.vertexShader = `varying float face_;\n${s.vertexShader.replace("#include <project_vertex>", "#include <project_vertex>\nface_=abs(dot(normalize(normalMatrix*normal),normalize(-mvPosition.xyz)));")}`; s.fragmentShader = `varying float face_;uniform vec3 edge;\n${s.fragmentShader.replace("#include <opaque_fragment>", "outgoingLight=mix(edge,outgoingLight,face_*face_);\n#include <opaque_fragment>")}`; }; m.customProgramCacheKey = () => "thing-glow"; return m; };

const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder), files = new Map();
const fetched = (id, from) => { if (!files.has(id)) files.set(id, loader.loadAsync(`${from}${id}.glb`).then(({ scene }) => {
  scene.updateMatrixWorld(true); const parts = []; scene.traverse((one) => { if (!one.isMesh) return; const { geometry } = one, skin = one.material.name, far = [one.name, one.parent.name].includes(`${skin}-far`); parts.push({ skin, far, geometry, place: one.matrixWorld.clone(), material: skin === "pearl" ? pearly(one.material) : skin === "glass" ? glassy() : skin === "glow" ? burning(SHAPED[id].glow) : one.material }); });
  const box = new Box3(); for (const { geometry, place } of parts) { geometry.computeBoundingBox(); box.union(geometry.boundingBox.clone().applyMatrix4(place)); } return { parts, size: box.getSize(new Vector3()) };
}).catch((problem) => { files.delete(id); throw problem; })); return files.get(id); };

// From how far off somebody no longer sees that it has a tenth of its triangles, for something as large as a hand.
const FAR = 1.8;
/** { group, size: [w, h, d], materials }. All of a kind share one shape and one set of pictures. `fit(material)`: called once for each material, so that it takes the light of the place it is in (made/look.js `fitted`). */
export const createThing = async (id, { from = "/space-age/things/", fit } = {}) => {
  if (!isShaped(id)) return null; const { parts, size } = await fetched(id, from), group = new Group(), steps = new LOD(); group.name = id; group.add(steps);
  for (const far of [false, true]) {
    const all = new Group(); steps.addLevel(all, far ? FAR : 0, 0.1);
    for (const { skin, geometry, place, material } of parts.filter((one) => one.far === far)) { if (fit && !material.userData.fittedHere) { material.userData.fittedHere = true; fit(material); } const mesh = new Mesh(geometry, material); mesh.name = skin; mesh.applyMatrix4(place); mesh.castShadow = mesh.receiveShadow = skin === "solid" || skin === "pearl"; if (skin === "glass") mesh.renderOrder = 5; all.add(mesh); }
  }
  return { group, size: size.toArray(), materials: [...new Set(parts.map(({ material }) => material))] };
};
