/*! Open Historia: the parts of a ship that can be shot out in a battle © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For battle.js: sums only. A large ship has engines, what makes its shield, and its heavy guns, and a fleet carrier its bays; an ace has engines. What hits the hull near one of them wears that down too, and once it is gone the ship
// has to do without: slower, without a shield, or with one gun less. His own ship has engines, a shield and guns, by where he was hit (battle.js `harm`), and his crew mends them.
import * as THREE from "three";
import { LAW, PARTS, STAGES } from "../../../../runtime/space/battleKinds.js";

const at_ = new THREE.Vector3(), q = new THREE.Quaternion();
/** The parts of a new ship: [{ key, at: where on it, r: how far round, holds, out }]. A gun's has `gun` and `n` too: which of its guns, and which mount of that. */
export const partsOf = ({ k }) => {
  if (!k.big && !k.ace) return []; const [, h, l] = k.half, part = (key, at, r, share, more) => ({ key, at: new THREE.Vector3(...at), r, holds: k.hull * share, out: false, ...more });
  const all = [part("engines", [0, 0, l * 0.85], Math.max(1, l * 0.38), k.ace ? 0.45 : PARTS.engines)]; if (!k.big) return all;
  all.push(part("shield", [0, h * 0.6, l * 0.25], Math.max(1.2, l * 0.26), PARTS.shield));
  if (k.bays) all.push(part("bays", [0, 0, -l * 0.55], Math.max(1.2, l * 0.42), PARTS.bays));
  k.guns.forEach((g, gun) => { if (PARTS[g.kind] && !g.small) g.at.forEach(([x, y, z], n) => all.push(part("gun", [x, y, z], Math.max(1.2, l * 0.13), PARTS[g.kind], { gun, n }))); });
  return all;
};
/** Whether a ship still has this part. */
export const works = (one, key) => !one.parts?.some((it) => it.key === key && it.out);
/** Whether this mount of this gun still shoots. */
export const gunWorks = (one, gun, n) => !one.parts?.some((it) => it.out && it.gun === gun && it.n === n);
/** Where a part is just now. */
export const partAt = (one, part, into = new THREE.Vector3()) => into.copy(part.at).applyQuaternion(one.turn).add(one.at);
/** So much harm to the hull at a place: the part there that has just gone, or null. */
export const wear = (one, at, much) => {
  if (!at || !one.parts?.length) return null; at_.copy(at).sub(one.at).applyQuaternion(q.copy(one.turn).invert()); let best = null, least = 1;
  for (const it of one.parts) { if (it.out) continue; const off = it.at.distanceTo(at_) / it.r; if (off < least) { least = off; best = it; } }
  if (!best) return null; best.holds -= much; if (best.holds > 0) return null; best.out = true; return best;
};
/** How quick a ship still is, and how quickly it still turns. */
export const goes = (one) => (works(one, "engines") ? 1 : (one.law || LAW).slows) * (crippled(one) ? STAGES.slow : 1);
/** Whether a large ship has so little left that it can hardly fight on. */
export const crippled = (one) => Boolean(one.k.big) && one.hull < one.k.hull * (one.law || LAW).cripples;
export const turns = (one) => (works(one, "engines") ? 1 : PARTS.turns);
