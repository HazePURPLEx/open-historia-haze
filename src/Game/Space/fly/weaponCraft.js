/*! Open Historia — a superweapon as a ship he steers © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What fly/scene.js takes as a ship, where that is one of his superweapons: the same body as stands by a world (arms.js), as long as it really is (runtime/space/shipSizes.js), its nose where a ship's is.
// It turns and moves as slowly as something of that size. It has no guns to shoot with on the way: what it does is done to a world (scene.js `trigger`), and `fires` is what blast.js wants it to look like then.
import * as THREE from "three";
import { METRES, SHIP_METRES } from "../../../runtime/space/shipSizes.js";
import { BODIES } from "../weapons/bodies.js";
import { createSatellite, LONG } from "../weapons/look/satellite.js";

const NO_GUN = Object.freeze({ kind: "none", every: 9, quick: 1, harm: 0, wide: 0, lives: 0 }), V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
// Of each: `long`, in its own lengths; `middle`: the point of it he steers; `nose`: how it is turned so that its fore end is where a ship's is (-z), and its back up; `front`: how far that end is before its middle;
// `bridge`: where one looks out from; `strikes`: its beam breaks worlds.
const { at, along, up } = BODIES.sunderer, hull = (x, y) => V(...at).addScaledVector(V(...along), x).addScaledVector(V(...up), y);
const KINDS = {
  // (Its tower stands far back on it, and the bridge is the widest storey of that.)
  sunderer: { make: createSatellite, long: LONG, middle: V(0, 4.05, 0), front: 2.3, bridge: hull(1.05, 0.95), nose: new THREE.Matrix4().makeBasis(V(-1, 0, 0), V(0, 0, 1), V(0, 1, 0)), speed: 90, boost: 270, turn: 0.42, strikes: true },
};
export const reachOf = (kind) => (KINDS[kind].front * SHIP_METRES[kind]) / METRES / KINDS[kind].long;
/** `kind`: of runtime/space/age/weapons.js. As scene.js `craftOf`: { key, row, make }. */
export const craftOfWeapon = (kind) => {
  const own = KINDS[kind], size = SHIP_METRES[kind] / METRES / own.long, room = reachOf(kind);
  return { key: `weapon-${kind}`, row: { speed: own.speed, boost: own.boost, turn: own.turn, long: 0.55 * own.long * size, room, bare: true, shot: NO_GUN }, make: () => {
    const work = own.make({ metres: SHIP_METRES[kind] / own.long }), group = new THREE.Group(), still = new THREE.Group(), nose = new THREE.Quaternion().setFromRotationMatrix(own.nose), facing = new THREE.Quaternion(), spot = V(), lamp = V(); work.order(5); still.matrixAutoUpdate = false; still.add(work.back); group.add(still);
    return {
      group, long: own.long * size, muzzles: [V(0, 0, -room)], strikes: Boolean(own.strikes), shade: () => {},
      /** Where he looks out from, in the ship's own frame. */
      bridge: own.bridge.clone().sub(own.middle).multiplyScalar(size).applyQuaternion(nose),
      /** How far from its middle its beam ends is `ends`, along its nose. */
      set: ({ sun, eye, seconds = 0, fires = null, ends = 0 }) => {
        // (Its light is worked out where it stands in the world, so what holds it stays at 0.)
        group.updateMatrix(); still.matrix.copy(group.matrix).invert(); facing.copy(group.quaternion).multiply(nose); spot.copy(own.middle).multiplyScalar(-size).applyQuaternion(facing).add(group.position); lamp.copy(fires?.sun || sun);
        work.set({ open: 0, charge: 0.12, rings: 0, gather: 0, ...fires, ends: own.middle.y - ends / size, x: spot.x, y: spot.y, z: spot.z, size, facing, sun: lamp.toArray(), eye, seconds });
      },
      dispose: () => { group.removeFromParent(); work.dispose(); },
    };
  } };
};
