/*! Open Historia — made worlds: the soldiers in the trial street of the Ordin © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The game's own silver soldier (races/soldier.glb and its plainer copies, kept/march-*.glb), the one that already marches in the older city of the Ordin. All take the same step at the same moment, so one body moves its bones and is drawn many times. The suits in the armoury's window are the same body, standing still.
import { AnimationMixer, BufferAttribute, Frustum, Group, InstancedBufferAttribute, InstancedBufferGeometry, Matrix4, Mesh, MeshStandardMaterial, Sphere, Vector3 } from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { lineOf } from "../city.js";
import { fitted } from "../look.js";
import { aside } from "./ordinFolk.js";
import { ROUND } from "./ordinPlan.js";

const FILES = ["races/soldier", "races/soldier-far", "kept/march-mid", "kept/march-low"], FAR = [6, 24, 70, 400], MOST = 24, PACE = 1.22;
/** Files of four, so many metres from one to the next, and where on their way each file begins (0 to 1). */
export const FILE = Object.freeze({ deep: 4, step: 2.1, begin: Object.freeze([0.293, 0.47, 0.735]) });
/** Where they are at a time: put(x, z, turn) for each. */
export const marching = (line, seconds, put) => { const p = [0, 0, 0, 0]; for (const from of FILE.begin) for (let n = 0; n < FILE.deep; n += 1) { const s = (((from * line.long + seconds * PACE - n * FILE.step) % line.long) + line.long) % line.long; line.at(s, p); put(p[0], p[2], p[3]); } };
// (Each of them stands at `spot`: x, y, z and its turn. Set down before the camera, the shadow and the air look at it.)
const placed = (material) => { const was = material.onBeforeCompile; material.onBeforeCompile = (s, r) => { was?.call(material, s, r); s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute vec4 spot;").replace("#include <defaultnormal_vertex>", "float ca_=cos(spot.w),sa_=sin(spot.w);objectNormal=vec3(ca_*objectNormal.x-sa_*objectNormal.z,objectNormal.y,sa_*objectNormal.x+ca_*objectNormal.z);\n#include <defaultnormal_vertex>").replace("#include <project_vertex>", "transformed=vec3(ca_*transformed.x-sa_*transformed.z,transformed.y,sa_*transformed.x+ca_*transformed.z)+spot.xyz;\n#include <project_vertex>"); }; const key = `ordin-${material.type}-${material.flatShading}`; material.customProgramCacheKey = () => key; return material; };
const many = (net) => { const g = new InstancedBufferGeometry(); for (const [name, row] of Object.entries(net.attributes)) g.setAttribute(name, row); g.setIndex(net.index); if (!g.attributes.normal) g.computeVertexNormals(); const spots = new InstancedBufferAttribute(new Float32Array(MOST * 4), 4); g.setAttribute("spot", spots); g.instanceCount = 0; return { g, spots }; };
/** `base`: where the game's files lie; `still`: [[x, y, z, turn], …], those that stand: in the window, at the counter. */
export const loadSoldiers = async ({ made, base, still: stood }) => {
  const loader = new GLTFLoader(), bodies = await Promise.all(FILES.map((file) => loader.loadAsync(`${base}space-age/${file}.glb`))), held = [], line = lineOf(ROUND.map(([x, z]) => [x, 0, z])), seen = new Frustum(), both = new Matrix4(), ball = new Sphere(new Vector3(), 2.6), plain = () => new MeshStandardMaterial({ vertexColors: true, metalness: 0.75, roughness: 0.38, flatShading: true, color: "#8b9096" }), black = (one) => { one.color.set("#8b9096"); return one; }, out = new Group(); made.scene.add(out);
  // (`turned`: the bodies look to +z as they come out of their files.)
  const levels = bodies.map(({ scene, animations }, k) => {
    let mesh = null; scene.traverse((one) => { if (one.isSkinnedMesh) mesh ||= one; }); const mixer = new AnimationMixer(scene), clip = (name) => mixer.clipAction(animations.find((one) => one.name.startsWith(name))), skin = mesh.material;
    // First as it stands, its bones left out, for the window.
    clip("stand").play(); mixer.update(0.4); scene.updateMatrixWorld(true); const at = mesh.geometry.attributes.position, flat = new Float32Array(at.count * 3), v = new Vector3(); for (let n = 0; n < at.count; n += 1) { mesh.getVertexPosition(n, v).applyMatrix4(mesh.matrixWorld); flat.set([v.x, v.y, v.z], n * 3); } const still = mesh.geometry.clone(); still.setAttribute("position", new BufferAttribute(flat, 3)); for (const name of ["skinIndex", "skinWeight"]) still.deleteAttribute(name); still.computeVertexNormals(); mixer.stopAllAction();
    const walk = clip("walk"); walk.play(); const steps = many(mesh.geometry), stands = many(still), look = placed(k > 1 ? plain() : black(skin.clone())), calm = placed(k > 1 ? plain() : black(skin.clone())); for (const one of [look, calm]) { fitted(one, made.all); held.push(one); } held.push(steps.g, stands.g, still);
    mesh.geometry = steps.g; mesh.material = look; const suit = new Mesh(stands.g, calm); for (const one of [mesh, suit]) { one.frustumCulled = false; one.castShadow = false; one.receiveShadow = true; one.userData.what = "soldiers"; } out.add(scene, suit); return { scene, mixer, long: walk.getClip().duration, steps, stands, suit };
  });
  return {
    count: FILE.begin.length * FILE.deep, line,
    /** Before every picture. */
    look(camera, seconds) {
      const { x, y, z } = camera.position, [a, b] = [levels.map(() => 0), levels.map(() => 0)]; both.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse.copy(camera.matrixWorld).invert()); seen.setFromProjectionMatrix(both);
      // (Seen too if only the ground shows them: the ball reaches down as far as up.)
      const put = (which, count) => (px, py, pz, turn) => { const far = Math.hypot(px - x, y - 1.3, pz - z), k = FAR.findIndex((to) => far < to); if (k < 0 || count[k] >= MOST) return; ball.center.set(px, 1.3, pz); ball.radius = 2.6; let in_ = seen.intersectsSphere(ball); if (!in_) { ball.center.y = -1.3; in_ = seen.intersectsSphere(ball); } if (!in_) return; const t = turn + Math.PI; levels[k][which].spots.array.set([px, py, pz, t], count[k] * 4); count[k] += 1; };
      const walks = put("steps", a), stays = put("stands", b); marching(line, seconds, (px, pz, turn) => { const [ax, az] = aside(px, pz, camera.position, 1.5); walks(ax, 0, az, turn); }); for (const one of stood) stays(...one); levels.forEach((one, k) => { one.steps.g.instanceCount = a[k]; one.stands.g.instanceCount = b[k]; one.scene.visible = a[k] > 0; one.suit.visible = b[k] > 0; if (a[k]) { one.mixer.setTime(seconds % one.long); one.steps.spots.needsUpdate = true; } if (b[k]) one.stands.spots.needsUpdate = true; });
    },
    dispose() { out.removeFromParent(); for (const one of held) one.dispose(); },
  };
};
