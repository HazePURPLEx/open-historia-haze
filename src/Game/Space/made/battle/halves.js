/*! Open Historia — the Fate Engine's battles: where a piece of a ship lies © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import * as THREE from "three";

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
/** Where a piece is, to take hold of or to hit: a half of a ship turns about the ship's middle, and lies to one side of it. */
export const middleOf = (one, into = V()) => (one.big ? into.set(one.cut.x, one.cut.y, one.cut.z).multiplyScalar(one.cut.w + one.r * 0.7).applyQuaternion(one.turn).add(one.at) : into.copy(one.at));
