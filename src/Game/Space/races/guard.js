/*! Open Historia — the ships of a people round what is theirs © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// They go round their station (runtime/space/age/races.js `shipsOf` says which ship), slowly, each on its own round, and never across the way into its harbour. Their files are fetched when somebody comes to it,
// and all of it is given back when he leaves (fly/scene.js). Drawn as the ships of a battle are. In the flight's lengths.
import { DataTexture, FloatType, Group, Matrix4, Quaternion, RedFormat, Vector3, Vector4 } from "three";
import { createFlames } from "../fly/battle/fire.js";
import { createHulls, FLASHES } from "../fly/battle/models.js";
import { fleetShip, fleetShipsReady } from "../ships/fleetShips.js";

// Each: how far out it goes round, how high over the station's middle, where it begins, how fast (under 0: the other way round), and how much its round is tipped.
export const ROUNDS = Object.freeze([[92, 34, 3.6, 2.2, 0.05], [128, -40, 5.4, -1.9, -0.07], [168, 62, 1.2, 1.7, 0.04]]);
// (`awayFrom`: how far off a scanned ship keeps whoever flies up to it: twice its length and never less than 130 metres, for its surface doesn't bear being stood beside. One built plate by plate keeps nobody off.)
const METRES = 6.4, awayFrom = (long) => Math.max(130 / METRES, long * 2), CLOSE = 420, BURN = 0.45, UP = new Vector3(0, 1, 0), ONE = new Vector3(1, 1, 1);

/** `keys`: of ships/fleetShips.js, one for each round, over again where there are fewer. `joins(part)`: settles once `part`, { group }, can be drawn without a stop; they come then. `group` stands where the station does and turns with it. */
export const createGuard = (keys, { joins = null } = {}) => {
  const kinds = [keys].flat(), keyOf = (n) => kinds[n % kinds.length], each = [...new Set(kinds)];
  const group = new Group(), rows = ROUNDS.map(() => ({ at: new Vector3(), turn: new Quaternion() })), none = new DataTexture(new Float32Array([1]), 1, 1, RedFormat, FloatType); none.needsUpdate = true;
  const all = { sun: { value: new Vector3() }, eye: { value: new Vector3() }, earth: { value: new Vector3() }, below: { value: new Vector3() }, seconds: { value: 0 }, reach: { value: 1 }, flash: { value: Array.from({ length: FLASHES }, () => new Vector4()) }, flashTint: { value: Array.from({ length: FLASHES }, () => new Vector3()) }, near: { value: none }, nearAt: { value: new Matrix4().makeTranslation(9, 9, 9) } };
  let hulls = null, flames = null, gone = false, halves = new Map(); const m = new Matrix4(), spot = new Vector3(), look = new Matrix4(), ahead = new Vector3(), up = new Vector3(), back = new Quaternion();
  fleetShipsReady(each).then(async () => {
    if (gone || !each.every(fleetShip)) return; hulls = createHulls(Object.fromEntries(each.map((key) => [key, null])), () => ROUNDS.length, all); flames = createFlames(all, ROUNDS.length * 8); for (const key of each) { const { shape } = hulls.kinds.get(key); shape.computeBoundingBox(); const size = shape.boundingBox.getSize(new Vector3()); halves.set(key, size.clone().multiplyScalar(0.5).addScalar(fleetShip(key).built ? 0 : awayFrom(Math.max(size.x, size.y, size.z)))); } const they = new Group(); they.add(hulls.group, flames.mesh); await joins?.({ group: they }); if (!gone) group.add(they);
  }).catch((error) => console.warn("[races] their ships can't be drawn", error));
  return {
    // (What stands in the world's own places: the hulls work their light out there, so the group itself stays at 0.)
    group,
    /** `station`: { at, turn }; `camera`: who looks at them. */
    set({ station, seconds, sun, eye, earth, below, camera = null }) {
      if (!hulls) return; all.sun.value.copy(sun); all.eye.value.copy(eye); all.earth.value.copy(earth); all.below.value.copy(below); all.seconds.value = seconds; hulls.begin(camera); flames.begin?.();
      ROUNDS.forEach(([far, high, from, fast, tip], n) => {
        const a = from + (seconds * fast) / far, way = Math.sign(fast), one = rows[n], key = keyOf(n); one.at.set(Math.cos(a) * far, high + Math.sin(a) * far * tip, Math.sin(a) * far); ahead.set(-Math.sin(a) * way, Math.cos(a) * tip * way, Math.cos(a) * way).normalize();
        one.at.applyQuaternion(station.turn).add(station.at); ahead.applyQuaternion(station.turn); up.copy(UP).applyQuaternion(station.turn); one.turn.setFromRotationMatrix(look.lookAt(spot.set(0, 0, 0), ahead, up));
        const off = one.at.distanceTo(eye); m.compose(one.at, one.turn, ONE); hulls.put(key, m, { close: off < CLOSE, seed: n + 1, burn: BURN });
        for (const it of hulls.kinds.get(key).engines) { spot.copy(it.at).applyMatrix4(m); flames.add([spot.x, spot.y, spot.z, it.r * 0.9], [one.turn.x, one.turn.y, one.turn.z, one.turn.w], [...it.tint, BURN], [it.r * 7 * it.long * (0.05 + BURN)]); }
      }); hulls.end(); flames.end?.();
    },
    /** Where the first of them is: { at, turn }. */
    first: () => rows[0],
    /** Whoever flies into one goes round it: `one` { at }, `r` its own size. */
    keepOff(one, r) {
      for (const [n, it] of rows.entries()) { const half = halves.get(keyOf(n)); if (!half) return; if (one.at.distanceTo(it.at) > half.z + r) continue; spot.copy(one.at).sub(it.at).applyQuaternion(back.copy(it.turn).invert()); const much = Math.hypot(spot.x / (half.x + r), spot.y / (half.y + r), spot.z / (half.z + r)); if (much >= 1 || much < 1e-4) continue; one.at.copy(spot.multiplyScalar(1 / much).applyQuaternion(it.turn).add(it.at)); }
    },
    dispose() { gone = true; hulls?.dispose(); flames?.dispose?.(); none.dispose(); },
  };
};
