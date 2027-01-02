/*! Open Historia — made worlds: what he holds out to an animal, on his open hand © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The glove is arms/hands.js's left one, which lies under a weapon: here a glowing mushroom stands on it. It comes up while he holds it out and is gone when the animal has taken it.
import { Color, Group, LatheGeometry, Mesh, MeshBasicMaterial, Quaternion, Vector2, Vector3, BufferAttribute } from "three";
import { createArmStuff } from "../../arms/kit.js";
import { createHands } from "../../arms/hands.js";

const V = (list) => list.map(([x, y]) => new Vector2(x / 1000, y / 1000)), CAP = V([[0, 58], [9, 57], [19, 52], [27, 43], [31, 32], [32, 25], [29, 23], [20, 27], [6, 30]]), STEM = V([[0, 0], [8, 0], [6.5, 6], [5, 16], [5, 32]]), AT = new Vector3(0.10, -0.20, -0.52);
// (Lit from inside: brightest at the rim and under it, dark on top.)
const glows = (shape, low, high, [a, b]) => { const p = shape.attributes.position, hues = new Float32Array(p.count * 3), A = new Color(a), B = new Color(b), c = new Color(); for (let n = 0; n < p.count; n += 1) { c.lerpColors(A, B, Math.min(1, Math.max(0, (p.getY(n) * 1000 - low) / (high - low)))); hues.set([c.r, c.g, c.b], n * 3); } shape.setAttribute("color", new BufferAttribute(hues, 3)); return shape; };
export const createOffer = ({ scene, camera, all }) => {
  const stuff = createArmStuff(all, { lamps: true }), hands = createHands(stuff), root = new Group(), held = new Group(), paint = new MeshBasicMaterial({ vertexColors: true }), cap = new Mesh(glows(new LatheGeometry(CAP, 40), 24, 54, ["#9ffcff", "#1d6f8c"]), paint), stem = new Mesh(glows(new LatheGeometry(STEM, 20), 0, 32, ["#4f7f86", "#b9f6f4"]), paint); let up = 0;
  held.add(cap, stem); held.position.set(0.002, 0.004, 0); root.add(hands.left.under, held); root.visible = false; scene.add(root); const at = new Vector3(), turn = new Quaternion(); for (const one of [cap, stem]) one.frustumCulled = false;
  return {
    root, /** Before each picture. `much`: 0 nothing held out, up to 1, when it is eaten. */
    show(dt, much) { const gone = much <= 0; up += ((gone ? 0 : 1) - up) * (1 - Math.exp(-dt * 8)); root.visible = up > 0.02; if (!root.visible) return; held.visible = !gone; held.scale.setScalar(1 - 0.5 * Math.max(0, much - 0.7) / 0.3); turn.copy(camera.quaternion); at.copy(AT); at.y -= (1 - up) * 0.3; at.z -= 0.06 * up; root.position.copy(camera.position).add(at.applyQuaternion(turn)); root.quaternion.copy(turn); },
    dispose() { root.removeFromParent(); hands.dispose(); stuff.dispose(); paint.dispose(); cap.geometry.dispose(); stem.geometry.dispose(); },
  };
};
