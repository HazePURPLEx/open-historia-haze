/*! Open Historia — the throne and the crown in the hall of the government © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The owner's own models, made light by scripts/space-age/regalia/light.py. walk/seatInside.js says where they stand.
import { FrontSide, LOD, Matrix4, Mesh, MeshStandardMaterial, NoColorSpace, Object3D, SRGBColorSpace, TextureLoader, Vector2 } from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

const BASE = import.meta.env?.BASE_URL || "/", n2 = (x) => Number(x).toFixed(2);
// Indoors neither the Sun nor the sky lights them, but the hall's own lamps ([x, y, z, how strong] in its metres) and the daylight that comes in through the doors, and in what is smooth the hall shows again: bright rings above, the doors before it, dark clay beside.
const madeOf = (pictures, { lamps: LAMPS, all, into }) => {
  const [skin, bumps, rough] = pictures, m = new MeshStandardMaterial({ map: skin, normalMap: bumps, roughnessMap: rough, metalnessMap: rough, metalness: 1, roughness: 1, side: FrontSide, normalScale: new Vector2(1, -1) });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { lamps: all.lamps, indoors: all.indoors, into: { value: into } });
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vRoom;uniform mat4 into;").replace("#include <project_vertex>", "#include <project_vertex>\nvRoom=(into*modelMatrix*vec4(position,1.)).xyz;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vRoom;uniform float lamps,indoors;uniform mat4 into;").replace("#include <lights_fragment_end>", `#include <lights_fragment_end>
      { vec3 n=normalize(mat3(into)*inverseTransformDirection(normal,viewMatrix)),v=normalize(mat3(into)*inverseTransformDirection(geometryViewDir,viewMatrix)),warm=vec3(1.,.80,.56)*(.95+lamps*.55),day=vec3(.95,1.,1.05)*indoors*3.6,base=diffuseColor.rgb*(1.-metalnessFactor),spec=mix(vec3(.045),diffuseColor.rgb,metalnessFactor),r=reflect(-v,n);
        float rough_=max(roughnessFactor,.08),gloss=exp2(10.*(1.-rough_)+1.),fr=pow(1.-max(0.,dot(n,v)),5.)*(1.-rough_); vec3 soft=warm*(.20+.10*n.y)+day*.05*(.6+.4*n.z),shine=vec3(0.);
        ${LAMPS.map(([x, y, z, much = 1]) => `{vec3 l=vec3(${n2(x)},${n2(y)},${n2(z)})-vRoom;float d=length(l);l/=d;soft+=warm*max(0.,dot(n,l))*${n2(0.62 * much)}/(.4+d*d*.35);shine+=warm*pow(max(0.,dot(n,normalize(l+v))),gloss)*(gloss+2.)*${n2(0.10 * much)}/(.4+d*d*.5);}`).join("")}
        // (What it mirrors, softer the duller it is.)
        float edge=.06+.5*rough_,up=smoothstep(.1-edge,.75+edge,r.y),front=smoothstep(.55-edge,.95+edge*.3,r.z)*smoothstep(-.25-edge,.05,r.y); vec3 hall=warm*mix(.10,.62,up)*(.75+.25*sin(r.x*9.+r.y*4.)*(1.-rough_))+day*.38*front+warm*.10;
        reflectedLight.directDiffuse=vec3(0.);reflectedLight.directSpecular=vec3(0.);reflectedLight.indirectDiffuse=base*soft;reflectedLight.indirectSpecular=min(vec3(5.),(spec+fr*.5)*(hall+shine)); }`);
  };
  m.customProgramCacheKey = () => `regalia-${JSON.stringify(LAMPS)}`; return m;
};
const fetched = async (name) => { const pictures = new TextureLoader(), open = (what, space) => pictures.loadAsync(`${BASE}space-age/regalia/${name}-${what}.webp`).then((t) => { t.colorSpace = space; t.anisotropy = 8; t.flipY = false; return t; }); const [{ scene }, ...all] = await Promise.all([new GLTFLoader().loadAsync(`${BASE}space-age/regalia/${name}.glb`), open("skin", SRGBColorSpace), open("bumps", NoColorSpace), open("rough", NoColorSpace)]); let shape = null; scene.traverse((one) => { if (one.isMesh) { shape = one.geometry; one.material.dispose(); } }); return { shape, pictures: all }; };
/** `stands`: [{ name: "throne" | "crown", at, turn, reach }] in the hall's metres, `reach`: from how far off it is drawn, `own`: lamps for it alone; `place`: the hall's own place in the town; `lamps`: its lamps; `all`: the town's uniforms. Gives { meshes, dispose }, and each is there as soon as its files are. */
export const regalia = (stands, { place, lamps, all }) => {
  const into = place.clone().invert(), held = []; let gone = false;
  const meshes = stands.map(({ name, at, turn = 0, reach, own = [] }) => {
    const box = new LOD(); box.applyMatrix4(place.clone().multiply(new Matrix4().makeRotationY(turn).setPosition(...at))); box.addLevel(new Object3D(), 0).addLevel(new Object3D(), reach);
    fetched(name).then(({ shape, pictures }) => { const owned = [shape, ...pictures]; if (gone) { owned.forEach((one) => one.dispose()); return; } const m = madeOf(pictures, { lamps: [...lamps, ...own], all, into }); held.push(...owned, m); box.levels[0].object.add(new Mesh(shape, m)); }).catch((error) => console.warn(`The ${name} didn't come`, error)); return box;
  });
  return { meshes, dispose() { gone = true; for (const one of held) one.dispose(); for (const one of meshes) one.removeFromParent(); } };
};
