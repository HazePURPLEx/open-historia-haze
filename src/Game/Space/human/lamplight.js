/*! Open Historia — pools of light under lamps, for rooms, halls and streets © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Up to eight lamps worked out in the material itself, by three.js's own way of lighting: no light of the scene, no shadow of their own (`shaded`: they are kept back where the scene's one shadow lies).
// A pool shines down from a lamp, warm in the middle and gone at its rim; anything that burns shines all round. With no lamps set the shader is as it was.
//
//   const light = createLamplight([{ at: [x, y, z], colour: [1, .86, .66], reach: 26 }, { at, colour, reach, round: true }]);   where they are drawn, in the scene's own units
//   light.on(material)          any MeshStandardMaterial;  light.over(scene)   every one in it that hasn't it yet
//   light.set(list)             other lamps, at any time;  colour may be over 1 for a strong one
//   lampsInto(shader, uniforms) for a material that is written over already (walk/stuff.js): once, in its onBeforeCompile
import { AdditiveBlending, BufferAttribute, CylinderGeometry, DoubleSide, Mesh, ShaderMaterial, Vector4 } from "three";

export const MOST_LAMPS = 8;
const many = () => Array.from({ length: MOST_LAMPS }, () => new Vector4());
/** Uniforms, and `set(list)`. `down`: which way a lamp shines, straight down if it isn't said (a street that bends has its own). `spread`: how far a pool goes to the side, as a part of how far it falls. */
export const lampUniforms = () => ({ lampAt: { value: many() }, lampHue: { value: many() }, lampDown: { value: many() }, lampMany: { value: 0 } });
export const setLamps = (its, list = []) => {
  list.slice(0, MOST_LAMPS).forEach(({ at, colour, reach, round = false, down = [0, -1, 0], spread = 0.55 }, n) => { its.lampAt.value[n].set(...at, reach); its.lampHue.value[n].set(...colour, round ? 0 : 1); its.lampDown.value[n].set(...down, spread); });
  its.lampMany.value = Math.min(MOST_LAMPS, list.length); return its;
};

const HEAD = `uniform vec4 lampAt[${MOST_LAMPS}],lampHue[${MOST_LAMPS}],lampDown[${MOST_LAMPS}];uniform int lampMany;`;
// (All of it as the eye has it, as three.js's own lamps are. A pool: full to half of its spread, then softly out.)
const BODY = (shaded) => `
{float kept=${shaded ? "mix(.22,1.,getShadowMask())" : "1."};
for(int n=0;n<${MOST_LAMPS};n++){if(n>=lampMany)break;vec4 its=lampAt[n],hue=lampHue[n],way=lampDown[n];vec3 to=(viewMatrix*vec4(its.xyz,1.)).xyz+vViewPosition;float far=length(to),part=far/its.w;if(part>=1.)continue;to/=far;
float gone=1.-part*part*part*part;gone*=gone;float strong=gone;if(hue.w>.5){vec3 down=normalize((viewMatrix*vec4(way.xyz,0.)).xyz);float straight=max(1e-3,-dot(to,down)),side=sqrt(max(0.,1.-straight*straight))/straight;strong*=smoothstep(way.w,way.w*.3,side)*step(0.,-dot(to,down))*kept;}else strong*=1./(1.+part*part*22.);
if(strong<.002)continue;IncidentLight its_;its_.color=hue.rgb*strong*PI;its_.direction=to;its_.visible=true;RE_Direct(its_,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight);}}
`;
/** Puts them into a shader that three.js is about to make. */
export const lampsInto = (shader, uniforms, { shaded = false } = {}) => {
  Object.assign(shader.uniforms, uniforms); const swap = (from, to) => { if (!shader.fragmentShader.includes(from)) throw new Error(`Lamplight: three.js has no ${from} here`); shader.fragmentShader = shader.fragmentShader.replace(from, to); };
  swap("void main() {", `${HEAD}\n${shaded ? "#include <shadowmask_pars_fragment>\n" : ""}void main() {`); swap("#include <lights_fragment_end>", `#include <lights_fragment_end>${BODY(shaded)}`);
};
export const createLamplight = (list = [], { shaded = false } = {}) => {
  const uniforms = setLamps(lampUniforms(), list), had = new WeakSet();
  const on = (material) => {
    if (!material?.isMeshStandardMaterial || had.has(material)) return material; had.add(material); const before = material.onBeforeCompile, key = material.customProgramCacheKey();
    material.onBeforeCompile = (shader, renderer) => { before.call(material, shader, renderer); lampsInto(shader, uniforms, { shaded }); }; material.customProgramCacheKey = () => `${key}-lamps${shaded ? "-shaded" : ""}`; material.needsUpdate = true; return material;
  };
  return { uniforms, on, set: (rows) => { setLamps(uniforms, rows); }, over: (scene) => scene.traverse((mesh) => { for (const one of [mesh.material].flat()) if (one) on(one); }) };
};

// Dust in the air under the pools: a faint shaft from each lamp to the floor, all of them one mesh. `long`: how far they fall; `much`: how thick the air is; `hue`: the colour of their light.
export const shaftsOf = (list, { long, much = 0.05, hue = [1, 0.86, 0.66] } = {}) => {
  const place = [], out = [], down = [];
  for (const { at: [x, y, z], spread = 0.55 } of list) { const one = new CylinderGeometry(0.55, Math.max(0.6, long * spread * 0.8), long, 40, 1, true).toNonIndexed(), p = one.attributes.position, n = one.attributes.normal; for (let k = 0; k < p.count; k += 1) { place.push(x + p.getX(k), y - long / 2 + p.getY(k), z + p.getZ(k)); out.push(n.getX(k), n.getY(k), n.getZ(k)); down.push(0.5 - p.getY(k) / long); } one.dispose(); }
  const shape = new CylinderGeometry(); shape.deleteAttribute("uv"); shape.setIndex(null); shape.clearGroups(); shape.setAttribute("position", new BufferAttribute(Float32Array.from(place), 3)); shape.setAttribute("normal", new BufferAttribute(Float32Array.from(out), 3)); shape.setAttribute("fall", new BufferAttribute(Float32Array.from(down), 1));
  const stuff = new ShaderMaterial({ transparent: true, depthWrite: false, side: DoubleSide, blending: AdditiveBlending, uniforms: { much: { value: much }, hue: { value: hue } }, vertexShader: "attribute float fall;varying vec3 p,n;varying float f;void main(){vec4 w=modelMatrix*vec4(position,1.);p=w.xyz;n=normalize(mat3(modelMatrix)*normal);f=fall;gl_Position=projectionMatrix*viewMatrix*w;}", fragmentShader: "uniform float much;uniform vec3 hue;varying vec3 p,n;varying float f;void main(){float side=abs(dot(normalize(n),normalize(cameraPosition-p)));gl_FragColor=vec4(hue*much*side*side*side*(1.-f)*(1.-f)*smoothstep(0.,.04,f),1.);}" });
  const mesh = new Mesh(shape, stuff); mesh.frustumCulled = false; mesh.renderOrder = 4; return mesh;
};
