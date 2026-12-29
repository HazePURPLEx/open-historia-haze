/*! Open Historia — the obelisks of the Ordin's city © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The model is the owner's own; scripts/space-age/kept/obelisk.mjs made it light. Its line of light is found by its colour, and shines as cold as all others here.
import { Box3, Vector3 } from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { createMany } from "../many.js";
import { inHaze } from "./look.js";

/** How high one is, and how far off the plainer one is drawn. */
export const FULL = 560;
const NEAR = 700, SLIM = 0.52, BASE = `${import.meta.env?.BASE_URL || "/"}space-age/kept/`;
// (Its foot is far wider than a block. Inside the bastion it rises from (terrace.js) it is drawn in, and nobody sees where.)
const pinched = (net) => { const at = net.attributes.position; for (let n = 0; n < at.count; n += 1) { const more = Math.max(0, at.getY(n) - 62) * 0.35; at.setX(n, Math.max(-36 - more, Math.min(36 + more, at.getX(n)))); at.setZ(n, Math.max(-28 - more, Math.min(28 + more, at.getZ(n)))); } return net; };
/** `rows`: { x, y, z, turn, tall }; `casts`: ../many.js's. Gives ../many.js's set, once they have come. */
export const loadObelisks = async (scene, all, rows, casts) => {
  const [near, far] = await Promise.all(["obelisk", "obelisk-far"].map(async (name) => { const { scene: made } = await new GLTFLoader().loadAsync(`${BASE}${name}.glb`); let from = null; made.updateMatrixWorld(true); made.traverse((one) => { if (one.isMesh) from ||= one; }); return from; }));
  const box = new Box3().setFromBufferAttribute(near.geometry.clone().applyMatrix4(near.matrixWorld).attributes.position), size = box.getSize(new Vector3()), middle = box.getCenter(new Vector3()), k = FULL / size.y, net = (from) => pinched(from.geometry.clone().applyMatrix4(from.matrixWorld).translate(-middle.x, -box.min.y, -middle.z).scale(k * SLIM, k, k * SLIM).rotateY(Math.PI));
  const skin = inHaze(near.material.clone(), all, { key: "kept-obelisk", at: "modelMatrix*instanceMatrix*vec4(transformed,1.)", glow: "float shine_=smoothstep(.08,.26,diffuseColor.b-diffuseColor.r);totalEmissiveRadiance+=vec3(.72,.90,1.)*4.2*shine_;diffuseColor.rgb*=vec3(.95,1.,1.1)*1.25;" }); skin.envMapIntensity = 1.2;
  const many = createMany(scene, skin, { casts }); const plain = net(far).toNonIndexed(); plain.computeVertexNormals(); many.add([[net(near)], [plain]], rows.map(({ tall, ...one }) => ({ ...one, s: tall })), NEAR);
  return { ...many, dispose() { many.dispose(); skin.dispose(); } };
};
