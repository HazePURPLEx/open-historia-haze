/*! Open Historia — the machines that march up and down the avenue of the Ordin © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// All of them take the same step at the same moment, so one body moves its bones and is drawn many times. Others stand in the walls and wait. Four finenesses: the plainest two are made by scripts/space-age/kept/march.mjs.
import { AnimationMixer, BufferAttribute, Frustum, Group, InstancedBufferAttribute, InstancedBufferGeometry, Matrix4, MeshStandardMaterial, Sphere, Vector3 } from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { createMany } from "../many.js";
import { inHaze } from "./look.js";
import { MARCH } from "./plan.js";

const BASE = `${import.meta.env?.BASE_URL || "/"}space-age/`, FILES = ["races/soldier", "races/soldier-far", "kept/march-mid", "kept/march-low"];
/** Metres a second they walk, as the step itself has it; and how far off each fineness is drawn. */
export const PACE = 1.22; const FAR = [6, 26, 110, 1000], MOST = [6, 160, 640, 1400], STAND = [16, 60, 330];
/** Where they stand at a time: calls `put(x, z, way)` for each; `way`: 1 where one goes south, -1 north. */
export const marchAt = (seconds, put) => {
  const { files, deep, step, by, from, to } = MARCH, on = (seconds * PACE) % by, companies = Math.floor((from - to) / by) + 1;
  for (const way of [-1, 1]) for (let c = -1; c <= companies; c += 1) for (let n = 0; n < deep; n += 1) { const gone = c * by + on - n * step; if (gone < 0 || gone > from - to) continue; const z = way > 0 ? to + gone : from - gone; for (const x of files) put(x * way, z, way); }
};
/** One of them as it stands and waits, its bones left out: a net with its feet at 0 that looks to −z. */
const standing = ({ scene: made, animations }) => {
  const mixer = new AnimationMixer(made); mixer.clipAction(animations.find(({ name }) => name === "stand")).play(); mixer.update(0.4); made.updateMatrixWorld(true); let mesh = null; made.traverse((one) => { if (one.isSkinnedMesh) mesh ||= one; }); const net = mesh.geometry.clone(), at = net.attributes.position, out = new Float32Array(at.count * 3), v = new Vector3();
  for (let n = 0; n < at.count; n += 1) { mesh.getVertexPosition(n, v).applyMatrix4(mesh.matrixWorld); out.set([-v.x, v.y, -v.z], n * 3); } net.setAttribute("position", new BufferAttribute(out, 3)); for (const name of ["skinIndex", "skinWeight"]) net.deleteAttribute(name); net.computeVertexNormals(); mixer.stopAllAction(); return { net, skin: mesh.material };
};
/** `waiting`: { x, y, z, turn } of those that stand in their niches. */
export const loadMarch = async (scene, all, waiting) => {
  const bodies = await Promise.all(FILES.map((file) => new GLTFLoader().loadAsync(`${BASE}${file}.glb`))), held = [], seen = new Frustum(), both = new Matrix4(), ball = new Sphere(new Vector3(), 2.4);
  const place = (vertex) => vertex.replace("#include <common>", "#include <common>\nattribute vec4 spot;").replace("#include <defaultnormal_vertex>", "vec3 transformedNormal=mat3(modelMatrix)*objectNormal;transformedNormal.xz*=spot.w;transformedNormal=mat3(viewMatrix)*transformedNormal;").replace("#include <worldpos_vertex>", "vec4 worldPosition=vec4(vAt,1.);");
  const plainer = () => new MeshStandardMaterial({ vertexColors: true, metalness: 0.75, roughness: 0.38, flatShading: true });
  // Those that wait: two sets, for the near ones have pictures on them and the others only colours.
  const [near, mid, low] = bodies.slice(1).map(standing), there = "modelMatrix*instanceMatrix*vec4(transformed,1.)", fine = inHaze(near.skin.clone(), all, { key: "kept-waits", at: there }), rough = inHaze(plainer(), all, { key: "kept-waits-far", at: there }), waits = [createMany(scene, fine, { casts: [] }), createMany(scene, rough, { casts: [] })];
  waits[0].add([[near.net], []], waiting, [STAND[0]]); waits[1].add([[], [mid.net], [low.net], []], waiting, STAND); held.push(...waits, fine, rough);
  const levels = bodies.map(({ scene: made, animations }, k) => {
    const group = new Group(), mixer = new AnimationMixer(made), walk = animations.find(({ name }) => name.startsWith("walk")); mixer.clipAction(walk).play(); group.add(made); scene.add(group); let mesh = null; made.traverse((one) => { if (one.isSkinnedMesh) mesh ||= one; });
    const net = new InstancedBufferGeometry(); for (const [name, row] of Object.entries(mesh.geometry.attributes)) net.setAttribute(name, row); net.setIndex(mesh.geometry.index); if (!net.attributes.normal) net.computeVertexNormals(); const spots = new InstancedBufferAttribute(new Float32Array(MOST[k] * 4), 4); net.setAttribute("spot", spots); net.instanceCount = 0;
    const plain = k > 1 ? plainer() : mesh.material.clone(), skin = inHaze(plain, all, { key: `kept-march-${k}`, before: place, at: "modelMatrix*vec4(transformed,1.);there.xz*=spot.w;there.xyz+=spot.xyz" });
    mesh.geometry = net; mesh.material = skin; mesh.frustumCulled = false; mesh.castShadow = false; mesh.receiveShadow = true; held.push(net, skin); return { group, mixer, net, spots, most: MOST[k], long: walk.duration };
  });
  return {
    /** Before every picture: where they are by now, and only those that `camera` sees. `finest`: how fine they are at most. */
    look(camera, seconds, finest = 0) {
      for (const one of waits) one.look(camera); const { x, y, z } = camera.position; both.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse.copy(camera.matrixWorld).invert()); seen.setFromProjectionMatrix(both); const many = [0, 0, 0, 0];
      marchAt(seconds, (px, pz, way) => { const far = Math.hypot(px - x, y, pz - z), k = Math.max(finest, FAR.findIndex((to) => far < to)); if (far > FAR.at(-1) || many[k] >= levels[k].most) return; ball.center.set(px, 1.5, pz); if (!seen.intersectsSphere(ball)) return; levels[k].spots.array.set([px, 0, pz, way], many[k] * 4); many[k] += 1; });
      levels.forEach((one, k) => { one.net.instanceCount = many[k]; one.group.visible = many[k] > 0; if (!many[k]) return; one.mixer.setTime(seconds % one.long); one.spots.needsUpdate = true; });
    },
    follow(x, y, z) { for (const one of waits) one.follow(x, y, z); },
    dispose() { for (const one of levels) one.group.removeFromParent(); for (const one of held) one.dispose(); },
  };
};
