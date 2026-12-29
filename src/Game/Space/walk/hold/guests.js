/*! Open Historia — the owner's own models in the canyon city of the Hurn: the floor of the ring, the stones at the landing, the fire in the Great Hold and the red tree © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// scripts/space-age/hold/guests.mjs made them light. Each keeps its own pictures, but takes the light, the dust and the two shadows of this canyon, and rock or iron of the canyon's own up close, where its pictures would be blurred.
import { BufferAttribute, BufferGeometry, Color, DoubleSide, InstancedMesh, Matrix4, Mesh, MeshDepthMaterial, MeshStandardMaterial, Quaternion, RGBADepthPacking, SRGBColorSpace, TextureLoader, Vector3 } from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { FAR, SKY } from "../air.js";
import { FIRE, SUNS } from "./look.js";
import { marks } from "./marks.js";
import { axis, GATE, HOLD, RING, STONES, TREE } from "./plan.js";

const BASE = `${import.meta.env?.BASE_URL || "/"}space-age/hold/`, NAMES = ["circle", "monolith", "heart", "tree"]; let made = null, coming = null;
/** Fetches them, once. The city stands without them too: then the ring has sand for a floor. */
export const guestsReady = () => {
  coming ??= Promise.all([...NAMES.map((name) => new GLTFLoader().loadAsync(`${BASE}${name}.glb`)), new TextureLoader().loadAsync(`${BASE}spray.webp`), fetch(`${BASE}tree.bin`).then((answer) => { if (!answer.ok) throw new Error(`tree.bin: ${answer.status}`); return answer.arrayBuffer(); })])
    .then((all) => { made = { spray: all[4], sprays: new Int16Array(all[5]) }; NAMES.forEach((name, n) => { const { scene } = all[n]; let one = null; scene.updateMatrixWorld(true); scene.traverse((mesh) => { if (mesh.isMesh) one ||= mesh; }); made[name] = { net: one.geometry.clone().applyMatrix4(one.matrixWorld), skin: one.material }; }); made.spray.colorSpace = SRGBColorSpace; made.spray.anisotropy = 4; return true; })
    .catch((error) => { console.warn("The models of the Hurn's city didn't come", error); coming = null; return false; }); return coming;
};
/** What each is worked with: `close`, GLSL that goes on over its own colour (`diffuseColor`), glow (`totalEmissiveRadiance`) and `rock_`, how light the canyon's rock is there. */
const dressed = (all, skin, close, { leaves = false } = {}) => {
  const m = skin; m.envMapIntensity = 0.8; m.metalness *= 0.25; m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, all, marks);
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vAt,vOut;").replace("#include <project_vertex>", "#include <project_vertex>\n{vec4 q=vec4(transformed,1.);vec3 n=objectNormal;\n#ifdef USE_INSTANCING\nq=instanceMatrix*q;n=mat3(instanceMatrix)*n;\n#endif\nvAt=(modelMatrix*q).xyz;vOut=normalize(mat3(modelMatrix)*n);}");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\nvarying vec3 vAt,vOut;uniform sampler2D grain,rockSkin,cracks;uniform float forge;\n${SKY}${FAR}`).replace("#include <lights_fragment_begin>", SUNS)
      .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>\n{vec3 w_=abs(vOut);w_*=w_;vec3 r_=texture2D(rockSkin,vAt.zy/2.1).rgb*w_.x+texture2D(rockSkin,vAt.xz/2.1).rgb*w_.y+texture2D(rockSkin,vAt.xy/2.1).rgb*w_.z;float rock_=dot(r_*r_,vec3(.3,.55,.15))/.16;${close}}`)
      .replace("#include <aomap_fragment>", "reflectedLight.indirectDiffuse*=.72;reflectedLight.indirectSpecular*=.5;").replace("#include <opaque_fragment>", "outgoingLight=seenFar(outgoingLight,vAt,cameraPosition);\n#include <opaque_fragment>");
    if (leaves) s.fragmentShader = s.fragmentShader.replace("#include <normal_fragment_begin>", "vec3 normal=normalize(vNormal),nonPerturbedNormal=normal;");
  }; m.customProgramCacheKey = () => `hold-guest-${close.length}-${leaves}`; return m;
};
const put = ({ x, y = 0, z, turn = 0, s = 1, tall = 1 }) => new Matrix4().makeRotationY(-turn).scale(new Vector3(s, s * tall, s)).setPosition(x, y, z);
/** Adds them to the scene, if they have come: { floor: whether the ring has its floor, walls: [[net, matrix]] to walk against, dispose() }. */
export const addGuests = (scene, all) => {
  if (!made) return { floor: false, walls: [], dispose() {} }; const held = [], walls = [], stand = (net, skin, at, solid = false) => { const mesh = new Mesh(net, skin); mesh.applyMatrix4(at); mesh.castShadow = mesh.receiveShadow = true; scene.add(mesh); held.push(mesh, skin); if (solid) walls.push([net, at]); return mesh; };
  // (Its own light is painted: brighter where it is orange, and it breathes slowly.)
  const EMBER = `float hot_=smoothstep(.10,.55,diffuseColor.r-diffuseColor.b*1.4),slow_=.75+.45*texture2D(grain,vAt.xz*.02+vec2(vAt.y*.03,-seconds*.008)).r;`;
  stand(made.circle.net, dressed(all, made.circle.skin.clone(), `${EMBER}totalEmissiveRadiance=${FIRE}*(.10+.9*hot_)*hot_*1.3*slow_*forge+vec3(1.3,.36,.05)*hot_*hot_*forge;diffuseColor.rgb*=(1.-.8*hot_)*(.45+.75*rock_)*1.5;`), put({ x: axis(RING.z), y: -2.4 - 0.137 * 17.7 * 0.5, z: RING.z, s: 17.7, tall: 0.5, turn: 0.6 }));
  const stone = dressed(all, made.monolith.skin.clone(), `${EMBER}totalEmissiveRadiance=${FIRE}*hot_*1.25*slow_*forge+vec3(.9,.22,.03)*hot_*hot_*forge;diffuseColor.rgb*=(1.-.8*hot_)*(.35+.8*rock_)*1.3;`); for (const one of STONES) stand(made.monolith.net, stone, put({ ...one, y: 0.94 * one.s * one.tall }), true);
  stand(made.heart.net, dressed(all, made.heart.skin.clone(), `${EMBER}totalEmissiveRadiance=${FIRE}*hot_*2.4*slow_*forge+vec3(1.6,.45,.07)*hot_*hot_*forge;totalEmissiveRadiance+=${FIRE}*.035*rock_*(.4+.6*max(0.,vOut.z))*smoothstep(13.,5.,vAt.y)*forge;diffuseColor.rgb*=(1.-.8*hot_)*(.25+.75*rock_)*.8;`), put({ x: axis(HOLD), y: GATE.foot + 0.33 * 10.6, z: HOLD - 13 - 46, s: 10.6, turn: 0 }));
  // The tree: its wood, and its foliage as sprays of leaves that let the sun through.
  const at = put({ ...TREE, y: 0.80 * TREE.s }); stand(made.tree.net, dressed(all, made.tree.skin.clone(), `${EMBER}hot_*=smoothstep(.12,.3,diffuseColor.g);float drop_=smoothstep(.10,.2,diffuseColor.r-diffuseColor.g)*(1.-hot_);totalEmissiveRadiance+=${FIRE}*hot_*.9*slow_*forge+vec3(.5,.05,.03)*drop_*.4;diffuseColor.rgb*=mix((.35+.85*rock_)*vec3(.75,.62,.55),vec3(1.),drop_);`), at, true);
  const many = made.sprays.length / 8, card = new BufferGeometry(), corners = [], flat = [], own = [], order = []; for (let k = 0; k < 2; k += 1) { const lean = k ? 0.9 : 0; for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { corners.push(u * 0.5, v * 0.5 * Math.sin(lean) * (k ? 1 : 0), v * 0.5 * Math.cos(lean)); flat.push(0, 1, 0); own.push(u * 0.5 + 0.5, v * 0.5 + 0.5); } order.push(k * 4, k * 4 + 2, k * 4 + 1, k * 4, k * 4 + 3, k * 4 + 2); } for (const [name, row, size] of [["position", corners, 3], ["normal", flat, 3], ["uv", own, 2]]) card.setAttribute(name, new BufferAttribute(Float32Array.from(row), size)); card.setIndex(order);
  const leaf = dressed(all, new MeshStandardMaterial({ map: made.spray, alphaTest: 0.42, side: DoubleSide, roughness: 0.62 }), "float back_=pow(max(0.,dot(normalize(vAt-cameraPosition),toSun)),2.);totalEmissiveRadiance+=diffuseColor.rgb*sunTint*(.9+3.*back_)*airy.y;diffuseColor.rgb*=1.7;", { leaves: true }), foliage = new InstancedMesh(card, leaf, many), up = new Vector3(0, 1, 0), look = new Vector3(), turn = new Quaternion(), spin = new Quaternion(), one = new Matrix4(), tone = new Color();
  for (let n = 0; n < many; n += 1) { const [x, y, z, nx, ny, nz, size, luck] = Array.from(made.sprays.subarray(n * 8, n * 8 + 8), (v) => v / 32767); look.set(nx, ny * 0.6 + 0.75, nz).normalize(); turn.setFromUnitVectors(up, look).multiply(spin.setFromAxisAngle(up, luck * 40)); one.compose(new Vector3(x, y, z), turn, look.setScalar(size * 0.135)); foliage.setMatrixAt(n, one); foliage.setColorAt(n, tone.setScalar(0.6 + 0.6 * Math.abs(luck))); }
  foliage.applyMatrix4(at); foliage.castShadow = foliage.receiveShadow = true; foliage.customDepthMaterial = new MeshDepthMaterial({ depthPacking: RGBADepthPacking, map: made.spray, alphaTest: 0.42, side: DoubleSide }); foliage.computeBoundingSphere(); scene.add(foliage); held.push(foliage, card, leaf, foliage.customDepthMaterial);
  return { floor: true, walls, dispose() { for (const thing of held) { thing.removeFromParent?.(); thing.dispose?.(); } } };
};
