/*! Open Historia — the Black Seed, as it would look © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Three armoured hoops one in another, each turning its own way (seedBody.js), and held in the middle of them a black hole no larger than a hill: the game's own (heldHole.js), whose light is all that lights their inner sides.
import * as THREE from "three";
import { plain } from "../../works/real/kit.js";
import { armour } from "../../made/ships/armour.js";
import { shadowed } from "../../made/ships/ownShade.js";
import { createHeldHole } from "../../made/strikes/heldHole.js";
import { bases, ended } from "./plates.js";
import { seedShapes } from "./seedBody.js";

// How long one of the hole's own lengths is, in the weapon's; and which way the disc of it lies.
export const HELD = 0.05;
const UP = new THREE.Vector3(0.22, 1, 0.3).normalize();
export const createSeed = ({ metres = 0 } = {}) => {
  const { all, own } = bases(metres), shadow = shadowed(all, { size: metres ? 2048 : 1024 }), hole = createHeldHole(), glow = { value: hole.light }, held = { value: 1 }, eye = new THREE.Vector3(), turn = new THREE.Quaternion();
  const metal = armour(all, { shadow, pale: metres ? 1.15 : 1.7, head: "uniform vec3 glow; uniform float charge;", uniforms: { glow, charge: held }, more: "{ float far_ = dot(o, o); own += (c + .01) * glow * charge * (.88 + .12 * wave(vec3(seconds * 1.1, 2., 5.))) * max(0., dot(m, normalize(-o)) * .85 + .15) * .62 / (.02 + far_); }" });
  const hoops = seedShapes(metres > 0).map((shape) => plain(shape, metal)); hoops[0].add(hoops[1]); hoops[1].add(hoops[2]);
  // (`spin`: how much further its hoops have turned than time alone turns them; `held`: the hole is still in it.)
  const work = ended(all, own, [hoops[0], hole.mesh], undefined, shadow), { set } = work;
  work.set = ({ spin = 0, held: still = true, seconds = 0, ...more }) => {
    const there = still && (more.built ?? 1) >= 1; hoops[0].rotation.set(1.05, 0.3, 0.1); hoops[1].rotation.x = 0.95 + seconds * 0.04 + spin; hoops[2].rotation.y = 0.9 - seconds * 0.07 - spin * 1.4; held.value = there ? 1 : 0;
    eye.set(more.eye.x - (more.x || 0), more.eye.y - (more.y || 0), more.eye.z - (more.z || 0)).divideScalar(more.size ?? 1); if (more.facing) eye.applyQuaternion(turn.copy(more.facing).invert());
    hole.set({ at: hole.mesh.position.set(0, 0, 0), unit: HELD, up: UP, eye, seconds, much: there ? (more.much ?? 1) : 0 }); glow.value = hole.light; set({ ...more, seconds });
  }; return work;
};
