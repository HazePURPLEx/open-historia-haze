/*! Open Historia — looking out from a ship, in place of at it from behind © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// V (Flight.jsx, FleetFlight.jsx, battle/BattleScreen.jsx). It stays so for the next ship he takes, in open space, over the ground and in a battle: each of those pictures has a camera of its own behind the ship,
// and `createEyes` takes it from there to a place on the ship (`bridge`), which leans with it.
import { Quaternion, Vector3 } from "three";
import { bridgeOf } from "./behind.js";

export const firstPerson = { on: false };

/** How the small quick shots of his own ship are drawn with his eyes `far` of the way to its bridge: how wide the streak, how long, how large the light at its head. They fly away right behind the crosshair then, where thin ones would hardly be seen. */
export const boltSeen = (far) => ({ wide: 0.13 + 0.19 * far, long: 11 + 9 * far, head: 0.42 + 0.53 * far });

/** `calm`: Reduce motion, he is there at once. */
export const createEyes = ({ calm = false } = {}) => {
  let far = firstPerson.on ? 1 : 0; const seat = new Vector3(), sitting = new Quaternion(), leant = new Quaternion(), AHEAD = new Vector3(0, 0, 1);
  return {
    /** How far his eyes have come from behind the ship to the place on it, 0 to 1. */
    get far() { return far; },
    // `eye`, `turn`: where the camera is and how it is turned, moved from there; `ship`: what it is; `at`, `way`, `bank`: where that is, how it is turned and how far it leans; `scale`: how large it is drawn; `gazing`: where he looks round to; `can`: false where he is only shown from outside.
    step: (dt, { eye, turn, ship, at, way, bank = 0, scale = 1, gazing = null, can = true }) => {
      const on = firstPerson.on && can; far = calm ? (on ? 1 : 0) : Math.max(0, Math.min(1, far + (on ? dt : -dt) / 0.45)); if (!far) return far; const k = far * far * (3 - 2 * far); ship.bridge ||= bridgeOf(ship.group, ship.long);
      sitting.copy(way); if (!calm) sitting.multiply(leant.setFromAxisAngle(AHEAD, bank)); eye.lerp(seat.copy(ship.bridge).multiplyScalar(scale).applyQuaternion(sitting).add(at), k); turn.slerp(gazing ? gazing.turned(sitting) : sitting, k); return far;
    },
  };
};
