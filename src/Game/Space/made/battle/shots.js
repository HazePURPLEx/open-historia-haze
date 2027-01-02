/*! Open Historia — where a shot of his ship begins, and how long it is drawn © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For his guns in space (flight.js, scene.js), in a battle (battle/) and in the air of a world (land/guns.js).
import * as THREE from "three";

const AHEAD = new THREE.Vector3(0, 0, 1);
/** Where one of his guns is in the world. `spot`: where it is on the ship (ships.js muzzles); `turn`, `at`: the ship's; `bank`: how far it leans, as it is drawn; `scale`: how large it is. */
export const muzzleAt = (spot, { turn, at, bank = 0, scale = 1 }) => spot.clone().applyAxisAngle(AHEAD, bank).multiplyScalar(scale).applyQuaternion(turn).add(at);
/**
 * How long the light behind a shot is drawn. `long`: what it is in full flight; `quick`: its speed; `dt`: how long ago the last picture was; `flown`: how far it is from its gun.
 * It never reaches back behind the gun, and with few pictures a second it reaches from where it was in the last one: or it would first be seen in the middle of the air.
 */
export const trailOf = (long, quick, dt, flown) => Math.max(0, Math.min(flown, Math.max(long, quick * dt)));
