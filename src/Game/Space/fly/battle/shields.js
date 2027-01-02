/*! Open Historia: the shield of a ship in a battle, and what each weapon does to it and to the hull behind it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For battle.js: sums only. A large ship's shield has four sides, ahead, astern, right and left, each holding by itself (`sides`: how much of each is left, 0 to 1). Once a side is broken whatever comes from there
// meets the bare hull, and that is what the heavy guns are for. Small ships and his own have one shield all round. Numbers: battleKinds.js SHIELD, weapons.js.
import * as THREE from "three";
import { LAW, SHIELD } from "../../../../runtime/space/battleKinds.js";
import { WEAPONS } from "../../../../runtime/space/weapons.js";

const at_ = new THREE.Vector3(), q = new THREE.Quaternion();
export const SIDES = Object.freeze(["bow", "stern", "right", "left"]);
/** Which side of a ship a place is on: 0 ahead, 1 astern, 2 right, 3 left. */
export const sideAt = (one, at) => { const [w, , l] = one.k.half; at_.copy(at).sub(one.at).applyQuaternion(q.copy(one.turn).invert()); const z = at_.z / l, x = at_.x / w; return Math.abs(z) > Math.max(0.72, Math.abs(x) * 0.6) && (at_.lengthSq() < l * l * 1.5 || Math.abs(at_.z) > Math.abs(at_.x)) ? (z < 0 ? 0 : 1) : x > 0 ? 2 : 3; };
export const fourSides = (one) => { if (one.k.big && one.full > 0) { one.full *= SHIELD.whole; one.shield = one.full; one.sides = [1, 1, 1, 1]; one.sideHit = [-99, -99, -99, -99]; } return one; };
const sum = (one) => { one.shield = (one.full * one.sides.reduce((all, v) => all + v, 0)) / 4; };
/** How much of the shield is left on the side a place is on, 0 to 1. */
export const shieldAt = (one, at) => (one.sides ? (one.shield > 0 ? one.sides[sideAt(one, at)] : 0) : one.full ? one.shield / one.full : 0);
/** Whether a large ship that had a shield has none towards that place. */
export const broken = (one, at) => Boolean(one.sides) && shieldAt(one, at) <= 0;
/** Takes so much off the shield of a large ship where it is hit: { left: what the shield didn't hold, side, broke: whether that side has just gone }. */
export const wearSide = (one, at, much, now) => {
  const side = sideAt(one, at); if (one.shield <= 0) one.sides.fill(0); one.sideHit[side] = now; const holds = (one.sides[side] * one.full) / 4; if (holds <= 0) return { left: much, side, broke: false, held: false };
  const left = Math.max(0, much - holds); one.sides[side] = left > 0 ? 0 : (holds - much) / (one.full / 4); if (one.sides[side] < 1e-6) one.sides[side] = 0; sum(one); return { left, side, broke: one.sides[side] === 0, held: true };
};
/** Each side grows again once it has been let alone: a broken one only after longer. */
export const mendSides = (one, now, dt, after) => { if (!one.full) return; if (one.shield <= 0) one.sides.fill(0); let grew = false; for (let n = 0; n < 4; n += 1) if (one.sides[n] < 1 && now - one.sideHit[n] > (one.sides[n] > 0 ? after : (one.law || LAW).back)) { one.sides[n] = Math.min(1, one.sides[n] + (one.law || LAW).grows * dt); grew = true; } if (grew) sum(one); };
/** How much more or less a weapon does, to a shield and to a hull. (What he fires himself is never weaker than it was.) */
export const against = (arm, hull, his) => { const much = WEAPONS[arm]?.[hull ? "hull" : "shield"] ?? 1; return his ? Math.max(1, much) : much; };
