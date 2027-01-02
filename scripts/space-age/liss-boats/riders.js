/*! Open Historia — the boats of the Liss: how somebody sits at the wheel, worked out on the game's own body © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Not part of the game. riders.mjs opens it. As crowd/bake.js `moves` does it, for one clip: from the wheel full left (the first row) to full right (the last).
import { Matrix4, Quaternion, Scene, Vector3 } from "three";
import { clipsFor } from "../../../src/Game/Space/made/crowd/moves.js";
import { buildOf, hand } from "../../../src/Game/Space/arms/gait.js";
import { residents } from "../made-worlds/residents.js";

const MANY = 20, taken = (bone, back, m = new Matrix4(), at = new Vector3(), q = new Quaternion(), one = new Vector3()) => { m.multiplyMatrices(bone.matrixWorld, back).decompose(at, q, one); return [...q.toArray(), ...at.toArray()]; };
window.steers = async ({ drawn, nth }) => {
  const scene = new Scene(), folk = await residents({ scene, all: { toSun: { value: new Vector3(0.4, 0.7, 0.6) } } })(); await folk.fill([{ age: 32, stays: true, lit: 1, kind: "liss", nth, drawn, name: "steers", x: 0, z: 0, turn: 0 }]); const [{ view }] = folk.all, { person, body, group } = view, x = body.x, to = [0, 0, 0], { bones, boneInverses } = person.skeleton, { sits } = clipsFor(drawn), rows = [];
  group.position.set(0, 0, 0); group.rotation.set(0, 0, 0); const build = { ...buildOf(body), body };
  for (let n = 0; n <= MANY; n += 1) {
    sits.row(x, 0.05, build); const a = ((n / MANY) * 2 - 1) * 0.85; for (let k = 0; k < 2; k += 1) { const side = k ? 1 : -1, r = 0.205, up = -side * Math.sin(a) * r; hand(x, k, [Math.cos(a) * r - 0.16, -0.24 + up * 0.8, 0.50 + up * 0.3], { elbow: 22, bend: -6, palm: 60, shape: window.shape || "curled" }); }
    for (const l of [37, 43]) x[l + 2] = Math.max(0, x[l + 2]); body.trunk(); for (let k = 0; k < 2; k += 1) { body.handGoal(to, k); body.arm(k, to); body.leg(k); } body.write(); group.updateMatrixWorld(true); rows.push(bones.flatMap((bone, k) => taken(bone, boneInverses[k])));
  }
  folk.dispose(); return { bones: bones.map((bone) => bone.name), rows };
};
window.ready = true;
