/*! Open Historia — made worlds: the soldiers in the trial street of the Ordin © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The owner's "Steel Sentinel", black, made able to walk by scripts/space-age/ordin/corner/soldier.py. All take the same step at the same moment, so one body moves its bones and is drawn many times. The suits in the armoury's window are the same body, standing still.
import { AnimationMixer, BufferAttribute, Frustum, Group, InstancedBufferAttribute, InstancedBufferGeometry, Matrix4, Mesh, Sphere, Vector3 } from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { lineOf } from "../city.js";
import { fitted } from "../look.js";
import { aside } from "./ordinFolk.js";
import { ROUND } from "./ordinPlan.js";

const FILES = ["sentinel", "sentinel-mid", "sentinel-low", "sentinel-far"], FAR = [6, 24, 70, 400], MOST = 24, PACE = 1.22;
/** Files of four, so many metres from one to the next, and where on their way each file begins (0 to 1). */
export const FILE = Object.freeze({ deep: 4, step: 2.1, begin: Object.freeze([0.293, 0.47, 0.735]) });
/** Where they are at a time: put(x, z, turn) for each. */
export const marching = (line, seconds, put) => { const p = [0, 0, 0, 0]; for (const from of FILE.begin) for (let n = 0; n < FILE.deep; n += 1) { const s = (((from * line.long + seconds * PACE - n * FILE.step) % line.long) + line.long) % line.long; line.at(s, p); put(p[0], p[2], p[3]); } };
// (Each of them stands at `spot`: x, y, z and its turn. Set down before the camera, the shadow and the air look at it.)
const placed = (material) => { const was = material.onBeforeCompile; material.onBeforeCompile = (s, r) => { was?.call(material, s, r); s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute vec4 spot;").replace("#include <defaultnormal_vertex>", "float ca_=cos(spot.w),sa_=sin(spot.w);objectNormal=vec3(ca_*objectNormal.x-sa_*objectNormal.z,objectNormal.y,sa_*objectNormal.x+ca_*objectNormal.z);\n#include <defaultnormal_vertex>").replace("#include <project_vertex>", "transformed=vec3(ca_*transformed.x-sa_*transformed.z,transformed.y,sa_*transformed.x+ca_*transformed.z)+spot.xyz;\n#include <project_vertex>"); }; const key = `ordin-${material.type}-${material.flatShading}`; material.customProgramCacheKey = () => key; return material; };
// (What their armour mirrors: the lit window on one side, the tram on the other, as the corner of the armoury photographed them (ordinCorner.js). Plates that are as smooth as wet paint.)
const mirrored = (material, seen) => { const was = material.onBeforeCompile, key = material.customProgramCacheKey(); material.onBeforeCompile = (s, r) => { was.call(material, s, r); s.uniforms.cornerSeen = seen; s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nuniform highp samplerCube cornerSeen;vec3 cornerAt(vec3 r,float lod){vec3 c=textureLod(cornerSeen,normalize(r),lod).rgb;return c/max(1.-.4*max(c.r,max(c.g,c.b)),.02);}").replace("#include <lights_fragment_end>", `#include <lights_fragment_end>
{vec3 n_=inverseTransformDirection(normal,viewMatrix),v_=normalize(mw_at-cameraPosition),r_=reflect(v_,n_);float h_=clamp(material.roughness*.5+.50,.58,1.),e_=pow(1.-clamp(-dot(n_,v_),0.,1.),5.);reflectedLight.indirectDiffuse+=(material.diffuseColor*1.6+.012)*cornerAt(n_,6.)*1.3;reflectedLight.indirectSpecular+=cornerAt(r_,h_*(1.9-.9*h_)*5.6)*(min(max(material.specularColor,vec3(.05)),vec3(.35))*1.2+e_*(1.-h_)*.6);}`); }; material.customProgramCacheKey = () => `${key}-mirrored`; };
const many = (net) => { const g = new InstancedBufferGeometry(); for (const [name, row] of Object.entries(net.attributes)) g.setAttribute(name, row); g.setIndex(net.index); if (!g.attributes.normal) g.computeVertexNormals(); const spots = new InstancedBufferAttribute(new Float32Array(MOST * 4), 4); g.setAttribute("spot", spots); g.instanceCount = 0; return { g, spots }; };
/** `base`: where the game's files lie; `still`: [[x, y, z, turn], …], those that stand: in the window, at the counter. */
export const loadSoldiers = async ({ made, base, still: stood, seen: lit }) => {
  const loader = new GLTFLoader(), bodies = await Promise.all(FILES.map((file) => loader.loadAsync(`${base}space-age/made/street/ordin/${file}.glb`))), held = [], line = lineOf(ROUND.map(([x, z]) => [x, 0, z])), seen = new Frustum(), both = new Matrix4(), ball = new Sphere(new Vector3(), 2.6), out = new Group(); made.scene.add(out);
  // (`turned`: the bodies look to +z as they come out of their files.)
  const levels = bodies.map(({ scene, animations }, k) => {
    let mesh = null; scene.traverse((one) => { if (one.isSkinnedMesh) mesh ||= one; }); const mixer = new AnimationMixer(scene), clip = (name) => mixer.clipAction(animations.find((one) => one.name.startsWith(name))), skin = mesh.material;
    // First as it stands, and as it takes what is handed to it, its bones left out: those never move.
    const stillAs = (name) => { mixer.stopAllAction(); clip(name).play(); mixer.update(0.1); scene.updateMatrixWorld(true); const at = mesh.geometry.attributes.position, flat = new Float32Array(at.count * 3), v = new Vector3(); for (let n = 0; n < at.count; n += 1) { mesh.getVertexPosition(n, v).applyMatrix4(mesh.matrixWorld); flat.set([v.x, v.y, v.z], n * 3); } const still = mesh.geometry.clone(); still.setAttribute("position", new BufferAttribute(flat, 3)); for (const one of ["skinIndex", "skinWeight"]) still.deleteAttribute(one); still.computeVertexNormals(); mixer.stopAllAction(); return still; }, poses = { stand: stillAs("stand"), gives: stillAs("gives") };
    const walk = clip("walk"); walk.play(); const steps = many(mesh.geometry), stands = Object.fromEntries(Object.entries(poses).map(([name, net]) => [name, many(net)])), look = placed(skin.clone()), calm = placed(skin.clone()); for (const one of [look, calm]) { fitted(one, made.all); mirrored(one, lit); held.push(one); } held.push(steps.g, ...Object.values(stands).map((one) => one.g), ...Object.values(poses));
    mesh.geometry = steps.g; mesh.material = look; for (const one of Object.values(stands)) one.mesh = new Mesh(one.g, calm); const suits = Object.values(stands).map((one) => one.mesh); for (const one of [mesh, ...suits]) { one.frustumCulled = false; one.castShadow = false; one.receiveShadow = true; one.userData.what = "soldiers"; } out.add(scene, ...suits); return { scene, mixer, long: walk.getClip().duration, steps, ...stands };
  });
  return {
    count: FILE.begin.length * FILE.deep, line,
    /** Before every picture. */
    look(camera, seconds) {
      const { x, y, z } = camera.position, [a, b, c] = [0, 1, 2].map(() => levels.map(() => 0)); both.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse.copy(camera.matrixWorld).invert()); seen.setFromProjectionMatrix(both);
      // (Seen too if only the ground shows them: the ball reaches down as far as up.)
      const put = (which, count) => (px, py, pz, turn) => { const far = Math.hypot(px - x, y - 1.3, pz - z), k = FAR.findIndex((to) => far < to); if (k < 0 || count[k] >= MOST) return; ball.center.set(px, 1.3, pz); ball.radius = 2.6; let in_ = seen.intersectsSphere(ball); if (!in_) { ball.center.y = -1.3; in_ = seen.intersectsSphere(ball); } if (!in_) return; const t = turn + Math.PI; levels[k][which].spots.array.set([px, py, pz, t], count[k] * 4); count[k] += 1; };
      const walks = put("steps", a), stays = { stand: put("stand", b), gives: put("gives", c) }; marching(line, seconds, (px, pz, turn) => { const [ax, az] = aside(px, pz, camera.position, 1.5); walks(ax, 0, az, turn); }); for (const [sx, sy, sz, turn, how = "stand"] of stood) stays[how](sx, sy, sz, turn);
      levels.forEach((one, k) => { one.steps.g.instanceCount = a[k]; one.scene.visible = a[k] > 0; if (a[k]) { one.mixer.setTime(seconds % one.long); one.steps.spots.needsUpdate = true; } for (const [set, many_] of [[one.stand, b[k]], [one.gives, c[k]]]) { set.g.instanceCount = many_; set.mesh.visible = many_ > 0; if (many_) set.spots.needsUpdate = true; } });
    },
    hide(away) { out.visible = !away; },
    dispose() { out.removeFromParent(); for (const one of held) one.dispose(); },
  };
};
